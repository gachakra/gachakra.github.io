'use client'

import { useEffect, useRef } from 'react'
import { pageLinks } from '@/contexts/Notonza/pageLinks'
import { NotonzaSignature } from '@/ui/components/NotonzaSignature/NotonzaSignature'

// Finish just above the envelope centre.
const footerLift = 5
const mobileDrop = 4
const mobileGap = 16

function centreY(element: Element) {
  const rect = element.getBoundingClientRect()
  return rect.top + rect.height / 2
}

function ease(progress: number) {
  const t = Math.min(1, Math.max(0, progress))
  return t * t * (3 - 2 * t)
}

// Keep the QR link inside the margin without pausing the descent. Measure the
// untransformed box so the adjustment cannot feed back into the next frame.
function fitMargin(
    link: HTMLElement,
    headerLeft: number,
    contentLeft: number,
    progress: number,
) {
  const width = link.offsetWidth
  const centre = headerLeft + link.offsetLeft
  const room = Math.max(0, contentLeft - 4)
  const size = Math.min(room, width)
  const shift = Math.min(0, room - size / 2 - centre)
  link.style.setProperty('--signature-shift', shift * progress + 'px')
  link.style.setProperty('--signature-scale', String(1 - (1 - size / width) * progress))
}

// The card and gallery each get a round trip, reversible at any scroll position.
function mobileTravel(
    passed: number,
    remaining: number,
    viewport: number,
    textTop: number,
    linkHeight: number,
) {
  const textLimit = textTop - linkHeight - mobileGap
  const untilHome = Math.min(remaining, textLimit)
  if (passed <= 0 || untilHome <= 0) {
    return 0
  }

  // Turn as the next text approaches. Leave the longer leg for the descent
  // and shorten the trip when little scrolling is available.
  const span = passed + untilHome
  const ascent = Math.min(span * .4, Math.max(span * .25, untilHome + viewport - textTop))
  const descent = (span - ascent) * .82
  const peak = Math.min(viewport - linkHeight - mobileGap, textLimit - untilHome + ascent, span * .8)
  const progress = ease(Math.min(passed / descent, untilHome / ascent))
  return Math.max(0, Math.min(peak * progress, textLimit))
}

export function HeaderSignature() {
  const linkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const link = linkRef.current
    const header = link?.closest('header')
    if (!link || !header) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)')
    const card = document.querySelector('.business-card .images img')
    const social = document.querySelector('.card-social .icon-list')
    const about = document.querySelector('.about-me')
    const gallery = document.querySelector('.some-doodle-works .mm-columns')
    const projects = document.querySelector('.software-projects')
    const colophon = document.querySelector('.about-website')
    const viewport = window.visualViewport
    const contact = document.querySelector('.contact-mail')
    const ruleLabel = document.querySelector('.footer-social-title')
    let frame = 0

    const update = () => {
      frame = 0
      const scroll = Math.max(0, window.scrollY)
      if (reduced.matches || !scroll) {
        link.style.removeProperty('--signature-drop')
        link.style.removeProperty('--signature-travel')
        link.style.removeProperty('--signature-shift')
        link.style.removeProperty('--signature-scale')
        return
      }

      const bar = header.getBoundingClientRect()
      const root = document.documentElement
      const remaining = Math.max(0, root.scrollHeight - root.clientHeight - scroll)

      if (narrow.matches) {
        const height = Math.min(root.clientHeight, viewport?.height ?? root.clientHeight)
        const passed = gallery ? bar.bottom - gallery.getBoundingClientRect().top : 0
        const aboutTop = about?.getBoundingClientRect().top ?? 0
        let travel = 0
        let margin = root.clientWidth
        if (card && aboutTop > bar.bottom) {
          const icons = social?.getBoundingClientRect()
          margin = card.getBoundingClientRect().left
          // On small phones the first social link can reach into the margin.
          const boundary = icons && icons.left < margin ? icons.top : aboutTop
          travel = mobileTravel(scroll, aboutTop - bar.bottom, height, boundary, link.offsetHeight)
        } else if (passed > 0 && colophon) {
          travel = mobileTravel(passed, remaining, height, colophon.getBoundingClientRect().top, link.offsetHeight)
        }
        fitMargin(link, bar.left, margin, ease(travel / Math.max(1, bar.height - link.offsetHeight)))
        // Add headroom as the header crosses the 12px top padding on phones.
        link.style.setProperty('--signature-drop', mobileDrop * ease(scroll / 12) + 'px')
        link.style.setProperty('--signature-travel', travel + 'px')
        return
      }

      link.style.removeProperty('--signature-travel')
      const origin = bar.top + bar.height / 2 - 4
      const atHeader = origin + Math.min(scroll, 20)
      let y = atHeader

      if (gallery && contact?.classList.contains('is-positioned') && ruleLabel) {
        // Start immediately. Blend in the faster leg when the sheep enters
        // from below, keeping the velocity continuous across that boundary.
        const approach = .35 * scroll / (scroll + remaining)
        const passed = Math.max(0, Math.min(scroll, root.clientHeight - gallery.getBoundingClientRect().top))
        const acceleration = passed > 0 ? ease(passed / (passed + remaining)) : 0
        const progress = approach + (1 - approach) * acceleration
        const envelope = centreY(contact)
        const line = centreY(ruleLabel) - remaining
        const stop = Math.min(envelope, Math.max(envelope - remaining, line))
        y += (stop - footerLift - atHeader) * progress
      }

      // Slide into the available gutter before the project text reaches the
      // mark, then regain the gallery axis once the links have passed.
      if (projects) {
        const section = projects.getBoundingClientRect()
        const gap = Math.max(section.top - y, y - section.bottom)
        const contentLeft = section.left + parseFloat(getComputedStyle(projects).paddingLeft)
        fitMargin(link, bar.left, contentLeft, ease(1.5 - gap / link.offsetHeight))
      } else {
        link.style.removeProperty('--signature-shift')
        link.style.removeProperty('--signature-scale')
      }
      link.style.setProperty('--signature-drop', (y - origin) + 'px')
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    // The contact can dock after our scroll callback. Its existing position is
    // the source of truth, even when a font, language or viewport change moves it.
    const mail = new MutationObserver(schedule)
    if (contact) mail.observe(contact, { attributes: true, attributeFilter: ['style', 'class'] })

    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    resize.observe(header)
    if (card) resize.observe(card)
    if (about) resize.observe(about)
    if (gallery) resize.observe(gallery)
    if (colophon) resize.observe(colophon)

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('pageshow', schedule)
    window.addEventListener('resize', schedule)
    viewport?.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    narrow.addEventListener('change', schedule)

    return () => {
      cancelAnimationFrame(frame)
      mail.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('pageshow', schedule)
      window.removeEventListener('resize', schedule)
      viewport?.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      narrow.removeEventListener('change', schedule)
    }
  }, [])

  return (
      <a className="header-signature"
         href={pageLinks.qr}
         ref={linkRef}
         aria-label="QR Code"
      >
        <NotonzaSignature variant="header"/>
      </a>
  )
}

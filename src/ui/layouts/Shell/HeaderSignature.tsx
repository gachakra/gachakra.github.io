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

// Use the same path in both directions, including when the page restores midway.
function mobileGalleryTravel(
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

  // Turn as the colophon enters the viewport. Leave the longer leg for the
  // descent, and shorten the trip on tablets where the artwork spans columns.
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
        return
      }

      const bar = header.getBoundingClientRect()
      const root = document.documentElement
      const remaining = Math.max(0, root.scrollHeight - root.clientHeight - scroll)

      if (narrow.matches) {
        const passed = gallery ? bar.bottom - gallery.getBoundingClientRect().top : 0
        let travel = 0
        if (passed > 0 && colophon) {
          travel = mobileGalleryTravel(
              passed,
              remaining,
              Math.min(root.clientHeight, viewport?.height ?? root.clientHeight),
              colophon.getBoundingClientRect().top,
              link.offsetHeight,
          )
        }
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
        // A full-screen window can show the entire gallery below the header.
        // Start when the sheep enters from below, but wait for the project
        // links to pass if the left margin cannot fit the QR link.
        let passed = Math.min(scroll, root.clientHeight - gallery.getBoundingClientRect().top)
        if (passed > 0 && projects) {
          const section = projects.getBoundingClientRect()
          if (link.getBoundingClientRect().right > section.left) {
            passed = Math.min(passed, bar.bottom - section.bottom)
          }
        }
        const distance = passed + remaining

        if (passed > 0 && distance >= link.offsetHeight) {
          const envelope = centreY(contact)
          const line = centreY(ruleLabel) - remaining
          const stop = Math.min(envelope, Math.max(envelope - remaining, line))
          y += (stop - footerLift - atHeader) * ease(passed / distance)
        }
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

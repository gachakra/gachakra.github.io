'use client'

import { useEffect, useRef } from 'react'
import { pageLinks } from '@/contexts/Notonza/pageLinks'
import { NotonzaSignature } from '@/ui/components/NotonzaSignature/NotonzaSignature'

// Keep the original descent timing and finish just above the envelope centre.
const footerLift = 5
const mobileDrop = 4

function centreY(element: Element) {
  const rect = element.getBoundingClientRect()
  return rect.top + rect.height / 2
}

function ease(progress: number) {
  const t = Math.min(1, Math.max(0, progress))
  return t * t * (3 - 2 * t)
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
    const contact = document.querySelector('.contact-mail')
    const ruleLabel = document.querySelector('.footer-social-title')
    let frame = 0

    const update = () => {
      frame = 0
      const scroll = Math.max(0, window.scrollY)
      if (reduced.matches || !scroll) {
        link.style.removeProperty('--signature-drop')
        return
      }

      if (narrow.matches) {
        // Add headroom as the header crosses the 12px top padding on phones.
        link.style.setProperty('--signature-drop', mobileDrop * ease(scroll / 12) + 'px')
        return
      }

      const bar = header.getBoundingClientRect()
      const origin = bar.top + bar.height / 2 - 4
      const limit = document.documentElement.scrollHeight - document.documentElement.clientHeight
      const remaining = Math.max(0, limit - scroll)
      const atHeader = origin + Math.min(scroll, 20)
      let y = atHeader

      if (limit > 0 && contact?.classList.contains('is-positioned') && ruleLabel) {
        // Project the existing EXTERNAL rule to the last scroll position. At the end
        // use the actual envelope centre, including its clearance on short screens.
        const envelope = centreY(contact)
        const line = centreY(ruleLabel) - remaining
        const stop = Math.min(envelope, Math.max(envelope - remaining, line))
        const galleryStart = gallery ? scroll + gallery.getBoundingClientRect().top - bar.height : 0
        // Leave enough scroll distance for the descent even if the whole
        // gallery and footer fit on a tall monitor.
        const runway = Math.max(bar.height, stop - atHeader)
        const start = Math.max(0, Math.min(galleryStart, limit - runway))

        // Reach the gallery on its left edge, then settle over the uncut rule.
        if (start > 0) {
          y += (bar.bottom - atHeader) * ease((scroll - Math.max(0, start - 120)) / Math.min(120, start))
        }
        y += (stop - footerLift - y) * ease((scroll - start) / (limit - start))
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

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('pageshow', schedule)
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    narrow.addEventListener('change', schedule)

    return () => {
      cancelAnimationFrame(frame)
      mail.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('pageshow', schedule)
      window.removeEventListener('resize', schedule)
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

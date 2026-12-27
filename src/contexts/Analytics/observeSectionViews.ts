import type { SectionId } from './events'
import { trackSectionView } from './tracking'

// 長い本文の高さに左右されないよう、見出しなど短い目印の到達を測る。
const markers: [SectionId, string][] = [
  ['business_card', '.business-card [data-card-side="front"]'],
  ['about', '.about-me h2'],
  ['experience', '.professional-experience h2'],
  ['tech_stack', '.technical-stack h2'],
  ['nune', '[data-project="nune"] h4'],
  ['enumex', '[data-project="enumex"] h4'],
  ['uriex', '[data-project="uriex"] h4'],
  ['artwork', '.some-doodle-works h2'],
  ['footer', '.site-footer .copyright'],
]

export function observeSectionViews(signal: AbortSignal) {
  if (!document.querySelector('.business-card') || !('IntersectionObserver' in window)) {
    return
  }

  const pending = new Map<Element, SectionId>()
  const timers = new Map<Element, number>()
  let observing = false

  function cancel(target: Element) {
    window.clearTimeout(timers.get(target))
    timers.delete(target)
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      cancel(target)
      const sectionId = pending.get(target)
      if (!observing || !sectionId || intersectionRatio < 0.5) {
        continue
      }
      timers.set(target, window.setTimeout(() => {
        timers.delete(target)
        if (observing && !document.hidden) {
          trackSectionView({ sectionId })
          observer.unobserve(target)
          pending.delete(target)
        }
      }, 1000))
    }
  }, { threshold: 0.5 })

  function pause() {
    observing = false
    observer.disconnect()
    observer.takeRecords()
    timers.forEach((_, target) => cancel(target))
  }

  function observeVisiblePage() {
    if (document.hidden || document.querySelector('dialog[open], .enlarged-img')) {
      pause()
    }
    else if (!observing && !signal.aborted) {
      observing = true
      pending.forEach((_, target) => observer.observe(target))
    }
  }

  for (const [id, selector] of markers) {
    const target = document.querySelector(selector)
    if (target) {
      pending.set(target, id)
    }
  }

  // モーダルを閉じても見出しの交差率は変わらないため、閉じた時点から測り直す。
  // 画像は body 直下に追加され、サンプルは既存の dialog の open だけが変わる。
  const overlays = new MutationObserver(observeVisiblePage)
  overlays.observe(document.body, { childList: true })
  const dialog = document.querySelector('#sample-dialog')
  if (dialog) {
    overlays.observe(dialog, { attributeFilter: ['open'] })
  }

  observeVisiblePage()
  document.addEventListener('visibilitychange', observeVisiblePage, { signal })
  window.addEventListener('pagehide', pause, { signal })
  window.addEventListener('pageshow', observeVisiblePage, { signal })
  signal.addEventListener('abort', () => {
    overlays.disconnect()
    pause()
  }, { once: true })
}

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

  const header = document.querySelector('.site-header')
  const pending = new Map<Element, SectionId>()
  const timers = new Map<Element, number>()
  let observer: IntersectionObserver | undefined
  let headerHeight = 0

  function cancel(target: Element) {
    window.clearTimeout(timers.get(target))
    timers.delete(target)
  }

  function handleIntersections(entries: IntersectionObserverEntry[], source: IntersectionObserver) {
    // 再構築前の通知で、新しい監視のタイマーを取り消さない。
    if (source !== observer) {
      return
    }

    for (const { target, intersectionRatio } of entries) {
      cancel(target)
      const sectionId = pending.get(target)
      if (!sectionId || intersectionRatio < 0.5) {
        continue
      }
      timers.set(target, window.setTimeout(() => {
        timers.delete(target)
        if (source === observer && !document.hidden) {
          trackSectionView({ sectionId })
          source.unobserve(target)
          pending.delete(target)
        }
      }, 1000))
    }
  }

  function pause() {
    observer?.disconnect()
    observer?.takeRecords()
    observer = undefined
    timers.forEach((_, target) => cancel(target))
  }

  function observeVisiblePage() {
    if (signal.aborted || document.hidden || document.querySelector('dialog[open], .enlarged-img')) {
      pause()
      return
    }

    // sticky の top は 0。ページ先頭でヘッダーの上にある余白は高さに含めない。
    const height = Math.ceil(header?.getBoundingClientRect().height ?? 0)
    if (observer && height === headerHeight) {
      return
    }

    // rootMargin は作成後に変更できない。計測済みの目印は復活させない。
    pause()
    headerHeight = height
    const next = new IntersectionObserver(handleIntersections, {
      rootMargin: `-${height}px 0px 0px`,
      threshold: 0.5,
    })
    observer = next
    pending.forEach((_, target) => next.observe(target))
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

  let resize: ResizeObserver | undefined
  if (header && 'ResizeObserver' in window) {
    resize = new ResizeObserver(observeVisiblePage)
    resize.observe(header, { box: 'border-box' })
  }
  else if (header) {
    window.addEventListener('resize', observeVisiblePage, { signal })
  }

  observeVisiblePage()
  document.addEventListener('visibilitychange', observeVisiblePage, { signal })
  window.addEventListener('pagehide', pause, { signal })
  window.addEventListener('pageshow', observeVisiblePage, { signal })
  signal.addEventListener('abort', () => {
    resize?.disconnect()
    overlays.disconnect()
    pause()
  }, { once: true })
}

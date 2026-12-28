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

/**
 * トップの各目印が半分以上見える状態を 1 秒確認したら、この監視中に一度だけ閲覧を記録する。
 * 名刺は画像の読み込みを待つ。ページ非表示や拡大表示を挟んだ時間は通算せず、abort で監視と計時を終える。
 */
export function observeSectionViews(signal: AbortSignal) {
  if (!document.querySelector('.business-card') || !('IntersectionObserver' in window)) {
    return
  }

  const header = document.querySelector('.site-header')
  const viewport = window.visualViewport
  const pending = new Map<Element, SectionId>()
  const candidates = new Set<Element>()
  const timers = new Map<Element, number>()
  let observer: IntersectionObserver | undefined
  let headerHeight = 0

  function cancel(target: Element) {
    window.clearTimeout(timers.get(target))
    timers.delete(target)
  }

  // 交差範囲から、ピンチ拡大で画面外になった部分と現在のヘッダー下端までを除く。
  function visibleBounds() {
    const left = viewport?.offsetLeft ?? 0
    const top = viewport?.offsetTop ?? 0
    return {
      left,
      top: Math.max(top, Math.ceil(header?.getBoundingClientRect().bottom ?? 0)),
      right: left + (viewport?.width ?? document.documentElement.clientWidth),
      bottom: top + (viewport?.height ?? document.documentElement.clientHeight),
    }
  }

  function isHalfVisible(target: Element, bounds = visibleBounds()) {
    const rect = target.getBoundingClientRect()
    const width = Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left)
    const height = Math.min(rect.bottom, bounds.bottom) - Math.max(rect.top, bounds.top)
    return width > 0 && height > 0 && width * height >= rect.width * rect.height * 0.5
  }

  /**
   * 候補の表示面積が足りなくなったら計時を取り消す。期限にも現在の表示範囲と監視元を確認し、
   * ヘッダーの移動やピンチ拡大、監視の作り直しをまたいで誤って記録するのを防ぐ。
   */
  function updateTimer(target: Element, bounds: ReturnType<typeof visibleBounds>) {
    const sectionId = pending.get(target)
    const source = observer
    if (!source || !sectionId || !isHalfVisible(target, bounds)) {
      cancel(target)
      return
    }
    if (timers.has(target)) {
      return
    }

    timers.set(target, window.setTimeout(() => {
      timers.delete(target)
      if (source === observer && !document.hidden && isHalfVisible(target)) {
        trackSectionView({ sectionId })
        source.unobserve(target)
        candidates.delete(target)
        pending.delete(target)
      }
    }, 1000))
  }

  function checkViewport() {
    if (!candidates.size) {
      return
    }
    const bounds = visibleBounds()
    candidates.forEach(target => updateTimer(target, bounds))
  }

  // 初回スクロール中は高さも交差率の判定も変わらず、ヘッダーの下端だけが動くことがある。
  // 演出の各フレームでまとめて書かれる style と、終了時の解除をその都度反映する。
  const headerPosition = new MutationObserver(checkViewport)

  /**
   * 交差率で再判定の候補を絞る。実際の計時には、ヘッダーや画面外を除いた面積を使う。
   */
  function handleIntersections(entries: IntersectionObserverEntry[], source: IntersectionObserver) {
    // 再構築前の通知で、新しい監視のタイマーを取り消さない。
    if (source !== observer) {
      return
    }

    for (const { target, intersectionRatio } of entries) {
      if (!pending.has(target) || intersectionRatio < 0.5) {
        candidates.delete(target)
        cancel(target)
      }
      else {
        candidates.add(target)
      }
    }
    checkViewport()
  }

  function pause() {
    headerPosition.disconnect()
    observer?.disconnect()
    observer?.takeRecords()
    observer = undefined
    candidates.clear()
    timers.forEach((_, target) => cancel(target))
  }

  function observeVisiblePage() {
    if (signal.aborted || document.hidden || document.querySelector('dialog[open], .enlarged-img')) {
      pause()
      return
    }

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
    if (header) {
      headerPosition.observe(header, { attributeFilter: ['style'] })
    }
    pending.forEach((_, target) => next.observe(target))
  }

  for (const [id, selector] of markers) {
    const target = document.querySelector(selector)
    if (!target) {
      continue
    }

    // 名刺の枠は画像の到着前や読込失敗時にも面積を持つ。表示可能になってから測る。
    if (target instanceof HTMLImageElement && (!target.complete || !target.naturalWidth)) {
      target.addEventListener('load', () => {
        pending.set(target, id)
        observer?.observe(target)
      }, { once: true, signal })
    }
    else {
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

  // 通常のスクロールは IntersectionObserver に任せる。表示範囲が狭いときだけ、
  // ピンチ拡大後のパンと文書のスクロールの両方で候補を再判定する。
  if (viewport) {
    const passive = { passive: true, signal }
    const resizeViewport = () => {
      const root = document.documentElement
      if (viewport.width < root.clientWidth || viewport.height < root.clientHeight) {
        window.addEventListener('scroll', checkViewport, passive)
      }
      else {
        window.removeEventListener('scroll', checkViewport)
      }
      checkViewport()
    }
    viewport.addEventListener('resize', resizeViewport, passive)
    viewport.addEventListener('scroll', checkViewport, passive)
    resizeViewport()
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

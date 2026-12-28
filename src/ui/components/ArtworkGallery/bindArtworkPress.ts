/**
 * 作品名を表示するまでの押下時間（ms）と、指先のぶれとして許す開始点からの距離（CSS px）。
 */
const holdMs = 150
const movementTolerance = 10

/**
 * 作品名の表示を待っている間と、表示したまま押している間で共有する一回分の操作。
 * タイマーの発火と独立に長押しを判定できるよう、開始イベントの時刻も保持する。
 */
type Press = {
  image: HTMLImageElement
  id: number
  x: number
  y: number
  start: number
  timer: number
}

/**
 * マウス以外の主ポインターで作品を長押ししている間、作品名の表示を引き受ける。
 * 表示の直前に `clearTimed` で自動表示を解除し、指を離すか操作が中断されたら長押し表示を外す。
 * タップによる拡大は click に任せ、スクロールやピンチを妨げないよう pointerdown の既定動作を残す。
 *
 * @returns イベントの監視と進行中の押下を解除する関数。
 */
export function bindArtworkPress(gallery: HTMLElement, clearTimed: () => void) {
  const listeners = new AbortController()
  const { signal } = listeners
  let active: Press | undefined
  let blocked: HTMLImageElement | undefined

  /**
   * 押下が終わった後に届く click を、長押しや中断時は同じ画像に限って抑止する。
   * 短いタップなら `false` を渡し、拡大表示へ進める。
   */
  function end(suppressClick = true) {
    if (!active) {
      return
    }

    clearTimeout(active.timer)
    if (active.image.dataset.caption === 'held') {
      delete active.image.dataset.caption
    }
    if (suppressClick) {
      blocked = active.image
    }
    active = undefined
  }

  function cancel() {
    end()
  }

  function start(event: PointerEvent) {
    cancel()
    if (!event.isPrimary) {
      return
    }
    blocked = undefined
    const image = event.target
    if (event.pointerType === 'mouse' || event.button !== 0 ||
        !(image instanceof HTMLImageElement) || !gallery.contains(image)) {
      return
    }

    const timer = window.setTimeout(() => {
      clearTimed()
      image.dataset.caption = 'held'
    }, holdMs)
    active = { image, id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp, timer }
  }

  function move(event: PointerEvent) {
    if (active && active.id === event.pointerId
        && Math.hypot(event.clientX - active.x, event.clientY - active.y) > movementTolerance) {
      cancel()
    }
  }

  /**
   * 最後の移動通知から指を離すまでにずれた場合も、押下開始点からの距離で判定する。
   */
  function release(event: PointerEvent) {
    move(event)
    if (active && active.id === event.pointerId) {
      // 描画が重くタイマーが遅れた場合も、長押しの直後に拡大させない。
      end(event.timeStamp - active.start >= holdMs || active.image.dataset.caption === 'held')
    }
  }

  const observe = { signal, capture: true, passive: true }
  document.addEventListener('pointerdown', start, observe)
  document.addEventListener('pointermove', move, observe)
  document.addEventListener('pointerup', release, observe)
  document.addEventListener('pointercancel', cancel, observe)
  window.addEventListener('scroll', cancel, { signal, passive: true })
  window.addEventListener('blur', cancel, { signal })
  window.addEventListener('pagehide', cancel, { signal })
  document.addEventListener('visibilitychange', cancel, { signal })
  document.addEventListener('keydown', () => {
    cancel()
    blocked = undefined
  }, { signal })
  gallery.addEventListener('click', event => {
    clearTimed()
    if (event.target === blocked) {
      blocked = undefined
      event.preventDefault()
      event.stopPropagation()
    }
  }, { signal, capture: true })

  return () => {
    listeners.abort()
    cancel()
  }
}

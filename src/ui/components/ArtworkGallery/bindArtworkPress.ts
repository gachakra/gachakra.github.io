const holdMs = 150
const movementTolerance = 10

type Press = {
  image: HTMLImageElement
  id: number
  x: number
  y: number
  start: number
  timer: number
}

// タップの拡大は既存の click に任せる。指を止めたときだけ作品名を表示し、
// スクロールやピンチのために pointerdown の既定動作は妨げない。
export function bindArtworkPress(gallery: HTMLElement, clearTimed: () => void) {
  const listeners = new AbortController()
  const { signal } = listeners
  let active: Press | undefined
  let blocked: HTMLImageElement | undefined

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

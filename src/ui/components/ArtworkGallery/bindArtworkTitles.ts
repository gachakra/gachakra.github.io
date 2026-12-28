import { bindArtworkPress } from './bindArtworkPress'

/**
 * 画面上端からの表示位置の割合、再表示を許すまでの距離（CSS px）、表示時間（ms）。
 * 表示位置の近くでスクロールが細かく往復しても、同じ作品名を繰り返し出さない。
 */
const triggerPosition = .40
const rearmDistance = 42
const displayMs = 1100

/**
 * スクロールや拡大表示からの復帰に合わせ、作品名を一定時間表示する。
 * 自動表示のタイマーは作品ごとに持ち、長押し中の表示は `bindArtworkPress` に委ねる。
 *
 * @returns 長押しを含むイベント監視、描画予約、表示タイマーを解除する関数。
 */
export function bindArtworkTitles(gallery: HTMLDivElement) {
  const listeners = new AbortController()
  const { signal } = listeners
  const touch = window.matchMedia('(hover: none) and (pointer: coarse)')
  const works = Array.from(gallery.querySelectorAll<HTMLImageElement>('.mm-columns__img'), image => ({
    image,
    item: image.closest<HTMLElement>('.mm-columns__item')!,
    previous: null as number | null,
    ready: true,
    timer: 0,
  }))

  /**
   * 一作品分の通過判定と表示期限。`previous` は判定線からの符号付き距離で、
   * 直前と比較できないときは null にして次の計測を起点にする。
   */
  type Work = typeof works[number]
  let frame = 0
  let returnFrame = 0

  function clear(work: Work) {
    clearTimeout(work.timer)
    if (work.image.dataset.caption === 'timed') {
      delete work.image.dataset.caption
    }
    work.image.removeAttribute('data-timed-exit')
  }

  function clearTimed() {
    works.forEach(clear)
  }

  /**
   * 長押し表示を優先し、自動表示同士が重なったときだけ表示期限を延ばす。
   * 時間切れによる消去は、操作による即時解除と区別できるよう印を残す。
   */
  function show(work: Work) {
    if (work.image.dataset.caption === 'held') {
      return
    }

    clear(work)
    work.image.dataset.caption = 'timed'
    work.timer = window.setTimeout(() => {
      work.image.setAttribute('data-timed-exit', '')
      delete work.image.dataset.caption
    }, displayMs)
  }

  function canShow() {
    return !document.hidden && !document.querySelector('dialog[open]')
        && (!window.visualViewport || window.visualViewport.scale === 1)
  }

  /**
   * 外枠の中心が判定線を横切った作品を探す。`reset` 時は通過を判定せず現在位置を新しい起点にする。
   * ダイアログ表示中やピンチ拡大中などに計測した位置は、再開後の通過判定に使わない。
   */
  function measure(reset = false) {
    if (!touch.matches || !canShow()) {
      for (const work of works) {
        work.previous = null
      }
      clearTimed()
      return
    }

    // 浮き上がる画像の外枠の中心を使い、上下どちらのスクロールでも一度だけ出す。
    const height = window.innerHeight
    const line = height * triggerPosition
    for (const work of works) {
      const rect = work.item.getBoundingClientRect()
      const distance = rect.top + rect.height / 2 - line
      const before = work.previous
      work.previous = distance
      if (reset || before === null) {
        work.ready = true
        continue
      }

      const crossed = (before > 0 && distance <= 0) || (before < 0 && distance >= 0)
      if (work.ready && crossed && rect.bottom > 0 && rect.top < height) {
        show(work)
        work.ready = false
      }
      if (Math.abs(distance) > rearmDistance) {
        work.ready = true
      }
    }
  }

  function schedule() {
    if (touch.matches && !frame) {
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
  }

  function reset() {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(returnFrame)
    frame = returnFrame = 0
    clearTimed()
    measure(true)
  }

  /**
   * 拡大表示から戻った作品を、復元されたフォーカスで特定する。
   * タッチ主体の環境に加え、マウスも使える環境で直近の入力がタッチやペンの場合も対象にする。
   */
  function onClose(event: Event) {
    if (!(event.target instanceof HTMLDialogElement) || !event.target.matches('.artwork-viewer')) {
      return
    }

    // ビューアがスクロール位置と元画像へのフォーカスを復元した後から数え直す。
    reset()
    returnFrame = requestAnimationFrame(() => {
      returnFrame = 0
      measure(true)
      const work = works.find(({ image }) => image === document.activeElement)
      if (!work || !canShow() || (!touch.matches && !gallery.hasAttribute('data-touch'))) {
        return
      }

      work.image.toggleAttribute('data-pointer-return', gallery.hasAttribute('data-touch'))
      show(work)
      work.ready = work.previous === null || Math.abs(work.previous) > rearmDistance
    })
  }

  function keyboard() {
    gallery.removeAttribute('data-touch')
    gallery.querySelector('[data-pointer-return]')?.removeAttribute('data-pointer-return')
  }

  function input(event: PointerEvent) {
    gallery.toggleAttribute('data-touch', event.pointerType !== 'mouse')
  }

  const unbindPress = bindArtworkPress(gallery, clearTimed)
  document.addEventListener('pointerdown', input, { signal, passive: true })
  gallery.addEventListener('pointerover', input, { signal, passive: true })
  document.addEventListener('keydown', keyboard, { signal })
  gallery.addEventListener('focusout', event => {
    if (event.target instanceof HTMLImageElement) {
      event.target.removeAttribute('data-pointer-return')
    }
  }, { signal })
  document.addEventListener('close', onClose, { signal, capture: true })
  document.addEventListener('visibilitychange', reset, { signal })
  window.addEventListener('pagehide', reset, { signal })
  window.addEventListener('pageshow', reset, { signal })
  window.addEventListener('scroll', schedule, { signal, passive: true })
  window.addEventListener('resize', schedule, { signal })
  window.visualViewport?.addEventListener('resize', schedule, { signal })
  touch.addEventListener('change', reset, { signal })

  document.addEventListener('contextmenu', event => {
    const pointerMenu = event.button === 2 || event.ctrlKey || event.pointerType === 'touch'
    if (pointerMenu && event.target instanceof HTMLImageElement
        && (gallery.contains(event.target) || event.target.matches('.artwork-viewer-stage img'))) {
      event.preventDefault()
    }
  }, { signal })

  measure(true)
  return () => {
    listeners.abort()
    unbindPress()
    cancelAnimationFrame(frame)
    cancelAnimationFrame(returnFrame)
    clearTimed()
    keyboard()
  }
}

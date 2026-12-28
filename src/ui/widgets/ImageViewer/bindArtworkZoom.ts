/**
 * 全体表示を 1 とする倍率の一段分。ボタン、画像のクリック、キー操作で共有する。
 */
const step = 1.35

type Point = { x: number; y: number }

/**
 * 左ボタンを押した画面上の位置と、その時点のスクロール量を CSS px で保持する。
 */
type Drag = Point & { id: number; left: number; top: number }

/**
 * 開いた Dialog 一回分の倍率、画像の配置とドラッグを管理する。
 * 画面サイズが変わったときや高解像度版への切り替えでも、同じ画像要素と倍率を使い続ける。
 *
 * @returns 表示領域の監視、入力と画像の読み込みに対するリスナーを解除する関数。
 */
export function bindArtworkZoom(
    dialog: HTMLDialogElement,
    viewport: HTMLElement,
    source: HTMLImageElement,
) {
  const stage = viewport.querySelector<HTMLElement>('.artwork-viewer-stage')!
  const image = stage.querySelector('img')!
  const minus = dialog.querySelector<HTMLButtonElement>('[data-viewer-action="zoom-out"]')!
  const plus = dialog.querySelector<HTMLButtonElement>('[data-viewer-action="zoom-in"]')!
  const fit = dialog.querySelector<HTMLButtonElement>('[data-viewer-action="fit"]')!
  const close = dialog.querySelector<HTMLButtonElement>('[data-viewer-action="close"]')!
  const scaleLabel = dialog.querySelector('output')!
  const zoomHint = dialog.querySelector<HTMLElement>('.artwork-viewer-zoom-hint')!
  const listeners = new AbortController()
  const { signal } = listeners

  let zoom = 1
  let maximum = 2
  let stageInset = 0
  let fitWidth = 0
  let fitHeight = 0
  let drag: Drag | undefined
  let dragged = false

  function center(): Point {
    const rect = viewport.getBoundingClientRect()
    return { x: rect.left + viewport.clientWidth / 2, y: rect.top + viewport.clientHeight / 2 }
  }

  /**
   * 指定点（省略時は表示領域の中心）が画像のどこに重なるかを比率で記録し、
   * 拡縮後もその箇所が同じ画面位置に来るようスクロールを補正する。全体表示では原点に戻す。
   */
  function renderZoom(requested: number, point = center()) {
    if (!fitWidth || !fitHeight) {
      return
    }

    const before = image.getBoundingClientRect()
    const x = before.width ? Math.max(0, Math.min(1, (point.x - before.left) / before.width)) : .5
    const y = before.height ? Math.max(0, Math.min(1, (point.y - before.top) / before.height)) : .5
    zoom = Math.max(1, Math.min(maximum, requested))
    const width = fitWidth * zoom
    const height = fitHeight * zoom

    image.style.width = `${width}px`
    image.style.height = `${height}px`
    stage.style.width = `${Math.max(viewport.clientWidth, width + stageInset)}px`
    stage.style.height = `${Math.max(viewport.clientHeight, height + stageInset)}px`

    const after = image.getBoundingClientRect()
    viewport.scrollLeft += after.left + x * after.width - point.x
    viewport.scrollTop += after.top + y * after.height - point.y
    if (zoom === 1) {
      viewport.scrollLeft = 0
      viewport.scrollTop = 0
    }

    image.classList.toggle('at-max-zoom', zoom >= maximum)
    updateControls()
  }

  /**
   * 画像の寸法が分かるまでは「閉じる」だけを有効にする。
   * 読み込み後は倍率の上限と下限から、その時点で使える操作を決める。
   */
  function updateControls() {
    minus.disabled = zoom <= 1
    plus.disabled = !fitWidth || !fitHeight || zoom >= maximum
    fit.disabled = zoom <= 1
    scaleLabel.textContent = `${Math.round(zoom * 100)}%`
    zoomHint.hidden = zoom <= 1
  }

  /**
   * 利用者の操作で実際に倍率が変わったときだけ、元画像に拡大・縮小の方向を通知する。
   * 上限・下限を超える操作や、読み込み・リサイズによる再計算は通知に含めない。
   */
  function applyZoom(requested: number, point?: Point) {
    const previous = zoom
    renderZoom(requested, point)
    if (zoom !== previous) {
      source.dispatchEvent(new CustomEvent('notonza:artwork-zoom', {
        detail: zoom > previous ? 'in' : 'out',
      }))
    }
  }

  /**
   * 画像の読み込みや表示領域の変化に合わせ、余白を含めて収まる大きさを求め直す。
   * 全体表示で元の寸法を超えないようにし、現在の相対倍率は新しい上限の範囲で引き継ぐ。
   */
  function recalculateFit() {
    if (!image.naturalWidth || !image.naturalHeight || !dialog.open) {
      return
    }
    stageInset = 2 * (parseFloat(getComputedStyle(stage).paddingLeft) || 0)
    const ratio = Math.min(
        Math.max(1, viewport.clientWidth - stageInset) / image.naturalWidth,
        Math.max(1, viewport.clientHeight - stageInset) / image.naturalHeight,
        1,
    )
    fitWidth = image.naturalWidth * ratio
    fitHeight = image.naturalHeight * ratio
    // 原寸相当までの拡大を基本とし、小さな画像でも 2 倍、大きな画像では 8 倍を上限にする。
    maximum = Math.max(2, Math.min(8, 1 / ratio))
    renderZoom(zoom)
  }

  updateControls()
  minus.addEventListener('click', () => applyZoom(zoom / step), { signal })
  plus.addEventListener('click', () => applyZoom(zoom * step), { signal })
  fit.addEventListener('click', () => applyZoom(1), { signal })
  close.addEventListener('click', () => dialog.close(), { signal })

  image.addEventListener('click', event => {
    if (!dragged) {
      applyZoom(event.shiftKey ? zoom / step : zoom * step, { x: event.clientX, y: event.clientY })
    }
  }, { signal })
  stage.addEventListener('click', event => {
    if (event.target === stage && !dragged) {
      dialog.close()
    }
  }, { signal })

  /**
   * ドラッグしたという記録は次の押下まで残す。直後の click で画像を拡大したり、
   * 余白でボタンを離したときに Dialog を閉じたりしないため。
   */
  function finishDrag(event: PointerEvent) {
    if (event.pointerId === drag?.id) {
      drag = undefined
      image.classList.remove('is-dragging')
    }
  }

  stage.addEventListener('pointerdown', () => {
    dragged = false
    drag = undefined
  }, { signal, capture: true })
  image.addEventListener('pointerdown', event => {
    // タッチ操作の移動はブラウザーのスクロールに任せる。
    if (event.pointerType !== 'mouse' || event.button !== 0 || zoom <= 1) {
      return
    }
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    }
  }, { signal })
  image.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) {
      return
    }
    if (!(event.buttons & 1)) {
      finishDrag(event)
      return
    }

    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!dragged && Math.hypot(dx, dy) < 5) {
      return
    }
    if (!dragged) {
      dragged = true
      image.setPointerCapture(event.pointerId)
      image.classList.add('is-dragging')
    }
    viewport.scrollLeft = drag.left - dx
    viewport.scrollTop = drag.top - dy
  }, { signal })
  image.addEventListener('pointerup', finishDrag, { signal })
  image.addEventListener('pointercancel', finishDrag, { signal })
  image.addEventListener('lostpointercapture', finishDrag, { signal })

  // マウスを止めたまま Shift を操作してもカーソルを更新する。拡縮方向は click 時点で決める。
  function setZoomOutCursor(shift: boolean) {
    dialog.classList.toggle('is-zooming-out', shift)
  }

  dialog.addEventListener('pointermove', event => setZoomOutCursor(event.shiftKey), { signal })
  window.addEventListener('blur', () => setZoomOutCursor(false), { signal })
  dialog.addEventListener('keyup', event => setZoomOutCursor(event.shiftKey), { signal })
  dialog.addEventListener('keydown', event => {
    setZoomOutCursor(event.shiftKey)
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return
    }
    if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      applyZoom(zoom * step)
    }
    else if (event.key === '-') {
      event.preventDefault()
      applyZoom(zoom / step)
    }
    else if (event.key === '0') {
      event.preventDefault()
      applyZoom(1)
    }
  }, { signal })

  const observer = new ResizeObserver(recalculateFit)
  observer.observe(viewport)
  image.addEventListener('load', recalculateFit, { signal })
  if (image.complete) {
    recalculateFit()
  }

  return () => {
    listeners.abort()
    observer.disconnect()
  }
}

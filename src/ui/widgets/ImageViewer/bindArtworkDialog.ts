import { bindArtworkZoom } from './bindArtworkZoom'

/**
 * 作品の Dialog を開き、表示中だけページを固定する。
 * タッチ主体のブラウザーでは sticky ヘッダーと表示領域のずれを避けるため、
 * ルートの overflow を変えずに、フォーカス移動前の座標で body を固定する。
 *
 * @returns 閉じ方によらず拡大操作と固定を解除し、元画像にフォーカスを戻す関数。
 */
export function bindArtworkDialog(dialog: HTMLDialogElement, source: HTMLImageElement) {
  const viewport = dialog.querySelector<HTMLElement>('.artwork-viewer-viewport')!
  const touchFirst = window.matchMedia('(hover: none) and (pointer: coarse)').matches
  const { scrollX, scrollY } = window

  dialog.showModal()
  viewport.focus({ preventScroll: true })
  if (touchFirst) {
    document.body.style.setProperty('--artwork-scroll-top', `${-scrollY}px`)
    document.body.style.setProperty('--artwork-scroll-left', `${-scrollX}px`)
    document.body.classList.add('artwork-viewer-scroll-frozen')
  }
  else {
    document.documentElement.classList.add('artwork-viewer-scroll-locked')
  }

  const stopZoom = bindArtworkZoom(dialog, viewport, source)

  return () => {
    stopZoom()
    if (dialog.open) {
      dialog.close()
    }

    if (touchFirst) {
      document.body.classList.remove('artwork-viewer-scroll-frozen')
      document.body.style.removeProperty('--artwork-scroll-top')
      document.body.style.removeProperty('--artwork-scroll-left')
      window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' })
    }
    else {
      document.documentElement.classList.remove('artwork-viewer-scroll-locked')
    }
    if (source.isConnected) {
      source.focus({ preventScroll: true })
    }
  }
}

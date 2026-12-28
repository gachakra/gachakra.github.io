import { prepareSampleCopyTracking, trackSampleOpen } from '@/contexts/Analytics/tracking'
import type { Sample } from '@/content/software-projects/samples'

type ScrollPosition = { x: number; y: number }

/**
 * 押下から click まで持ち越す、Dialog を閉じる操作の候補。
 * pointerup まで届いた操作でも、途中でスクロールや複数指の操作があれば候補から外す。
 */
type Tap = {
  id: number
  x: number
  y: number
  time: number
  backdrop: boolean
  interactive: boolean
  cancelled: boolean
  completed: boolean
}

/**
 * ギャラリー内のボタンを起点に、対応するサンプルの表示・コピー・終了処理を結び付ける。
 * 本文はそのまま DOM に挿入するため、samples にはサイト内で作成した HTML だけを渡す。
 * 監視期間は SampleDialog のマウントからアンマウントまで。
 *
 * @returns すべての Listener を解除し、表示中なら Dialog を閉じてページの操作を元に戻す関数。
 */
export function bindSampleDialog(dialog: HTMLDialogElement, samples: readonly Sample[]): () => void {

  const title = dialog.querySelector<HTMLElement>('#sample-dialog-title')!
  const content = dialog.querySelector<HTMLElement>('#sample-dialog-content')!
  const close = dialog.querySelector<HTMLButtonElement>('#sample-close')!
  const copy = dialog.querySelector<HTMLButtonElement>('#sample-copy')!
  const status = dialog.querySelector<HTMLElement>('#sample-status')!
  const listeners = new AbortController()
  const { signal } = listeners
  let opener: HTMLButtonElement | null = null
  let tap: Tap | null = null
  let frozenScroll: ScrollPosition | null = null
  const touchFirst = window.matchMedia('(hover: none) and (pointer: coarse)')
  const tapToClose = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)')
  const interactiveSelector = 'a, button, input, select, textarea, [contenteditable], [role="button"]'

  /**
   * 背景を固定する。タッチ主体の環境では、showModal によるフォーカス移動より前の
   * スクロール位置を使い、body の固定中も同じ場所が見えるようにする。
   * タッチ環境でルートの overflow 切り替えによる表示領域の変動を避ける。
   */
  function lockPageScroll(scrollPosition: ScrollPosition) {
    if (touchFirst.matches) {
      frozenScroll = scrollPosition
      document.body.style.setProperty('--sample-scroll-top', `${-scrollPosition.y}px`)
      document.body.style.setProperty('--sample-scroll-left', `${-scrollPosition.x}px`)
      document.body.classList.add('sample-dialog-scroll-frozen')
    }
    else {
      document.documentElement.classList.add('sample-dialog-open')
      document.body.classList.add('sample-dialog-open')
    }
  }

  /**
   * 画面の回転や入力機器の変更を挟んでも、開いたときの固定方法に合わせて解除する。
   * 座標を保存した場合だけ、body の固定を外してから元の位置へ戻す。
   */
  function unlockPageScroll() {
    document.documentElement.classList.remove('sample-dialog-open')
    document.body.classList.remove('sample-dialog-open')
    if (frozenScroll) {
      const { x, y } = frozenScroll
      frozenScroll = null
      document.body.classList.remove('sample-dialog-scroll-frozen')
      document.body.style.removeProperty('--sample-scroll-top')
      document.body.style.removeProperty('--sample-scroll-left')
      window.scrollTo({ left: x, top: y, behavior: 'instant' })
    }
  }

  // 現在の Card と authored Content を使い、別の template DOM や
  // LegacyInteractions の Script 読込順・初期化済み Node に依存しない。
  document.addEventListener('click', event => {
    const card = event.target instanceof Element
        ? event.target.closest('button[data-sample]')
        : null
    if (!(card instanceof HTMLButtonElement) || !card.closest('.sample-gallery') || dialog.open) {
      return
    }

    const sample = samples.find(item => item.id === card.dataset.sample)
    if (!sample) {
      console.warn('SampleDialog: unknown sample ID', card.dataset.sample)
      return
    }

    opener = card
    title.textContent = card.dataset.sampleTitle ?? ''
    content.innerHTML = sample.html
    content.querySelectorAll<HTMLElement>('[data-language]').forEach(element => {
      element.hidden = element.dataset.language !== document.documentElement.lang
    })
    copy.hidden = !content.querySelector('pre code')
    status.textContent = ''
    const scrollPosition = { x: window.scrollX, y: window.scrollY }
    dialog.showModal()
    dialog.scrollTop = 0
    lockPageScroll(scrollPosition)
    title.focus({ preventScroll: true })
    trackSampleOpen({ sampleId: sample.id })
  }, { capture: true, signal })

  close.addEventListener('click', () => dialog.close(), { signal })

  /**
   * Dialog 自身がイベントの対象になる余白と背後の領域を、枠の内外で区別する。
   * 押下と click の両方が枠外にあるときに限り、背景を押した操作として扱える。
   */
  function isBackdrop(event: MouseEvent) {
    if (event.target !== dialog) {
      return false
    }
    const rect = dialog.getBoundingClientRect()
    return event.clientX < rect.left || event.clientX >= rect.right
        || event.clientY < rect.top || event.clientY >= rect.bottom
  }

  function isInteractive(target: EventTarget | null) {
    return target instanceof Element && Boolean(target.closest(interactiveSelector))
  }

  function movedTooFar(event: PointerEvent, gesture: Tap) {
    return Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 10
  }

  // Scroll、Drag、長押し、Pinch、Text Selection、操作要素の Click を
  // Tap-to-close と区別する。Desktop は Backdrop のみで閉じる。
  dialog.addEventListener('pointerdown', event => {
    if (!event.isPrimary) {
      if (tap) {
        tap.cancelled = true
      }
      return
    }
    tap = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      backdrop: isBackdrop(event),
      interactive: isInteractive(event.target),
      cancelled: event.button !== 0,
      completed: false,
    }
  }, { signal })

  dialog.addEventListener('pointermove', event => {
    if (tap && event.pointerId === tap.id && movedTooFar(event, tap)) {
      tap.cancelled = true
    }
  }, { signal })

  dialog.addEventListener('pointercancel', () => {
    tap = null
  }, { signal })

  dialog.addEventListener('scroll', () => {
    if (tap && !tap.completed) {
      tap.cancelled = true
    }
  }, { capture: true, signal })

  dialog.addEventListener('pointerup', event => {
    if (!tap || event.pointerId !== tap.id) {
      return
    }
    tap.cancelled ||= movedTooFar(event, tap) || event.timeStamp - tap.time > 500
    tap.completed = true
  }, { signal })

  dialog.addEventListener('click', event => {
    const gesture = tap
    tap = null
    if (!gesture?.completed || gesture.cancelled || gesture.interactive
        || event.detail === 0 || isInteractive(event.target)) {
      return
    }

    const selection = window.getSelection()
    if (selection && !selection.isCollapsed && dialog.contains(selection.anchorNode)) {
      return
    }

    const backdrop = isBackdrop(event)
    if (gesture.backdrop && backdrop) {
      dialog.close()
    }
    else if (tapToClose.matches && !gesture.backdrop && !backdrop) {
      dialog.close()
    }
  }, { signal })

  /**
   * 通常の close と解除処理で共用する後始末。
   * 復帰先のカードが残っていれば、復元したスクロール位置を保ったままフォーカスを返す。
   */
  function clearDialog() {
    unlockPageScroll()
    tap = null
    content.replaceChildren()
    status.textContent = ''
    if (opener?.isConnected) {
      opener.focus({ preventScroll: true })
    }
    opener = null
  }

  dialog.addEventListener('close', () => {
    // close Event は非同期のため、既に再度開いていたら新しい内容を消さない。
    if (!dialog.open) {
      clearDialog()
    }
  }, { signal })

  copy.addEventListener('click', async () => {
    const code = content.querySelector('pre code')
    if (!code) {
      return
    }
    const trackSampleCopy = prepareSampleCopyTracking({ sampleId: opener?.dataset.sample })
    const ja = document.documentElement.lang === 'ja'
    // コピーの成否は操作時のサンプルに属する。完了を待つ間に開き直した Dialog には通知しない。
    try {
      await navigator.clipboard.writeText(code.textContent ?? '')
      trackSampleCopy()
      if (!signal.aborted && dialog.open && content.contains(code)) {
        status.textContent = ja ? 'コピーしました。' : 'Copied.'
      }
    }
    catch {
      if (!signal.aborted && dialog.open && content.contains(code)) {
        status.textContent = ja
            ? 'コピーできませんでした。コードを選択してコピーしてください。'
            : 'Could not copy. Select the code and copy it manually.'
      }
    }
  }, { signal })

  return () => {
    listeners.abort()
    if (dialog.open) {
      dialog.close()
    }
    clearDialog()
  }
}

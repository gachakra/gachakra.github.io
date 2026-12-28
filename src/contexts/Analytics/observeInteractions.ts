import { artworks } from '@/content/artworks/artworks'
import type { ContactControl } from './events'
import {
  trackArtworkOpen, trackArtworkZoom, trackBusinessCardOpen, trackContactClick, trackContactHover,
  trackLanguageChange, trackQrInteraction, trackSignatureInteraction,
} from './tracking'

/**
 * 一度の計測開始に紐づく監視条件。再開前から続く操作を除外するため、初回と再開を区別する。
 */
type Observation = { signal: AbortSignal; resumed: boolean }

/**
 * タッチ以外の主ポインターが領域内で動いてから 500ms 後に、表示状態を含む selector を確認する。
 * 条件が揃えば領域を離れるまで一度だけ通知し、スクロールやページの非表示で待機を取り消す。
 * 監視の終了時はリスナーと待機中のタイマーをともに解除する。
 * 動く SVG や装飾の境界をまたいでも、固定した操作領域の中にいる限り同じホバーとして扱う。
 */
function observeHover(
    element: Element,
    { signal, resumed }: Observation,
    selector: string,
    onHover: () => void,
) {
  let timer: number | undefined
  // 再開前から続くホバーは、領域内で動いても新しい進入として扱わない。
  let ignoreUntilLeave = resumed && element.matches(':hover')

  function cancel() {
    window.clearTimeout(timer)
    timer = undefined
  }

  // スクロールや演出で静止中のポインターの下に入るだけでも pointerenter は発火する。
  // 領域内で実際に動いた時から測り、離れるまで同じホバーは一度だけ数える。
  element.addEventListener('pointermove', event => {
    if (ignoreUntilLeave || timer !== undefined || !(event instanceof PointerEvent)
        || event.pointerType === 'touch' || !event.isPrimary) {
      return
    }
    timer = window.setTimeout(() => {
      timer = undefined
      if (!document.hidden && element.matches(selector)) {
        ignoreUntilLeave = true
        onHover()
      }
    }, 500)
  }, { signal })

  element.addEventListener('pointerleave', () => {
    cancel()
    ignoreUntilLeave = false
  }, { signal })
  element.addEventListener('pointercancel', cancel, { signal })
  window.addEventListener('scroll', cancel, { signal, passive: true })
  window.addEventListener('blur', cancel, { signal })
  window.addEventListener('pagehide', cancel, { signal })
  document.addEventListener('visibilitychange', cancel, { signal })
  signal.addEventListener('abort', cancel, { once: true })
}

/**
 * 計測開始時に文書にある操作部を監視し、UI 固有の通知を計測用のイベントに変換する。
 * DOM から受け取った識別子や操作の方向は既知の値に絞り、本文や連絡先を渡さない。
 * 呼び出し元がシグナルを中断すると、この期間の監視がまとめて終了する。
 */
export function observeInteractions(observation: Observation) {
  const { signal } = observation
  const signature = document.querySelector('.header-signature')
  if (signature) {
    observeHover(signature, observation, ':hover', () => trackSignatureInteraction({ type: 'hover' }))
    signature.addEventListener('click', () => trackSignatureInteraction({ type: 'open_qr' }), { signal })
  }

  const contact = document.querySelector('.contact-mail')
  if (contact) {
    observeHover(contact, observation, ':hover.is-address-active.has-address-space', trackContactHover)
  }

  const contacts: [string, ContactControl][] = [
    ['.contact-mail', 'desktop'],
    ['.contact-mail-mobile--envelope', 'mobile_envelope'],
    ['.contact-mail-mobile--plane', 'mobile_plane'],
  ]
  for (const [selector, control] of contacts) {
    document.querySelector(selector)?.addEventListener('notonza:contact-activate', () => {
      trackContactClick({ control })
    }, { signal })
  }

  const qr = document.querySelector('.qr-code-link')
  if (qr) {
    observeHover(qr, observation, ':hover.is-dispersing', () => trackQrInteraction({ type: 'hover' }))

    // 有効なタップの判定は QR 側に任せ、停止・再開をまたいだ押下だけを除外する。
    let startedHere = false
    qr.addEventListener('pointerdown', event => {
      startedHere = event instanceof PointerEvent && event.isPrimary && event.pointerType === 'touch'
    }, { signal, passive: true })
    qr.addEventListener('notonza:qr-press', () => {
      if (startedHere) {
        startedHere = false
        trackQrInteraction({ type: 'press' })
      }
    }, { signal })
  }

  document.addEventListener('notonza:language-change', event => {
    const from: unknown = event instanceof CustomEvent ? event.detail : null
    const to = document.documentElement.lang
    if ((from === 'ja' || from === 'en') && (to === 'ja' || to === 'en')) {
      trackLanguageChange({ from, to })
    }
  }, { signal })

  document.querySelectorAll<HTMLElement>('[data-card-side]').forEach(image => {
    const side = image.dataset.cardSide
    if (side === 'front' || side === 'back') {
      image.addEventListener('notonza:image-open', () => trackBusinessCardOpen({ side }), { signal })
    }
  })

  document.querySelectorAll<HTMLElement>('[data-artwork-id]').forEach(image => {
    const artworkId = artworks.find(work => work.id === image.dataset.artworkId)?.id
    if (!artworkId) {
      return
    }
    image.addEventListener('notonza:image-open', () => trackArtworkOpen({ artworkId }), { signal })
    image.addEventListener('notonza:artwork-zoom', event => {
      const direction: unknown = event instanceof CustomEvent ? event.detail : null
      if (direction === 'in' || direction === 'out') {
        trackArtworkZoom({ artworkId, direction })
      }
    }, { signal })
  })
}

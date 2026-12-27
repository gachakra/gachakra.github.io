import { artworks } from '@/content/artworks/artworks'
import type { ContactControl } from './events'
import {
  trackArtworkOpen, trackArtworkZoom, trackBusinessCardOpen, trackContactClick, trackContactHover,
  trackLanguageChange, trackQrInteraction, trackSignatureInteraction,
} from './tracking'

type Observation = { signal: AbortSignal; resumed: boolean }

// 内部の SVG や連動する装飾には反応せず、固定の操作領域に留まった時だけ数える。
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

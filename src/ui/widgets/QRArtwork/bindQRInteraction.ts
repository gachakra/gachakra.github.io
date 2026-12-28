import type { createQRParticles } from './createQRParticles'

/**
 * タッチの開始位置からの変位を CSS px で判定する。ちょうど 10px までは押下を維持する。
 */
const movementTolerance = 10
type Press = { id: number; x: number; y: number }
type QRParticles = ReturnType<typeof createQRParticles>

/**
 * 固定したリンク領域で QR と「の」への入力を受け取り、粒子の拡散と復帰を指示する。
 * ホバー可能な高精度ポインターの環境ではホームへのリンクを残す。タッチはその環境でも演出専用とする。
 * 履歴復元用に遷移直前の変位をこの文書内だけで保持する。戻り値で監視を解除し、描画の破棄は呼び出し側に委ねる。
 */
export function bindQRInteraction(
    link: HTMLAnchorElement,
    particles: QRParticles,
    setLinked: (linked: boolean) => void,
) {
  const listeners = new AbortController()
  const { signal } = listeners
  const passive = { signal, passive: true }
  const desktop = window.matchMedia('(hover: hover) and (pointer: fine)')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let press: Press | undefined
  let touchClick = false
  let hovered = false
  let departure: ReturnType<QRParticles['snapshot']>

  /**
   * 押下、キーボードなどによるフォーカス表示、ホバーのうち一つでも有効なら拡散を続ける。
   * ページ非表示時や動きを減らす設定では、次のフレームを待たず静止させる。
   */
  function syncMotion() {
    const focused = desktop.matches && !touchClick && link.matches(':focus-visible')
    if (reducedMotion.matches || document.hidden) {
      particles.settle()
    }
    else if (press || focused || (desktop.matches && hovered)) {
      particles.disperse()
    }
    else {
      particles.returnToGrid()
    }
  }

  function finishPress() {
    if (press) {
      press = undefined
      syncMotion()
    }
  }

  function reset() {
    press = undefined
    hovered = false
    particles.settle()
  }

  /**
   * 初期化・入力環境の変化・履歴復元のたびに、図柄自体をリンクとして使えるか判定する。
   * 履歴復元直後の :hover は移動先ページでの位置を指すことがあるので、次の入力まで拡散を待つ。
   */
  function syncLinkCapability(restored = false) {
    reset()
    const offsets = departure
    departure = undefined
    setLinked(desktop.matches)
    if (!desktop.matches) {
      return
    }
    if (restored) {
      if (offsets && !document.hidden && !reducedMotion.matches) {
        particles.restore(offsets)
      }
      return
    }
    hovered = !touchClick && link.matches(':hover')
    syncMotion()
  }

  function enter(event: PointerEvent) {
    if (event.pointerType === 'touch' || press || hovered) {
      return
    }
    hovered = true
    touchClick = false
    syncMotion()
  }

  syncLinkCapability()
  desktop.addEventListener('change', () => syncLinkCapability(), { signal })
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      press = undefined
    }
    syncMotion()
  }, { signal })

  link.addEventListener('focus', syncMotion, { signal })
  link.addEventListener('blur', syncMotion, { signal })
  link.addEventListener('pointerenter', enter, { signal })
  link.addEventListener('pointermove', enter, passive)
  link.addEventListener('pointerleave', () => {
    hovered = false
    syncMotion()
  }, { signal })

  link.addEventListener('pointerdown', event => {
    if (!event.isPrimary) {
      return
    }
    if (event.pointerType !== 'touch') {
      enter(event)
      return
    }
    hovered = false
    touchClick = true
    press = reducedMotion.matches ? undefined : { id: event.pointerId, x: event.clientX, y: event.clientY }
    syncMotion()
  }, passive)

  // ブラウザーのスクロールとピンチズームを妨げず、図柄の外に置いた二本目の指も検出する。
  window.addEventListener('pointerdown', event => {
    if (press && event.pointerId !== press.id) {
      finishPress()
    }
  }, { ...passive, capture: true })

  window.addEventListener('pointermove', event => {
    if (press && event.pointerId === press.id
        && Math.hypot(event.clientX - press.x, event.clientY - press.y) > movementTolerance) {
      finishPress()
    }
  }, passive)

  // スクロール・複数指・許容距離超過などで解除された押下は、演出を終えても完了通知を送らない。
  for (const type of ['pointerup', 'pointercancel'] as const) {
    window.addEventListener(type, event => {
      if (!press || event.pointerId !== press.id) {
        return
      }
      const completed = type === 'pointerup'
          && Math.hypot(event.clientX - press.x, event.clientY - press.y) <= movementTolerance
      finishPress()
      if (completed) {
        link.dispatchEvent(new Event('notonza:qr-press'))
      }
    }, passive)
  }

  link.addEventListener('lostpointercapture', event => {
    if (press && event.pointerId === press.id) {
      finishPress()
    }
  }, { signal })
  window.addEventListener('scroll', finishPress, { ...passive, capture: true })
  window.addEventListener('blur', reset, { signal })
  window.addEventListener('pagehide', reset, { signal })
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      syncLinkCapability(true)
    }
  }, { signal })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      reset()
    }
  }, { signal })

  // ハイブリッド端末でタッチ直後に来る click を抑止し、キーボードやマウスに戻れば通常のリンク操作を許す。
  document.addEventListener('keydown', () => {
    touchClick = false
  }, { signal })
  link.addEventListener('contextmenu', event => {
    if (touchClick || event.pointerType === 'touch') {
      event.preventDefault()
    }
  }, { signal })

  link.addEventListener('click', event => {
    if (touchClick || event.pointerType === 'touch' || !desktop.matches) {
      event.preventDefault()
      return
    }
    // blur や pagehide で静止させる前に、同じタブでの遷移にだけ変位を残す。
    if (!event.defaultPrevented && event.button === 0
        && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      departure = particles.snapshot()
    }
  }, { signal })

  return () => listeners.abort()
}

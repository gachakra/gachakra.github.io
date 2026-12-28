'use client'

import { activateContactMail } from './activateContactMail'
import { useMobileContact } from './useMobileContact'

/**
 * モバイルの封筒と同じ宛先を開く紙飛行機。
 * 浮遊する図柄の位置で表示判定や操作範囲が変わらないよう、リンクと SVG を分ける。
 */
export function MobilePlane() {
  const { linkRef, active } = useMobileContact('plane')

  return (
      <a className={`contact-mail-mobile contact-mail-mobile--plane${active ? ' is-in-view' : ''}`}
         ref={linkRef}
         role="link"
         tabIndex={0}
         aria-label="Email / メール"
         onClick={activateContactMail}
         onKeyDown={activateContactMail}
      >
        <svg focusable="false"
             xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
        >
          {/* The separated wing paths leave a transparent crease through the nose. */}
          <path className="contact-mail-plane-left" d="M.85 9.75 L22.15 3.97 L8.2 14.5 L.85 10.5 Q.15 10.12 .85 9.75Z"/>
          <path className="contact-mail-plane-fold"
                d="M22.95 4.8 L9.1 15.25 L9.65 20.9 Q9.73 21.4 10.08 21.03 L11.35 17.42 L12.1 14.85Z"
          />
          <path className="contact-mail-plane-right"
                d="M23.1 4.67 L12.1 14.85 L11.35 17.42 L18.9 21.15 Q19.5 21.4 19.65 20.85Z"
          />
        </svg>
      </a>
  )
}

'use client'

import { activateContactMail } from './activateContactMail'
import { useMobileContact } from './useMobileContact'

/**
 * 開いた封筒と閉じた封筒を同じメールリンクに重ねる。
 * 外側のリンクとヘッダーの距離で開閉を決め、宛先は操作時に組み立てる。
 */
export function MobileEnvelope() {
  const { linkRef, active } = useMobileContact('envelope')

  return (
      <a className={`contact-mail-mobile contact-mail-mobile--envelope${active ? ' is-envelope-open' : ''}`}
         ref={linkRef}
         role="link"
         tabIndex={0}
         aria-label="Email / メール"
         onClick={activateContactMail}
         onKeyDown={activateContactMail}
      >
        <svg className="contact-mail-mobile-envelope-closed"
             aria-hidden="true"
             focusable="false"
             xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 16 16"
             fill="currentColor"
        >
          <path d="M.05 3.555A2 2 0 0 1 2 2h12a2 2 0 0 1 1.95 1.555L8 8.414zM0 4.697v7.104l5.803-3.558zM10.197 8.244 16 11.801V4.697z"/>
          <path className="contact-mail-envelope-bottom"
                d="M6.761 8.83l-6.57 4.027A2 2 0 0 0 2 14h12a2 2 0 0 0 1.808-1.144l-6.57-4.027L8 9.586z"
          />
        </svg>

        {/* Open flap and blank letter share the closed envelope's theme colors. */}
        <svg className="contact-mail-mobile-envelope-open"
             aria-hidden="true"
             focusable="false"
             xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 16 16"
        >
          <path fill="currentColor" d="M.35 6.1 7.05 1.05a1.58 1.58 0 0 1 1.9 0l6.7 5.05L8 11.4z"/>
          <path fill="#fffffc"
                stroke="currentColor"
                strokeWidth=".85"
                strokeLinejoin="round"
                d="M2.2 4.15h11.6v6.8h-11.6z"
          />
          <path fill="currentColor" d="M0 6.65 5.8 10.3 0 13.9zm16 0-5.8 3.65L16 13.9z"/>
          <path className="contact-mail-envelope-bottom"
                d="m6.65 10.85-6.3 4A1.8 1.8 0 0 0 2 16h12a1.8 1.8 0 0 0 1.65-1.15l-6.3-4L8 11.7z"
          />
        </svg>
      </a>
  )
}

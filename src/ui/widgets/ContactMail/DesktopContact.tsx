'use client'

import { useEffect, useRef } from 'react'
import { activateContactMail } from './activateContactMail'
import { bindDesktopContact } from './bindDesktopContact'

/**
 * 封筒・紙飛行機・アドレスを一つのリンクに収め、図柄から文字へ移っても操作を継続できるようにする。
 * 初期状態では宛先を置かず、リンクの配置と mailto の設定は {@link bindDesktopContact} に委ねる。
 */
export function DesktopContact() {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const addressRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const link = linkRef.current
    const address = addressRef.current
    if (link && address) {
      return bindDesktopContact(link, address)
    }
  }, [])

  return (
      <a className="contact-mail"
         ref={linkRef}
         role="link"
         tabIndex={0}
         aria-label="Email / メール"
         aria-describedby="contact-mail-address"
         onClick={activateContactMail}
         onKeyDown={activateContactMail}
      >
        <span className="contact-mail-address"
              ref={addressRef}
              id="contact-mail-address"
              lang="en"
        />

        {/* Envelope Fill and custom Send Fill study, adapted from Bootstrap Icons (MIT).
             Copyright (c) 2019-2024 The Bootstrap Authors.
             Full license: docs/bootstrap-icons-license.txt */}
        <span className="contact-mail-mark contact-mail-mark--envelope" aria-hidden="true">
          <svg focusable="false"
               xmlns="http://www.w3.org/2000/svg"
               viewBox="0 0 16 16"
               fill="currentColor"
          >
            <path d="M.05 3.555A2 2 0 0 1 2 2h12a2 2 0 0 1 1.95 1.555L8 8.414zM0 4.697v7.104l5.803-3.558zM10.197 8.244 16 11.801V4.697z"/>
            <path className="contact-mail-envelope-bottom"
                  d="M6.761 8.83l-6.57 4.027A2 2 0 0 0 2 14h12a2 2 0 0 0 1.808-1.144l-6.57-4.027L8 9.586z"
            />
          </svg>
        </span>

        <span className="contact-mail-mark contact-mail-mark--plane" aria-hidden="true">
          <svg focusable="false"
               xmlns="http://www.w3.org/2000/svg"
               viewBox="0 0 24 24"
          >
            {/* The separated wing paths leave a transparent crease through the nose. */}
            <path className="contact-mail-plane-left"
                  d="M.85 9.75 L22.15 3.97 L8.2 14.5 L.85 10.5 Q.15 10.12 .85 9.75Z"
            />
            <path className="contact-mail-plane-fold"
                  d="M22.95 4.8 L9.1 15.25 L9.65 20.9 Q9.73 21.4 10.08 21.03 L11.35 17.42 L12.1 14.85Z"
            />
            <path className="contact-mail-plane-right"
                  d="M23.1 4.67 L12.1 14.85 L11.35 17.42 L18.9 21.15 Q19.5 21.4 19.65 20.85Z"
            />
          </svg>
        </span>
      </a>
  )
}

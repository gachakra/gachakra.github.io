'use client'

import { useEffect } from 'react'

type Page = 'home' | 'qr' | 'privacy'

// Migration bridge only: the legacy listeners own the document lifetime.
// All internal navigation uses ordinary anchors/full document loads until
// each interaction is replaced with lifecycle-owned React code.
let started = false

/**
 * 指定したスクリプトを文書に追加し、次の読み込みに進める時点を呼び出し元に伝える。
 * 読み込みに失敗した場合は、対象の URL を含むエラーで Promise を拒否する。
 */
function loadScript(src: string): Promise<void> {

  return new Promise((resolve, reject) => {

    const script = document.createElement('script')
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Unable to load ' + src))

    document.body.appendChild(script)
  })
}

/**
 * ページの DOM が揃ってから、そのページに必要な既存スクリプトを指定順に一度だけ読み込む。
 * 一つの読み込みが失敗しても、後続の機能は初期化を試みる。
 *
 * リスナーは文書が破棄されるまで残るため、Effect の再実行では登録し直さない。
 * ページを移るときは文書ごと読み替えることを前提とする。
 */
export function LegacyInteractions({ page }: { page: Page }) {

  useEffect(() => {
    if (started) {
      return
    }

    started = true

    const scripts = [
      ...(page === 'home' ? ['/js/enlarge-image.js?v=2'] : []),
      '/js/language.js?v=3',
      ...(page === 'home' ? ['/js/profile-alignment.js'] : []),
      '/js/contact-mail.js?v=3',
    ]

    void (async () => {
      for (const script of scripts) {
        try {
          await loadScript(script)
        }
        catch (error) {
          console.error(error)
        }
      }
    })()
  }, [page])

  return null
}

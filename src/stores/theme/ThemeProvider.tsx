'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { defaultTheme, normalizeTheme, themeStorageKey, type Theme } from './Theme'

/**
 * 現在の配色と利用者が配色を選ぶための操作。
 * ready になるまでは theme が静的 HTML 用の初期値なので、選択中の色を示す UI は表示を待つ。
 */
type ThemeState = {
  theme: Theme
  ready: boolean
  selectTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

/**
 * 初回描画前に html に適用された配色をマウント後に引き継ぎ、子孫の UI と同期する。
 * 履歴から文書が復元されたときだけ保存値を読み直し、アンマウント時に監視を解除する。
 */
export function ThemeProvider({ children }: { children: ReactNode }) {

  const [theme, setTheme] = useState<Theme>(defaultTheme)
  const [ready, setReady] = useState(false)

  /**
   * 文書の配色と React の選択状態を一緒に更新する。履歴復元でも使うため保存は行わない。
   */
  function applyTheme(next: Theme) {
    document.documentElement.dataset.theme = next
    setTheme(next)
  }

  useEffect(() => {
    setTheme(normalizeTheme(document.documentElement.dataset.theme) ?? defaultTheme)
    setReady(true)

    // BFCache から戻ると初期化スクリプトは再実行されない。別ページでの選択を表示にだけ反映する。
    function restoreTheme(event: PageTransitionEvent) {
      if (!event.persisted) {
        return
      }

      let saved: Theme | undefined
      try {
        saved = normalizeTheme(localStorage.getItem(themeStorageKey))
      }
      catch {
        return
      }
      if (saved) {
        applyTheme(saved)
      }
    }

    window.addEventListener('pageshow', restoreTheme)
    return () => window.removeEventListener('pageshow', restoreTheme)
  }, [])

  /**
   * 利用者の選択を先に画面へ反映し、次のページでも使えるよう保存を試みる。
   * 保存が拒否されても、この文書で選んだ配色は維持する。
   */
  function selectTheme(next: Theme) {
    applyTheme(next)

    try {
      localStorage.setItem(themeStorageKey, next)
    }
    catch {
      // The selection still applies to this document.
    }
  }

  return (
      <ThemeContext value={{ theme, ready, selectTheme }}>
        {children}
      </ThemeContext>
  )
}

/**
 * 最も近い ThemeProvider から配色と選択操作を取得する。
 * @throws ThemeProvider の外から呼び出した場合。
 */
export function useTheme() {
  const state = useContext(ThemeContext)
  if (!state) {
    throw new Error('ThemeProvider is required')
  }

  return state
}

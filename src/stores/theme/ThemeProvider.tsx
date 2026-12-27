'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { defaultTheme, normalizeTheme, themeStorageKey, type Theme } from './Theme'

type ThemeState = {
  theme: Theme
  ready: boolean
  selectTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {

  const [theme, setTheme] = useState<Theme>(defaultTheme)
  const [ready, setReady] = useState(false)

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

export function useTheme() {
  const state = useContext(ThemeContext)
  if (!state) {
    throw new Error('ThemeProvider is required')
  }

  return state
}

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

    useEffect(() => {
        setTheme(normalizeTheme(document.documentElement.dataset.theme))
        setReady(true)
    }, [])

    function selectTheme(next: Theme) {
        document.documentElement.dataset.theme = next
        setTheme(next)
        try {
            localStorage.setItem(themeStorageKey, next)
        } catch {
            // The selection still applies to this document.
        }
    }

    return <ThemeContext.Provider value={{ theme, ready, selectTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
    const state = useContext(ThemeContext)
    if (!state) throw new Error('ThemeProvider is required')
    return state
}

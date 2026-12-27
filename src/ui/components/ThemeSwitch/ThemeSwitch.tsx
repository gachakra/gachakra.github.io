'use client'

import { trackThemeChange } from '@/contexts/Analytics/tracking'
import { themes, type Theme } from '@/stores/theme/Theme'
import { useTheme } from '@/stores/theme/ThemeProvider'

const labels: Record<Theme, string> = {
  gofun: '胡粉色 / Gofun',
  sakura: '桜色 / Sakura',
  'seiji-a': '青磁色 A / Seiji A',
  aitetsu: '藍鉄 / Aitetsu',
  sumi: '墨 / Sumi',
}

export function ThemeSwitch() {
  const { theme, ready, selectTheme } = useTheme()

  return (
      <div className="theme-switch"
           role="group"
           aria-label="Color theme / カラーテーマ"
           hidden={!ready}
      >
        {themes.map(value => (
            <button
                key={value}
                type="button"
                data-select-theme={value}
                aria-label={labels[value]}
                title={labels[value]}
                aria-pressed={value === theme}
                onClick={() => {
                  selectTheme(value)
                  trackThemeChange({ from: theme, to: value })
                }}
            >
              <span className="theme-swatch" aria-hidden="true"/>
            </button>
        ))}
      </div>
  )
}

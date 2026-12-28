'use client'

import { trackThemeChange } from '@/contexts/Analytics/tracking'
import { themes, type Theme } from '@/stores/theme/Theme'
import { useTheme } from '@/stores/theme/ThemeProvider'

/**
 * 色見本だけでも各ボタンを識別できるよう、読み上げとツールチップに同じ日英の色名を使う。
 */
const labels: Record<Theme, string> = {
  gofun: '胡粉色 / Gofun',
  sakura: '桜色 / Sakura',
  'seiji-a': '青磁色 A / Seiji A',
  aitetsu: '藍鉄 / Aitetsu',
  sumi: '墨 / Sumi',
}

/**
 * 初期配色の同期を待って色見本を表示し、現在の選択を aria-pressed で示す。
 * 選択前後の ID を計測側に渡し、同じ色を再選択した場合の判定はそちらに任せる。
 */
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

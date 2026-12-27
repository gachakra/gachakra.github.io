export const themes = ['gofun', 'sakura', 'seiji-a', 'aitetsu', 'sumi'] as const
export type Theme = typeof themes[number]
export const defaultTheme: Theme = 'gofun'
export const themeStorageKey = 'notonza.theme'

// 履歴復元時は、有効な保存値がなければ復元された画面の配色を保つ。
export function normalizeTheme(value: string | null | undefined): Theme | undefined {
  if (value === 'sakura-a' || value === 'sakura-b') {
    return 'sakura'
  }

  return themes.find(theme => theme === value)
}

// Execute before first paint. Keep browser storage unavailable at build time.
export const themeBootstrap = `(() => {
    const themes = ${JSON.stringify(themes)};
    const phone = window.matchMedia('(max-width: 480px) and (pointer: coarse)').matches;
    let theme = phone ? 'sakura' : ${JSON.stringify(defaultTheme)};
    try {
        const saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
        if (saved === 'sakura-a' || saved === 'sakura-b') theme = 'sakura';
        else if (themes.includes(saved)) theme = saved;
    } catch {}
    document.documentElement.dataset.theme = theme;
})();`

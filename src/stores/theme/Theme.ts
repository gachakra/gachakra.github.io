/**
 * 配色ボタンの表示順に並べたテーマ ID。
 * 保存値と html の data-theme にも同じ ID を使うため、改名時は旧 ID の復元も考慮する。
 */
export const themes = ['gofun', 'sakura', 'seiji-a', 'aitetsu', 'sumi'] as const

/**
 * 選択可能な配色の ID。保存値に残っている旧 ID は normalizeTheme を通してから扱う。
 */
export type Theme = typeof themes[number]

/**
 * 静的 HTML に合わせた React の初期値。端末や保存値に応じた初回の配色は themeBootstrap が決める。
 */
export const defaultTheme: Theme = 'gofun'

/**
 * 初回描画、利用者の選択、履歴復元で共有する localStorage のキー。
 */
export const themeStorageKey = 'notonza.theme'

/**
 * 旧版の桜色二種を現在の桜色に読み替え、有効なテーマ ID を返す。
 * 値がない場合や未知の ID には undefined を返し、既定色を使うかどうかは呼び出し側に委ねる。
 * 履歴復元時は有効な保存値がなければ、復元された画面の配色を保つ。
 *
 * @example
 * normalizeTheme('sakura-a') // 'sakura'
 * normalizeTheme('unknown') // undefined
 */
export function normalizeTheme(value: string | null | undefined): Theme | undefined {
  if (value === 'sakura-a' || value === 'sakura-b') {
    return 'sakura'
  }

  return themes.find(theme => theme === value)
}

/**
 * 初回描画前に html の配色を決めるため、RootLayout の head に埋め込むスクリプト。
 * 有効な保存値がなければ、幅 480px 以下で主ポインターの精度が粗い端末には桜色を使う。
 * このスクリプトは単独で動くため、旧 ID の読み替えは normalizeTheme と揃える。
 * ブラウザーのストレージを読む処理はスクリプト内に閉じ、ビルド時には実行しない。
 */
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

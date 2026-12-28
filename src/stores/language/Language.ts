/**
 * 本文の lang 属性、端末の保存値、計測に使う言語コード。JP はボタン上の表記に限る。
 */
export const languages = ['ja', 'en'] as const

/**
 * 静的出力に含める言語のいずれか。初回は保存値がなければ英語を使う。
 */
export type Language = typeof languages[number]

const storageKey = 'notonza.language'

/**
 * 保存を利用できない場合も、未選択や未対応の値と同様に扱う。
 * 初回の既定値をここで補うと、履歴復元時にブラウザが保持した選択を上書きしてしまう。
 */
export function readLanguage(): Language | undefined {
  try {
    const saved = localStorage.getItem(storageKey)
    return languages.find(language => language === saved)
  }
  catch {
    return undefined
  }
}

/**
 * 明示的な選択だけを次のページに引き継ぐ。書き込みが拒否されても表示はそのまま保つ。
 */
export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(storageKey, language)
  }
  catch {
    // 表示の切り替えはストレージの利用可否に依存させない。
  }
}

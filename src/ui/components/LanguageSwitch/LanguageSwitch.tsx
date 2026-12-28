'use client'

import { useEffect, useState } from 'react'
import { trackLanguageChange } from '@/contexts/Analytics/tracking'
import { languages, readLanguage, saveLanguage, type Language } from '@/stores/language/Language'
import { showSelectedLanguage } from './showSelectedLanguage'

const labels: Record<Language, string> = { ja: 'JP', en: 'EN' }

/**
 * JP / EN の選択状態と、静的に出力した本文の言語を同期する。
 * 保存値を読むまでは静的 HTML と同じ英語を示し、操作ボタンを隠しておく。
 */
export function LanguageSwitch() {
  const [language, setLanguage] = useState<Language | null>(null)

  /**
   * 初回・履歴復元・手動選択で共有する表示処理。保存と計測は利用者の操作に限る。
   */
  function display(next: Language) {
    document.documentElement.lang = next
    showSelectedLanguage(document)
    setLanguage(next)
  }

  useEffect(() => {
    display(readLanguage() ?? 'en')

    function restore(event: PageTransitionEvent) {
      if (event.persisted) {
        const saved = readLanguage()
        if (saved) {
          display(saved)
        }
      }
    }

    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])

  /**
   * 同じ言語の再選択でも明示した設定を保存する。計測は実際に言語が変わった場合だけ行う。
   */
  function select(next: Language) {
    if (!language) {
      return
    }
    display(next)
    trackLanguageChange({ from: language, to: next })
    saveLanguage(next)
  }

  return (
      <div className="language-switch"
           role="group"
           aria-label="Language / 言語"
           hidden={language === null}
      >
        {languages.map(value => (
            <button
                key={value}
                type="button"
                data-select-language={value}
                lang={value}
                aria-pressed={(language ?? 'en') === value}
                onClick={() => select(value)}
            >
              {labels[value]}
            </button>
        ))}
      </div>
  )
}

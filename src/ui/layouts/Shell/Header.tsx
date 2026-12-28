import { ThemeSwitch } from '@/ui/components/ThemeSwitch/ThemeSwitch'
import { HeaderSignature } from './HeaderSignature'

/**
 * サイト名と署名、表示設定、SNS への導線を全ページの先頭に置く。
 * 言語ボタンの初期化は language.js が、配色ボタンの表示と選択は ThemeSwitch が担う。
 */
export function Header() {
  return (
      <header className="site-header">

        <HeaderSignature/>
        <h1>
          <a className="site-title-link" href="/">
            <span className="site-title-name">
              <span className="site-title-reading"
                    lang="ja"
                    aria-hidden="true"
              >
                <span>の</span>
                <span>と</span>
                <span>ん</span>
                <span>ざ</span>
              </span>
              Notonza
            </span>
            {' '}
            <span>商會</span>
          </a>
        </h1>

        <div className="site-preferences">
          <div className="language-switch"
               role="group"
               aria-label="Language / 言語"
               hidden
          >
            <button
                type="button"
                data-select-language="ja"
                lang="ja"
                aria-pressed="false"
            >
              JP
            </button>
            <button
                type="button"
                data-select-language="en"
                lang="en"
                aria-pressed="true"
            >
              EN
            </button>
          </div>
          <ThemeSwitch/>
        </div>

        <nav className="social-rail" aria-labelledby="social-rail-title">
          <span className="social-rail-title"
                id="social-rail-title"
                lang="en"
          >
            ELSEWHERE
          </span>
          <a href="https://github.com/gachakra/"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="GitHub"
          >
            <span className="social-rail-icon social-rail-icon--github" aria-hidden="true"/>
          </a>
          <a href="https://instagram.com/gachakra.kangin/"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="Instagram"
          >
            <span className="social-rail-icon social-rail-icon--instagram" aria-hidden="true"/>
          </a>
          <a href="https://facebook.com/gachakra.kangin/"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="Facebook"
          >
            <span className="social-rail-icon social-rail-icon--facebook" aria-hidden="true"/>
          </a>
          <a href="https://x.com/notonza_dev"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="X"
          >
            <span className="social-rail-icon social-rail-icon--x" aria-hidden="true"/>
          </a>
        </nav>

      </header>
  )
}

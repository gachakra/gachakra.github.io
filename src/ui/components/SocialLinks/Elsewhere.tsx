import { MobileEnvelope } from '@/ui/widgets/ContactMail/MobileEnvelope'

/**
 * SNS リンクとモバイル用の封筒をまとめ、見出しの ELSEWHERE をナビゲーションの名前に使う。
 * 見出しは固定 ID で参照するため、一つの文書に一組だけ配置する。
 */
export function Elsewhere() {
  return (
      <nav className="card-social" aria-labelledby="card-social-title">
        <div className="icon-list">
          <a className="card-social-link card-social-link--github"
             aria-label="GitHub"
             href="https://github.com/gachakra/"
             target="_blank"
             rel="noopener noreferrer"
          >
            <img src="/image/brands/github-mark.png"
                 loading="lazy"
                 decoding="async"
                 alt="GitHub"
                 className="monochrome-icon"
            />
          </a>
          <a className="card-social-link card-social-link--instagram"
             aria-label="Instagram"
             href="https://instagram.com/gachakra.kangin/"
             target="_blank"
             rel="noopener noreferrer"
          >
            <img src="/image/brands/Instagram_Glyph_Gradient-160.png"
                 loading="lazy"
                 decoding="async"
                 alt="Instagram"
            />
          </a>
          <a className="card-social-link card-social-link--facebook"
             aria-label="Facebook"
             href="https://facebook.com/gachakra.kangin/"
             target="_blank"
             rel="noopener noreferrer"
          >
            <img src="/image/brands/Facebook_Logo_Secondary.png"
                 loading="lazy"
                 decoding="async"
                 alt="Facebook"
            />
          </a>
          <a className="card-social-link card-social-link--x"
             aria-label="X"
             href="https://x.com/notonza_dev"
             target="_blank"
             rel="noopener noreferrer"
          >
            <img src="/image/brands/x-logo.svg"
                 loading="lazy"
                 decoding="async"
                 alt="X"
                 className="monochrome-icon"
            />
          </a>
        </div>
        <span id="card-social-title"
              className="card-social-title"
              lang="en"
        >
          ELSEWHERE
        </span>
        <MobileEnvelope/>
      </nav>
  )
}

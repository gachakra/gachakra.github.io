import { MobileEnvelope } from '@/ui/widgets/ContactMail/MobileEnvelope'

export function Elsewhere() {
  return (
      <nav className="card-social" aria-labelledby="card-social-title">
        <div className="icon-list">
          <a
              className="card-social-link card-social-link--github"
              aria-label="GitHub"
              href="https://github.com/gachakra/"
              target="_blank"
              rel="noopener noreferrer"
          >
            <img
                src="/image/github-mark.png"
                loading="lazy"
                decoding="async"
                alt="GitHub"
                className="monochrome-icon"
            />
          </a>
          <a
              className="card-social-link card-social-link--instagram"
              aria-label="Instagram"
              href="https://instagram.com/gachakra.kangin/"
              target="_blank"
              rel="noopener noreferrer"
          >
            <img
                src="/image/Instagram_Glyph_Gradient-160.png"
                loading="lazy"
                decoding="async"
                alt="Instagram"
            />
          </a>
          <a
              className="card-social-link card-social-link--facebook"
              aria-label="Facebook"
              href="https://facebook.com/gachakra.kangin/"
              target="_blank"
              rel="noopener noreferrer"
          >
            <img
                src="/image/Facebook_Logo_Secondary.png"
                loading="lazy"
                decoding="async"
                alt="Facebook"
            />
          </a>
          <a
              className="card-social-link card-social-link--x"
              aria-label="X"
              href="https://x.com/notonza_dev"
              target="_blank"
              rel="noopener noreferrer"
          >
            <img
                src="/image/x-logo.svg"
                loading="lazy"
                decoding="async"
                alt="X"
                className="monochrome-icon"
            />
          </a>
        </div>
        <span
            id="card-social-title"
            className="card-social-title"
            lang="en"
        >
          ELSEWHERE
        </span>
        <MobileEnvelope/>
      </nav>
  )
}

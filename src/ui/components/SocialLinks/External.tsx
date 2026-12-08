import { MobilePlane } from '@/ui/widgets/ContactMail/MobilePlane'

export function External() {
  return (
      <section className="sns-icons" aria-label="External social profiles">
        <MobilePlane/>
        <span
            className="footer-social-title"
            lang="en"
            aria-hidden="true"
        >
          EXTERNAL
        </span>
        <div className="icon-list">
          <a
              className="footer-social-link footer-social-link--github"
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
              className="footer-social-link footer-social-link--instagram"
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
              className="footer-social-link footer-social-link--facebook"
              aria-label="Facebook"
              href="https://facebook.com/gachakra.kangin/"
              target="_blank"
              rel="noopener noreferrer"
          >
            <img
                src="/image/Facebook_Logo_Primary-160.png"
                loading="lazy"
                decoding="async"
                alt="Facebook"
            />
          </a>
          <a
              className="footer-social-link footer-social-link--x"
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
      </section>
  )
}

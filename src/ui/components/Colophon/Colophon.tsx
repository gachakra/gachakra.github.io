import { pageLinks } from '@/contexts/Notonza/pageLinks'

/**
 * サイトの来歴と関連リンクをホームの奥付にまとめる。
 * 紹介文を日英で切り替え、ソースコードと QR ページへのリンクは両言語で共用する。
 */
export function Colophon() {
  return (
      <section className="inner-container about-website">
        <h2>About This Website</h2>
        <p lang="ja"
           data-language="ja"
           hidden
        >
          もともと電子名刺として作ったサイトです。現在は Next.js / React で構成し、GitHub Pages で公開しています。
        </p>
        <p lang="en"
           data-language="en">Originally created as a digital business card, this little website is now built with Next.js / React and hosted on GitHub Pages.</p>
        <p className="about-website-links">
          <a href="https://github.com/gachakra/gachakra.github.io"
             target="_blank"
             rel="noopener noreferrer"
          >
            <span>Source</span>
            {' '}
            <span>code</span>
          </a>
          <a href={pageLinks.qr}>
            <span>QR</span>
            {' '}
            <span>code</span>
          </a>
        </p>
      </section>
  )
}

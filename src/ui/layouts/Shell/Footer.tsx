import { pageLinks } from '@/contexts/Notonza/pageLinks'

/**
 * 全ページの末尾にプライバシーポリシーへのリンクと権利表記を置く。
 * ホームでは権利表記の位置がフッターへの到達を測る目印にもなる。
 */
export function Footer() {
  return (
      <footer className="site-footer">
        <p className="footer-policy-link">
          <a href={pageLinks.privacy} lang="en">Privacy Policy</a>
        </p>
        <p className="copyright">
          <span className="copyright-year">&copy; 2023–2026</span>
          {' '}
          <span className="copyright-name">のとんざ商會.</span>
          {' '}
          <span className="copyright-rights">All rights reserved.</span>
        </p>
      </footer>
  )
}

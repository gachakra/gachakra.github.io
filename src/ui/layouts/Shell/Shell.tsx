import type { ReactNode } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { DesktopContact } from '@/ui/widgets/ContactMail/DesktopContact'
import { External } from '@/ui/components/SocialLinks/External'

/**
 * ページ固有の本文を、全ページ共通のヘッダー、連絡先、SNS リンク、フッターで囲む。
 * 本文の区切り方や main の配置は children を組み立てるページ側で決める。
 */
export function Shell({ children }: { children: ReactNode }) {
  return (
      <div className="container">
        <Header/>
        <DesktopContact/>

        {children}

        <External/>
        <Footer/>
      </div>
  )
}

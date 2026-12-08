import type { ReactNode } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { DesktopContact } from '@/ui/widgets/ContactMail/DesktopContact'
import { External } from '@/ui/components/SocialLinks/External'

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

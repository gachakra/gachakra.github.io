import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/stores/theme/ThemeProvider'
import { themeBootstrap } from '@/stores/theme/Theme'
import { Analytics } from '@/contexts/Analytics/Analytics'
import { site } from '@/contexts/Notonza/site'

export const metadata: Metadata = {
    title: { default: site.name, template: '%s | ' + site.name },
}

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" data-theme="gofun" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeBootstrap }}/>
                <link rel="preconnect" href="https://fonts.googleapis.com"/>
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
                <link href="/css/theme.css" rel="stylesheet"/>
                <link href="/css/base.css" rel="stylesheet"/>
                <link href="/css/business-card.css" rel="stylesheet"/>
                <link href="/css/home-layout.css" rel="stylesheet"/>
                <link href="/css/mm-columns.css" rel="stylesheet"/>
                <link href="/css/enlarge-image.css" rel="stylesheet"/>
                <link href="/css/software-projects.css" rel="stylesheet"/>
                <link href="/css/language.css" rel="stylesheet"/>
                <link href="/css/sns-icon.css" rel="stylesheet"/>
                <link href="/css/contact-mail.css" rel="stylesheet"/>
                <link href="/css/qr.css" rel="stylesheet"/>
                <link href="/css/privacy.css" rel="stylesheet"/>
                <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;700&display=swap&text=%E3%81%AE%E3%81%A8%E3%82%93%E3%81%96%E5%95%86%E6%9C%83%C2%A9%20203%E2%80%936.Alrightsevd"/>
                <link rel="stylesheet" href="https://use.typekit.net/jic7qdw.css"/>
            </head>
            <body>
                <ThemeProvider>{children}</ThemeProvider>
                <Analytics/>
            </body>
        </html>
    )
}

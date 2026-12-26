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
      <html lang="en"
            data-theme="gofun"
            suppressHydrationWarning
      >
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeBootstrap }}/>
          <link rel="preconnect" href="https://fonts.googleapis.com"/>
          <link rel="preconnect"
                href="https://fonts.gstatic.com"
                crossOrigin="anonymous"
          />
          <link href="/css/theme.css?v=6" rel="stylesheet"/>
          <link href="/css/base.css?v=10" rel="stylesheet"/>
          <link href="/css/business-card.css?v=9" rel="stylesheet"/>
          <link href="/css/home-layout.css?v=35" rel="stylesheet"/>
          <link href="/css/mm-columns.css?v=2" rel="stylesheet"/>
          <link href="/css/enlarge-image.css" rel="stylesheet"/>
          <link href="/css/software-projects.css?v=34" rel="stylesheet"/>
          <link href="/css/language.css" rel="stylesheet"/>
          <link href="/css/sns-icon.css?v=23" rel="stylesheet"/>
          <link href="/css/contact-mail.css?v=19" rel="stylesheet"/>
          <link href="/css/qr.css?v=4" rel="stylesheet"/>
          <link href="/css/privacy.css" rel="stylesheet"/>
          <link rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;700&display=swap&text=%E3%81%AE%E3%81%A8%E3%82%93%E3%81%96%E5%95%86%E6%9C%83%C2%A9%20203%E2%80%936.Alrightsevd"
          />
          <link rel="stylesheet" href="https://use.typekit.net/jic7qdw.css"/>
        </head>
        <body>
          <ThemeProvider>{children}</ThemeProvider>
          <Analytics/>
        </body>
      </html>
  )
}

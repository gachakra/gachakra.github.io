'use client'

import { useEffect } from 'react'
import { site } from '@/contexts/Notonza/site'

let initialized = false

export function Analytics() {
    useEffect(() => {
        if (initialized || window.location.origin !== site.origin) return
        initialized = true

        const measurementId = 'G-CQ7MP0P18W'
        const target = window as Window & { dataLayer?: unknown[] }
        target.dataLayer = target.dataLayer || []

        function gtag(..._args: unknown[]) {
            target.dataLayer!.push(arguments)
        }

        gtag('js', new Date())
        // Advertising consent is separate from analytics consent.
        gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
        })
        gtag('config', measurementId, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
        })

        const tag = document.createElement('script')
        tag.async = true
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId
        document.head.appendChild(tag)
    }, [])

    return null
}

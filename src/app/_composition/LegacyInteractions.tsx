'use client'

import { useEffect } from 'react'

type Page = 'home' | 'qr' | 'privacy'

// Migration bridge only: the legacy listeners own the document lifetime.
// All internal navigation uses ordinary anchors/full document loads until
// each interaction is replaced with lifecycle-owned React code.
let started = false

function loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = src
        script.onload = () => resolve()
        script.onerror = () => reject(new Error('Unable to load ' + src))
        document.body.appendChild(script)
    })
}

export function LegacyInteractions({ page }: { page: Page }) {
    useEffect(() => {
        if (started) return
        started = true

        const scripts = [
            ...(page === 'home' ? ['/js/enlarge-image.js'] : []),
            '/js/language.js',
            ...(page === 'home' ? ['/js/profile-alignment.js', '/js/project-gallery.js'] : []),
            '/js/contact-mail.js',
            ...(page === 'qr' ? ['/js/qr-interaction.js'] : []),
        ]

        void (async () => {
            for (const script of scripts) {
                try {
                    await loadScript(script)
                } catch (error) {
                    console.error(error)
                }
            }
        })()
    }, [page])

    return null
}

'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { pageLinks } from '@/contexts/Notonza/pageLinks'
import { useTheme } from '@/stores/theme/ThemeProvider'
import { bindQRInteraction } from './bindQRInteraction'
import { createQRParticles } from './createQRParticles'

/**
 * 静的 HTML ではホームへのリンクを残し、初期化後は主ポインターに応じてリンクの有無を切り替える。
 * 作品の SVG は children として受け取り、粒子の変位は描画フレームごとに React の外で更新する。
 * 一時的なタップ抑止は操作の監視を始めてから解除し、再マウント前には監視も描画も終了する。
 */
export function QRArtworkLink({ children }: { children: ReactNode }) {

  const linkRef = useRef<HTMLAnchorElement>(null)
  const particlesRef = useRef<ReturnType<typeof createQRParticles> | null>(null)
  const [linked, setLinked] = useState(true)
  const { theme, ready } = useTheme()

  useLayoutEffect(() => {
    const link = linkRef.current
    const modules = link?.querySelector<SVGGElement>('.qr-code-modules')
    if (!link || !modules) {
      return
    }

    const particles = createQRParticles(link, modules)
    particlesRef.current = particles
    const unbind = bindQRInteraction(link, particles, setLinked)
    link.dispatchEvent(new Event('notonza:qr-ready'))

    return () => {
      unbind()
      particles.dispose()
      particlesRef.current = null
    }
  }, [])

  // 初期配色を引き継ぐまでの暫定値で軌道を上書きしない。テーマ変更時も押下や復帰の時計を保つ。
  useLayoutEffect(() => {
    if (ready) {
      particlesRef.current?.setTheme(theme)
    }
  }, [ready, theme])

  return (
      <a ref={linkRef}
         className="qr-code-link"
         href={linked ? pageLinks.home : undefined}
         aria-label={linked ? 'Visit notonza.dev' : undefined}
      >
        {children}
      </a>
  )
}

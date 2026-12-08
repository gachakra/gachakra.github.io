'use client'

import { useEffect } from 'react'
import { useAnimate } from 'motion/react'
import type { AnimationSequence } from 'motion/react'
import { architectureConceptMarkup, nuxtExecutionPreviewMarkup } from '@/content/software-projects/architectureSamples'
import { createNuxtExecutionSequence } from './createNuxtExecutionSequence'

type Kind = 'concept' | 'nuxt'

function createConceptSequence(): AnimationSequence {
  const enter = { opacity: [0, 1], y: [4, 0] }

  return [
    ['.concept-node, .concept-arrow, .concept-semantics', { opacity: [0, 0], y: [4, 4] }, { at: 0, duration: .01 }],
    ['.concept-node:nth-child(1)', enter, { at: .01 }],
    ['.concept-arrow:nth-child(2)', enter, { at: .3 }],
    ['.concept-node:nth-child(3)', enter, { at: .5 }],
    ['.concept-arrow:nth-child(4)', enter, { at: .8 }],
    ['.concept-node:nth-child(5)', enter, { at: 1 }],
    ['.concept-semantics', enter, { at: 1.5 }],
  ]
}

export function ArchitectureSamplePreview({ kind }: { kind: Kind }) {

  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const isConcept = kind === 'concept'

  useEffect(() => {
    const card = scope.current
    const preview = card.querySelector<HTMLElement>('.sample-preview')!
    const code = card.querySelector<HTMLElement>('.sample-code')
    const dialog = document.querySelector<HTMLDialogElement>('.sample-dialog')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hover = window.matchMedia('(any-hover: hover) and (any-pointer: fine)')

    let active: ReturnType<typeof animate> | null = null
    let inView = false
    let pointerInside = hover.matches && card.matches(':hover')
    let keyboardFocused = card.matches(':focus-visible')
    let touchFinished = false
    let geometry = ''

    // 停止・再計測時は Motion が書いた表示用 Style だけを元に戻す。
    function reset() {
      active?.stop()
      active = null

      card.querySelectorAll<HTMLElement>('.concept-node, .concept-arrow, .concept-semantics, .sample-code, .execution-block, .execution-signal')
          .forEach(element => {
            for (const property of ['opacity', 'transform', 'clip-path', 'text-shadow']) {
              element.style.removeProperty(property)
            }
          })
    }

    function syncPlayback() {
      if (reduced.matches) {
        reset()
        return
      }

      if (!inView || document.hidden || dialog?.open || pointerInside || keyboardFocused) {
        active?.pause()
        return
      }

      if (active) {
        if (!touchFinished) {
          active.play()
        }
        return
      }

      if (touchFinished) {
        return
      }

      const sequence = isConcept ? createConceptSequence() : createNuxtExecutionSequence(preview, code!)
      if (!sequence) {
        return
      }

      // Hover が使えない端末では、停止手段のない無限再生を避ける。
      const looping = hover.matches
      active = animate(sequence, {
        defaultTransition: { duration: .4, ease: 'easeOut' },
        repeat: looping ? Infinity : 0,
        repeatDelay: 2,
        onComplete: looping ? undefined : () => {
          touchFinished = true
          reset()
        },
      })
    }

    function pointerEnter(event: PointerEvent) {
      if (event.pointerType !== 'touch' && hover.matches) {
        pointerInside = true
        syncPlayback()
      }
    }

    function pointerLeave(event: PointerEvent) {
      if (event.pointerType !== 'touch') {
        pointerInside = false
        syncPlayback()
      }
    }

    function focus() {
      keyboardFocused = card.matches(':focus-visible')
      syncPlayback()
    }

    function blur() {
      keyboardFocused = false
      syncPlayback()
    }

    function preferenceChanged() {
      reset()
      touchFinished = false
      pointerInside = hover.matches && card.matches(':hover')
      syncPlayback()
    }

    const intersection = new IntersectionObserver(([entry]) => {
      if (!entry) {
        return
      }

      if (!entry.isIntersecting && !hover.matches) {
        reset()
        touchFinished = false
      }
      inView = entry.isIntersecting && entry.intersectionRatio >= .2
      syncPlayback()
    }, { threshold: [0, .2] })

    // Scroll の区切りは実際の Preview 高さ・行高から計算する。
    const resize = code ? new ResizeObserver(() => {
      const next = [preview.clientHeight, code.scrollHeight, getComputedStyle(code).lineHeight].join(':')
      if (next !== geometry) {
        geometry = next
        reset()
        touchFinished = false
        syncPlayback()
      }
    }) : null

    const dialogObserver = dialog ? new MutationObserver(syncPlayback) : null

    intersection.observe(card)
    resize?.observe(preview)
    if (code) {
      resize?.observe(code)
    }
    if (dialog) {
      dialogObserver?.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    }

    card.addEventListener('pointerenter', pointerEnter)
    card.addEventListener('pointerleave', pointerLeave)
    card.addEventListener('focus', focus)
    card.addEventListener('blur', blur)
    reduced.addEventListener('change', preferenceChanged)
    hover.addEventListener('change', preferenceChanged)
    document.addEventListener('visibilitychange', syncPlayback)

    return () => {
      intersection.disconnect()
      resize?.disconnect()
      dialogObserver?.disconnect()
      card.removeEventListener('pointerenter', pointerEnter)
      card.removeEventListener('pointerleave', pointerLeave)
      card.removeEventListener('focus', focus)
      card.removeEventListener('blur', blur)
      reduced.removeEventListener('change', preferenceChanged)
      hover.removeEventListener('change', preferenceChanged)
      document.removeEventListener('visibilitychange', syncPlayback)
      reset()
    }
  }, [scope, animate, isConcept])

  return (
      <button
          ref={scope}
          type="button"
          className={isConcept ? 'sample-card sample-card--wide sample-card--architecture' : 'sample-card'}
          data-sample={isConcept ? 'sample-architecture' : 'sample-nuxt'}
          data-sample-title={isConcept ? 'Architecture Concept' : 'Query / Command Execution'}
          aria-haspopup="dialog"
      >
        <span className="sample-kicker">{isConcept ? 'Concept diagram' : 'TypeScript · Nuxt'}</span>
        <span className="sample-title">{isConcept ? 'Architecture Concept' : 'Query / Command Execution'}</span>
        {isConcept
            ? <span className="sample-preview"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: architectureConceptMarkup }}
              />
            : <span className="sample-preview sample-preview--code" aria-hidden="true">
                <code className="sample-code"
                      dangerouslySetInnerHTML={{ __html: nuxtExecutionPreviewMarkup }}
                />
              </span>
        }
        <span className="sample-open" aria-hidden="true">↗️</span>
      </button>
  )
}

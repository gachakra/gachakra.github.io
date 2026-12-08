'use client'

import { useEffect, useRef, useState } from 'react'
import { useAnimate } from 'motion/react'
import type { AnimationSequence } from 'motion/react'
import { architectureConceptMarkup, nuxtExecutionPreviewMarkup } from '@/content/software-projects/architectureSamples'
import { createNuxtExecutionSequence } from './createNuxtExecutionSequence'

type Kind = 'concept' | 'nuxt'

// Replay UI の再描画で Motion の対象 DOM を差し替えない。
const conceptPreviewHtml = { __html: architectureConceptMarkup }
const nuxtPreviewHtml = { __html: nuxtExecutionPreviewMarkup }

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
  const shellRef = useRef<HTMLDivElement>(null)
  const replayAction = useRef<() => void>(() => {})
  const [replayAvailable, setReplayAvailable] = useState(false)

  useEffect(() => {
    const card = scope.current
    const shell = shellRef.current!
    const preview = card.querySelector<HTMLElement>('.sample-preview')!
    const code = card.querySelector<HTMLElement>('.sample-code')
    const dialog = document.querySelector<HTMLDialogElement>('.sample-dialog')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hover = window.matchMedia('(any-hover: hover) and (any-pointer: fine)')

    let active: ReturnType<typeof animate> | null = null
    let inView = false
    let pointerInside = hover.matches && shell.matches(':hover')
    let keyboardFocused = card.matches(':focus-visible')
    let finished = false
    let manualReplay = false
    let ignoreHoverUntilLeave = false
    let ignoreFocusUntilBlur = false
    let geometry = ''

    // 停止・再計測時は Motion が書いた表示用 Style だけを元に戻す。
    function reset() {
      const previous = active
      active = null
      previous?.stop()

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
        setReplayAvailable(false)
        return
      }

      if (finished) {
        setReplayAvailable(true)
        return
      }

      if (!inView || document.hidden || dialog?.open
          || (pointerInside && !ignoreHoverUntilLeave)
          || (keyboardFocused && !ignoreFocusUntilBlur)) {
        active?.pause()
        return
      }

      if (active) {
        active.play()
        return
      }

      const sequence = isConcept ? createConceptSequence() : createNuxtExecutionSequence(preview, code!)
      if (!sequence) {
        return
      }

      const timeline: ReturnType<typeof animate> = animate(sequence, {
        defaultTransition: { duration: .4, ease: 'easeOut' },
        repeat: manualReplay ? 0 : 1,
        repeatDelay: 2,
        onComplete: () => {
          if (active !== timeline) {
            return
          }

          finished = true
          reset()
          setReplayAvailable(true)
        },
      })
      active = timeline
    }

    replayAction.current = () => {
      if (reduced.matches || !finished) {
        return
      }

      finished = false
      manualReplay = true
      // Replay の操作自体で Hover / Focus 停止しない。離脱後は通常の停止条件へ戻す。
      ignoreHoverUntilLeave = pointerInside
      ignoreFocusUntilBlur = true
      setReplayAvailable(false)
      card.focus({ preventScroll: true })
      syncPlayback()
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
        ignoreHoverUntilLeave = false
        syncPlayback()
      }
    }

    function focus() {
      keyboardFocused = card.matches(':focus-visible')
      syncPlayback()
    }

    function blur() {
      keyboardFocused = false
      ignoreFocusUntilBlur = false
      syncPlayback()
    }

    function preferenceChanged() {
      pointerInside = hover.matches && shell.matches(':hover')
      if (!pointerInside) {
        ignoreHoverUntilLeave = false
      }
      syncPlayback()
    }

    const intersection = new IntersectionObserver(([entry]) => {
      if (!entry) {
        return
      }

      inView = entry.isIntersecting && entry.intersectionRatio >= .2
      syncPlayback()
    }, { threshold: [0, .2] })

    // Scroll の区切りは実際の Preview 高さ・行高から計算する。
    const resize = code ? new ResizeObserver(() => {
      const next = [preview.clientHeight, code.scrollHeight, getComputedStyle(code).lineHeight].join(':')
      if (next !== geometry) {
        geometry = next
        if (!finished) {
          reset()
        }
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

    shell.addEventListener('pointerenter', pointerEnter)
    shell.addEventListener('pointerleave', pointerLeave)
    card.addEventListener('focus', focus)
    card.addEventListener('blur', blur)
    reduced.addEventListener('change', preferenceChanged)
    hover.addEventListener('change', preferenceChanged)
    document.addEventListener('visibilitychange', syncPlayback)

    return () => {
      intersection.disconnect()
      resize?.disconnect()
      dialogObserver?.disconnect()
      shell.removeEventListener('pointerenter', pointerEnter)
      shell.removeEventListener('pointerleave', pointerLeave)
      card.removeEventListener('focus', focus)
      card.removeEventListener('blur', blur)
      reduced.removeEventListener('change', preferenceChanged)
      hover.removeEventListener('change', preferenceChanged)
      document.removeEventListener('visibilitychange', syncPlayback)
      replayAction.current = () => {}
      reset()
    }
  }, [scope, animate, isConcept])

  return (
      <div ref={shellRef}
           className={isConcept ? 'sample-animation-shell sample-animation-shell--wide' : 'sample-animation-shell'}
      >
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
                      dangerouslySetInnerHTML={conceptPreviewHtml}
                />
              : <span className="sample-preview sample-preview--code" aria-hidden="true">
                  <code className="sample-code"
                        dangerouslySetInnerHTML={nuxtPreviewHtml}
                  />
                </span>
          }
          <span className="sample-open" aria-hidden="true">↗️</span>
        </button>
        <button
            type="button"
            className="sample-replay"
            hidden={!replayAvailable}
            aria-label={isConcept ? 'Replay Architecture Concept animation' : 'Replay Nuxt execution animation'}
            title="Replay"
            onClick={() => replayAction.current()}
        >
          <svg width="16"
               height="16"
               viewBox="0 0 16 16"
               aria-hidden="true"
               focusable="false"
          >
            <path d="M13.5 6 A5.8 5.8 0 0 0 3.1 4.8 L1.5 6 M1.5 2.2 V6 H5.3
                     M2.5 10 A5.8 5.8 0 0 0 12.9 11.2 L14.5 10 M14.5 13.8 V10 H10.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
  )
}

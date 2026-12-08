'use client'

import { useEffect, useRef } from 'react'
import { useAnimate, useReducedMotion } from 'motion/react'
import { steps } from 'motion'
import { architectureConceptMarkup, nuxtExecutionPreviewMarkup } from '@/content/software-projects/architectureSamples'

type Kind = 'concept' | 'nuxt'

export function ArchitectureSamplePreview({ kind }: { kind: Kind }) {

  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const reducedMotion = useReducedMotion()
  const active = useRef<{ complete(): void } | null>(null)
  const isConcept = kind === 'concept'

  useEffect(() => {
    if (reducedMotion) {
      active.current?.complete()
      active.current = null
    }
  }, [reducedMotion])

  function play() {
    if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    active.current?.complete()

    if (isConcept) {
      // 全要素の領域は維持し、表示だけを最初に空にする。
      const enter = { opacity: [0, 1], y: [4, 0] }

      active.current = animate([
        ['.concept-node, .concept-arrow, .concept-semantics', { opacity: [0, 0], y: [4, 4] }, { at: 0, duration: .01 }],
        ['.concept-node:nth-child(1)', enter, { at: .01 }],
        ['.concept-arrow:nth-child(2)', enter, { at: .3 }],
        ['.concept-node:nth-child(3)', enter, { at: .5 }],
        ['.concept-arrow:nth-child(4)', enter, { at: .8 }],
        ['.concept-node:nth-child(5)', enter, { at: 1 }],
        ['.concept-semantics', enter, { at: 1.5 }],
      ], {
        defaultTransition: { duration: .4, ease: 'easeOut' },
      })
    }
    else {
      // Code の内容は変えず、9 行の Reveal と 3 行分の移動だけを行う。
      active.current = animate([
        ['.sample-code', { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, { at: 0, duration: 1.368, ease: steps(9) }],
        ['.sample-code', { transform: ['translateY(0em)', 'translateY(-4.5em)'] }, { at: 1.368, duration: .76, ease: 'easeInOut' }],
        ['.sample-code', { transform: ['translateY(-4.5em)', 'translateY(0em)'] }, { at: 3.04, duration: .76, ease: 'easeInOut' }],
      ])
    }
  }

  return (
      <button
          ref={scope}
          type="button"
          className={isConcept ? 'sample-card sample-card--wide sample-card--architecture' : 'sample-card'}
          data-sample={isConcept ? 'sample-architecture' : 'sample-nuxt'}
          data-sample-title={isConcept ? 'Architecture Concept' : 'Query / Command Execution'}
          aria-haspopup="dialog"
          onPointerEnter={event => {
            if (event.pointerType !== 'touch' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
              play()
            }
          }}
          onFocus={event => {
            if (event.currentTarget.matches(':focus-visible')) {
              play()
            }
          }}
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

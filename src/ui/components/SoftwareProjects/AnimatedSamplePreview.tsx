'use client'

import { useEffect, useRef, useState } from 'react'
import { useAnimate } from 'motion/react'
import type { AnimationSequence } from 'motion/react'
import { trackSamplePlayback } from '@/contexts/Analytics/tracking'
import { samplePreviews } from './samplePreviews'
import type { SamplePreviewKind } from './samplePreviews'
import { createExecutionPreviewSequence } from './createExecutionPreviewSequence'
import { createEnumAbstractionsSequence, createUriCompositionSequence } from './createLibraryDiagramSequence'
import { createLibraryCodeSequence } from './createLibraryCodeSequence'

/**
 * 再生ボタンが次に受け付ける操作を決める状態。
 * 画面外や Hover で一時停止していても、自動で再開できる間は playing のままにする。
 */
type PlaybackMode = 'playing' | 'paused' | 'finished'

/**
 * UseCase から UI へ至る流れを上から順にたどり、最後にエラーと値に関する注記を同時に見せる。
 * ノードと矢印を交互に置く architectureConceptMarkup の子要素順を前提とする。
 */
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

/**
 * 図はカード内のセレクター、コード例は現在の表示寸法を使って一巡分の演出を組み立てる。
 * 必要なコード要素や可読範囲を確保できない場合は null を返し、静止表示を保つ。
 */
function createPreviewSequence(kind: SamplePreviewKind, preview: HTMLElement, code: HTMLElement | null) {
  switch (kind) {
    case 'concept':
      return createConceptSequence()
    case 'enum-abstractions':
      return createEnumAbstractionsSequence()
    case 'uri-components':
      return createUriCompositionSequence()
    case 'nuxt':
    case 'next':
      return code ? createExecutionPreviewSequence(kind, preview, code) : null
    default:
      return code ? createLibraryCodeSequence(kind, preview, code) : null
  }
}

/**
 * 一つのサンプルを、詳細を開くカードと独立した再生ボタンとして表示する。
 * カードごとの Effect が Motion の再生と監視を引き受け、解除時に演出用のスタイルも取り除く。
 * Dialog を開く側にはカードの data 属性でサンプルの ID と見出しを伝える。
 */
export function AnimatedSamplePreview({ kind }: { kind: SamplePreviewKind }) {

  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const sample = samplePreviews[kind]
  const shellRef = useRef<HTMLDivElement>(null)
  const playbackAction = useRef<() => void>(() => {})
  const [controlMode, setControlMode] = useState<PlaybackMode>('playing')
  const controlLabel = controlMode === 'finished' ? 'Replay' : controlMode === 'paused' ? 'Resume' : 'Pause'

  useEffect(() => {
    const card = scope.current
    const shell = shellRef.current!
    const preview = card.querySelector<HTMLElement>('.sample-preview')!
    const code = card.querySelector<HTMLElement>('.sample-code')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hover = window.matchMedia('(any-hover: hover) and (any-pointer: fine)')

    let active: ReturnType<typeof animate> | null = null
    let inView = false
    let pointerInside = hover.matches && shell.matches(':hover')
    let keyboardFocused = card.matches(':focus-visible')
    let mode: PlaybackMode = 'playing'
    let ignoreHoverUntilLeave = false
    let geometry = ''

    /**
     * 同じイベント内で次の再生判断に使えるよう、Effect 内の状態をその場で切り替える。
     * React にも同じ値を渡し、ボタンの表示と読み上げ名を次の操作に合わせる。
     * 手動停止の意図はホバーなどによる一時停止と分けて保持する。
     */
    function changeMode(next: PlaybackMode) {
      mode = next
      setControlMode(next)
    }

    /**
     * 現在の演出を無効にし、途中で隠れた文字や図形を静止表示に戻す。
     * 再計測時に手動停止の状態を引き継げるよう、再生モードは変更しない。
     * 表示のリセットは Motion が書き込んだスタイルに限る。
     */
    function reset() {
      const previous = active
      active = null
      previous?.stop()

      card.querySelectorAll<HTMLElement>('.sample-preview, .sample-preview *')
          .forEach(element => {
            if (element.classList.contains('byte-part')) {
              element.style.removeProperty('--typed')
              element.style.removeProperty('--caret')
            }
            for (const property of ['opacity', 'transform', 'clip-path', 'text-shadow', '--code-flash']) {
              element.style.removeProperty(property)
            }
          })
    }

    /**
     * 再生の意図と、今このカードを動かせるかを照合する。
     * 一時停止中は再生位置を保持し、Reduced Motion では演出を破棄して元の表示に戻す。
     * 最後まで再生したカードは明示的な Replay を待つ。
     */
    function syncPlayback() {
      if (reduced.matches) {
        reset()
        return
      }

      if (mode === 'finished') {
        return
      }

      if (mode === 'paused' || !inView || document.hidden || document.querySelector<HTMLDialogElement>('.sample-dialog')?.open
          || (pointerInside && !ignoreHoverUntilLeave)
          || keyboardFocused) {
        active?.pause()
        return
      }

      if (active) {
        active.play()
        return
      }

      const sequence = createPreviewSequence(kind, preview, code)
      if (!sequence) {
        return
      }

      const timeline: ReturnType<typeof animate> = animate(sequence, {
        defaultTransition: { duration: .4, ease: 'easeOut' },
        repeat: sample.diagram ? 2 : 1,
        repeatDelay: 2,
        onComplete: () => {
          // 再計測などで作り直した後に、古い Timeline の完了で新しい再生を止めない。
          if (active !== timeline) {
            return
          }

          changeMode('finished')
          reset()
        },
      })
      active = timeline
    }

    playbackAction.current = () => {
      if (reduced.matches) {
        return
      }

      const action = mode === 'playing' ? 'pause' : mode === 'finished' ? 'replay' : 'resume'
      if (mode === 'playing') {
        changeMode('paused')
      }
      else {
        // 明示的な再開・Replay は操作時の Hover より優先する。
        // Shell を離れた後は通常の Hover 停止に戻る。
        ignoreHoverUntilLeave = pointerInside
        changeMode('playing')
      }
      syncPlayback()
      trackSamplePlayback({ sampleId: sample.id, action })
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
        if (mode !== 'finished') {
          reset()
        }
        syncPlayback()
      }
    }) : null

    const dialogObserver = new MutationObserver(records => {
      if (records.some(record => record.target instanceof HTMLDialogElement && record.target.id === 'sample-dialog')) {
        syncPlayback()
      }
    })

    intersection.observe(card)
    resize?.observe(preview)
    if (code) {
      resize?.observe(code)
    }
    dialogObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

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
      dialogObserver.disconnect()
      shell.removeEventListener('pointerenter', pointerEnter)
      shell.removeEventListener('pointerleave', pointerLeave)
      card.removeEventListener('focus', focus)
      card.removeEventListener('blur', blur)
      reduced.removeEventListener('change', preferenceChanged)
      hover.removeEventListener('change', preferenceChanged)
      document.removeEventListener('visibilitychange', syncPlayback)
      playbackAction.current = () => {}
      reset()
    }
  }, [scope, animate, kind, sample.diagram, sample.id])

  return (
      <div ref={shellRef}
           className={sample.diagram ? 'sample-animation-shell sample-animation-shell--wide' : 'sample-animation-shell'}
      >
        <button
            ref={scope}
            type="button"
            className={sample.diagram ? ('sample-card sample-card--wide ' + sample.className).trim() : 'sample-card'}
            data-sample={sample.id}
            data-sample-title={sample.title}
            aria-haspopup="dialog"
        >
          <span className="sample-kicker">{sample.kicker}</span>
          <span className="sample-title">{sample.title}</span>
          {sample.diagram
              ? <span className="sample-preview"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={sample.html}
                />
              : <span className="sample-preview sample-preview--code" aria-hidden="true">
                  <code className="sample-code"
                        dangerouslySetInnerHTML={sample.html}
                  />
                </span>
          }
          <span className="sample-open" aria-hidden="true">↗️</span>
        </button>
        <button
            type="button"
            className="sample-replay"
            aria-label={controlLabel + ' ' + sample.title + ' (' + sample.kicker + ') animation'}
            title={controlLabel}
            onClick={() => playbackAction.current()}
        >
          <svg width="16"
               height="16"
               viewBox="0 0 16 16"
               aria-hidden="true"
               focusable="false"
          >
            {controlMode === 'finished'
                ? <path d="M13.5 6 A5.8 5.8 0 0 0 3.1 4.8 L1.5 6 M1.5 2.2 V6 H5.3
                         M2.5 10 A5.8 5.8 0 0 0 12.9 11.2 L14.5 10 M14.5 13.8 V10 H10.7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                />
                : controlMode === 'playing'
                    ? <path d="M4 3 H6.5 V13 H4 Z M9.5 3 H12 V13 H9.5 Z" fill="currentColor"/>
                    : <path d="M5 3 L13 8 L5 13 Z" fill="currentColor"/>
            }
          </svg>
        </button>
      </div>
  )
}

import type { AnimationSequence } from 'motion/react'
import type { SamplePreviewKind } from './samplePreviews'

type LibraryCodeKind = Extract<SamplePreviewKind, 'byte-unit' | 'combat-combo' | 'uri-legacy' | 'uri-path-query'>

// PHP Sample は表示領域から外れた行を読み進める際に Scroll させる。
export function createLibraryCodeSequence(
    kind: LibraryCodeKind, preview: HTMLElement, code: HTMLElement,
): AnimationSequence | null {

  const lines = Array.from(code.querySelectorAll<HTMLElement>('.sample-code-line'))
  const lineHeight = parseFloat(getComputedStyle(code).lineHeight)
  const height = code.scrollHeight
  // 既存の下端 Mask (78%) の不透明部分を可読範囲として扱う。
  const readableHeight = Math.floor(preview.clientHeight * .78 / lineHeight) * lineHeight
  if (!lines.length || !Number.isFinite(readableHeight) || lineHeight <= 0 || readableHeight < lineHeight || height <= 0) {
    return null
  }

  const maxOffset = Math.max(0, height - readableHeight)

  // Path / Query は個別の強調を行わず、Code 全体を下から一定速度で流す。
  if (kind === 'uri-path-query') {
    const start = preview.clientHeight
    const duration = (start + maxOffset) / 32

    return [
      [code, { y: [start, start] }, { at: 0, duration: .01 }],
      [code, { y: [start, -maxOffset] }, { at: .01, duration, ease: 'linear' }],
      [code, { y: [-maxOffset, -maxOffset] }, { at: .01 + duration, duration: .85 }],
    ]
  }

  // CombatCombo と Legacy URIs は入力から Policy の指定と結果までを連続して見せる。
  if (kind === 'combat-combo' || kind === 'uri-legacy') {
    const duration = maxOffset / 40

    return [
      [code, { y: [0, 0] }, { at: 0, duration: .85 }],
      [code, { y: [0, -maxOffset] }, { at: .85, duration, ease: 'linear' }],
      [code, { y: [-maxOffset, -maxOffset] }, { at: .85 + duration, duration: 2 }],
    ]
  }

  const sequence: AnimationSequence = [
    [code, { y: [0, 0] }, { at: 0, duration: .01 }],
  ]
  let time = .01
  let offset = 0

  function follow(index: number) {
    if ((index + 1) * lineHeight <= offset + readableHeight + .5) {
      return
    }
    const overlap = readableHeight >= 2 * lineHeight ? 1 : 0
    const next = Math.min(maxOffset, Math.max(offset, (index - overlap) * lineHeight))
    if (next > offset) {
      sequence.push([code, { y: [-offset, -next] }, { at: time, duration: .55, ease: 'easeInOut' }])
      offset = next
      time += .55
    }
  }

  function highlight(elements: HTMLElement[], duration: number) {
    if (elements.length) {
      sequence.push([elements, { textShadow: ['0 0 0px currentColor', '0 0 6px currentColor', '0 0 0px currentColor'] },
        { at: time, duration, ease: 'easeInOut' }])
    }
  }

  if (kind === 'byte-unit') {
    // Bit shift の増加に合わせて行を順に出し、数値を短く光らせる。
    sequence.push([lines, { opacity: [0, 0] }, { at: 0, duration: .01 }])
    lines.forEach((line, index) => {
      follow(index)
      sequence.push([line, { opacity: [0, 1] }, { at: time, duration: .26 }])
      time += .26
      const numbers = Array.from(line.querySelectorAll<HTMLElement>('.syntax-number'))
      if (numbers.length) {
        highlight(numbers, .42)
        time += .42
      }
      time += .08
    })
  }

  // 末尾を読める状態で一呼吸置く。Repeat と静的表示への復帰は呼出側。
  sequence.push([code, { y: [-offset, -offset] }, { at: time, duration: .85 }])
  return sequence
}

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
  const pageLines = Math.floor(preview.clientHeight * .78 / lineHeight)
  const readableHeight = pageLines * lineHeight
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

  // CombatCombo は入力から Policy の指定と結果までを連続して見せる。
  if (kind === 'combat-combo') {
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

  // Legacy URIs は可読範囲内で一行ずつ表示する。空行で区切れる場合は
  // 呼び出しと結果を一緒に残し、読み終えるまで次の範囲に送らない。
  if (kind === 'uri-legacy') {
    sequence.push([lines, { opacity: [0, 0] }, { at: 0, duration: .01 }])
    let first = 0
    while (first < lines.length) {
      let next = Math.min(first + pageLines, lines.length)
      if (lines[next]?.textContent === '') {
        next++
      } else if (next < lines.length) {
        for (let row = next - 1; row > first; row--) {
          if (!lines[row].textContent?.trim()) {
            next = row + 1
            break
          }
        }
      }

      const start = time
      for (const line of lines.slice(first, next)) {
        if (line.textContent?.trim()) {
          sequence.push([line, { opacity: [0, 1] }, { at: time, duration: .26, ease: 'easeOut' }])
          time += .34
        } else {
          time += .16
        }
      }

      const last = next === lines.length
      time += last ? 2 : .85
      sequence.push([code, { y: [-offset, -offset] }, { at: start, duration: time - start }])
      if (last) {
        break
      }
      const target = Math.min(maxOffset, next * lineHeight)
      sequence.push([code, { y: [-offset, -target] }, { at: time, duration: .65, ease: 'easeInOut' }])
      time += .65
      first = next
      offset = target
    }
    return sequence
  }

  // ByteUnit は等幅の ASCII。HTML Entity も画面上の一文字として数える。
  // 途中で改行したときは、入力する断片の実際の位置まで Code を送る。
  const top = code.getBoundingClientRect().top
  const parts = Array.from(code.querySelectorAll<HTMLElement>('.byte-part'))
  if (!parts.length) {
    return null
  }

  for (const part of parts) {
    const text = part.textContent ?? ''
    const length = text.length
    if (!length) {
      continue
    }

    const rect = part.getBoundingClientRect()
    const next = Math.min(maxOffset, rect.bottom - top - readableHeight)
    if (next > offset + .5) {
      sequence.push([code, { y: [-offset, -next] }, { at: time, duration: .32, ease: 'easeInOut' }])
      time += .32
      offset = next
    }

    // インデントはまとめて進め、カーソルと文字を同じ Timeline で制御する。
    const indent = length - text.trimStart().length
    const count = length - indent
    const duration = Math.max(.07, count * .046)
    const pause = text.endsWith(';') ? .38 : part.nextElementSibling ? 0 : .18
    const ease = (t: number) => (indent + Math.floor(t * count)) / length

    sequence.push([part, { '--typed': ['0%', '100%'] }, { at: time, duration, ease }])
    sequence.push([part, { '--caret': [0, 1, 1, 0] }, {
      at: time, duration: duration + pause, times: [0, .02, .98, 1], ease: 'linear',
    }])
    time += duration

    const numbers = Array.from(part.querySelectorAll<HTMLElement>('.syntax-number'))
    if (numbers.length) {
      sequence.push([numbers, { textShadow: ['0 0 0px currentColor', '0 0 6px currentColor', '0 0 0px currentColor'] },
        { at: time, duration: pause, ease: 'easeInOut' }])
    }
    time += pause
  }

  sequence.push([code, { y: [-offset, -offset] }, { at: time, duration: 1.5 }])
  return sequence
}

import type { AnimationSequence } from 'motion/react'
import { createByteUnitSequence } from './createByteUnitSequence'
import { createCombatComboSequence } from './createCombatComboSequence'
import type { SamplePreviewKind } from './samplePreviews'

/**
 * ライブラリの例のうち、コードの行高を基準に送り量を決めるもの。
 * 同じライブラリの概念図は図形ごとの演出で扱う。
 */
type LibraryCodeKind = Extract<SamplePreviewKind, 'byte-unit' | 'combat-combo' | 'uri-legacy' | 'uri-path-query'>

/**
 * PHP の例に共通する可読行数と最終位置を測り、各例の読み方に合わせて演出を組み立てる。
 * たとえば Legacy URIs は空行をページの区切りに使い、Path / Query は等速で送る。
 * 一行分の表示領域や演出に必要な要素が得られない場合は null を返す。
 * 表示領域の外に続く行を読む段階でスクロールする。
 */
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

  if (kind === 'combat-combo') {
    return createCombatComboSequence(code, lineHeight, readableHeight, maxOffset)
  }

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

  // Legacy URIs は可読範囲内で一行ずつ表示する。空行で区切れる場合は
  // 呼び出しと結果を一緒に残し、読み終えるまで次の範囲に送らない。
  if (kind === 'uri-legacy') {
    const sequence: AnimationSequence = [
      [code, { y: [0, 0] }, { at: 0, duration: .01 }],
    ]
    let time = .01
    let offset = 0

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

  return createByteUnitSequence(code, lines, lineHeight, readableHeight, maxOffset)
}

import type { AnimationSequence } from 'motion/react'
import { flashCodeTokens } from './flashCodeTokens'

/**
 * ByteUnit の定義から同じ case を十進・十六進で表示するまでを、タイプ入力と文の表示でつなぐ。
 * 最初の空行から .byte-selected の行までの間に Collection や Wrapper を組み立てる文が
 * 見つからない場合は null を返し、途中までの演出を始めない。
 */
export function createByteUnitSequence(
    code: HTMLElement, lines: HTMLElement[], lineHeight: number, readableHeight: number, maxOffset: number,
): AnimationSequence | null {
  // Enum と $name の間にある Collection と Wrapper の構築だけを文単位で見せる。
  const split = lines.findIndex(line => !line.textContent?.trim())
  const selection = lines.findIndex(line => line.querySelector('.byte-selected'))
  const statements = lines.slice(split + 1, selection).filter(line => line.textContent?.trim())
  if (split <= 0 || selection <= split || !statements.length) {
    return null
  }
  const sequence: AnimationSequence = [
    [code, { y: [0, 0] }, { at: 0, duration: .01 }],
    [statements, { opacity: [0, 0] }, { at: 0, duration: .01 }],
  ]
  let time = .01
  let offset = 0
  const top = code.getBoundingClientRect().top

  /**
   * 次の断片の下端が可読範囲に入るまでコードを送り、その後に入力を始められるようにする。
   * 折り返しを含む実際の位置を使い、すでに読める断片では再生時刻を進めない。
   */
  function scrollIntoView(element: HTMLElement) {
    const next = Math.min(maxOffset, element.getBoundingClientRect().bottom - top - readableHeight)
    if (next > offset + .5) {
      const duration = Math.min(.55, .22 + (next - offset) / lineHeight * .055)
      sequence.push([code, { y: [-offset, -next] }, { at: time, duration, ease: 'easeInOut' }])
      time += duration
      offset = next
    }
  }

  /**
   * 組版済みの行を断片ごとに一文字ずつ見せ、入力が終わった箇所に強調を重ねる。
   * 文字列を逐次書き換えず、表示幅とカーソルを CSS 変数で動かす。
   */
  function typeLine(line: HTMLElement) {
    for (const part of line.querySelectorAll<HTMLElement>('.byte-part')) {
      const text = part.textContent ?? ''
      if (!text.length) {
        continue
      }
      scrollIntoView(part)
      // インデントだけはまとめて進め、カーソルも同じ Timeline で制御する。
      const indent = text.length - text.trimStart().length
      const count = text.length - indent
      const duration = Math.max(.07, count * .046)
      const pause = text.endsWith(';') ? .38 : part.nextElementSibling ? 0 : .18
      const ease = (t: number) => (indent + Math.floor(t * count)) / text.length

      sequence.push([part, { '--typed': ['0%', '100%'] }, { at: time, duration, ease }])
      sequence.push([part, { '--caret': [0, 1, 1, 0] }, {
        at: time, duration: duration + pause, times: [0, .02, .98, 1], ease: 'linear',
      }])
      time += duration
      const result = part.querySelector<HTMLElement>('.byte-result')
      const selected = part.querySelector<HTMLElement>('.byte-selected')
      if (result) {
        flashCodeTokens(sequence, [result], time, .95)
      }
      else if (selected) {
        flashCodeTokens(sequence, [selected], time, .62)
      }
      else if (part.querySelector('.syntax-keyword')?.textContent === 'case' || part.querySelector('.syntax-number')) {
        flashCodeTokens(sequence, [part], time, .54)
      }
      time += pause
    }
  }

  for (const line of lines.slice(0, split)) {
    typeLine(line)
  }

  // 折り返したメソッドチェーンも一つの文として出す。
  time += .32
  for (const line of statements) {
    scrollIntoView(line)
    sequence.push([line, { opacity: [0, 1], y: [4, 0] }, { at: time, duration: .25, ease: 'easeOut' }])
    time += .68
  }

  for (const line of lines.slice(selection)) {
    typeLine(line)
  }
  sequence.push([code, { y: [-offset, -offset] }, { at: time, duration: 1.7 }])
  return sequence
}

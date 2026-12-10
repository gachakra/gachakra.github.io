import type { AnimationSequence } from 'motion/react'
import type { SamplePreviewKind } from './samplePreviews'

type LibraryCodeKind = Extract<SamplePreviewKind, 'byte-unit' | 'file-permission' | 'uri-route-comparison' | 'uri-overlay'>

// 短い PHP Sample でも、表示領域から外れた行は読み進める際に Scroll させる。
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
  else if (kind === 'file-permission') {
    // 定義を残したまま、READ / WRITE と EXECUTE の選択を交互に見せる。
    const granted = lines.slice(1, 3)
    const denied = lines.slice(3, 4)
    follow(2)
    sequence.push([denied, { opacity: [1, .32] }, { at: time, duration: .3 }])
    highlight(granted, .95)
    time += 1.05
    follow(3)
    sequence.push([denied, { opacity: [.32, 1] }, { at: time, duration: .3 }])
    sequence.push([granted, { opacity: [1, .32] }, { at: time, duration: .3 }])
    highlight(denied, .95)
    time += 1.05
    sequence.push([granted, { opacity: [.32, 1] }, { at: time, duration: .3 }])
    time += .3
    lines.forEach((line, index) => {
      if (index < 6 || !line.textContent?.trim()) {
        return
      }
      follow(index)
      highlight([line], .8)
      time += .85
    })
  }
  else if (kind === 'uri-route-comparison') {
    // 入力の二つの URI を先に示し、比較式を横方向の Wipe で順に追加する。
    const assertions = lines.slice(4)
    sequence.push([assertions, { clipPath: ['inset(0 100% 0 0)', 'inset(0 100% 0 0)'] }, { at: 0, duration: .01 }])
    follow(2)
    highlight(lines.slice(0, 2), .9)
    time += 1.05
    assertions.forEach((line, index) => {
      follow(index + 4)
      sequence.push([line, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] },
        { at: time, duration: .52, ease: 'easeOut' }])
      time += .52
      highlight(Array.from(line.querySelectorAll<HTMLElement>('.syntax-function')).slice(1, 2), .65)
      time += .8
    })
  }
  else {
    // Base と Patch を異なる方向から表示し、Overlay の結果を下から重ねる。
    sequence.push([lines, { opacity: [0, 0] }, { at: 0, duration: .01 }])
    for (let index = 0; index < lines.length; index++) {
      follow(index)
      const line = lines[index]
      if (index < 2) {
        sequence.push([line, { opacity: [0, 1], x: [index === 0 ? -8 : 8, 0] },
          { at: time, duration: .45, ease: 'easeOut' }])
        time += .65
      }
      else {
        sequence.push([line, { opacity: [0, 1], y: [5, 0] }, { at: time, duration: .4, ease: 'easeOut' }])
        time += .45
        if (line.textContent?.trim()) {
          const result = Array.from(line.querySelectorAll<HTMLElement>('.syntax-string')).at(-1)
          if (result) {
            // 長い結果文字列は、右側に隠れたまま強調しない。
            const left = line.getBoundingClientRect().left
            const bounds = result.getBoundingClientRect()
            const shift = Math.max(0, Math.min(bounds.left - left, bounds.right - left - preview.clientWidth))
            if (shift > 0) {
              sequence.push([line, { x: [0, -shift] }, { at: time, duration: .65, ease: 'easeInOut' }])
              time += .65
            }
            highlight([result], .75)
            time += .85
            if (shift > 0) {
              sequence.push([line, { x: [-shift, 0] }, { at: time, duration: .5, ease: 'easeInOut' }])
              time += .5
            }
          }
        }
      }
    }
  }

  // 末尾を読める状態で一呼吸置く。Repeat と静的表示への復帰は呼出側。
  sequence.push([code, { y: [-offset, -offset] }, { at: time, duration: .85 }])
  return sequence
}

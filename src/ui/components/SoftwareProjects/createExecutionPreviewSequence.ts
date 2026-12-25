import type { AnimationSequence } from 'motion/react'

export function createExecutionPreviewSequence(
    kind: 'nuxt' | 'next', preview: HTMLElement, code: HTMLElement,
): AnimationSequence | null {

  const lineHeight = parseFloat(getComputedStyle(code).lineHeight)
  const height = code.scrollHeight
  if (!Number.isFinite(lineHeight) || lineHeight <= 0 || preview.clientHeight < lineHeight || height <= 0) {
    return null
  }

  // 下端の Mask に重ならない行数を使い、ページ間に1行の重なりを残す。
  const fadeHeight = parseFloat(getComputedStyle(preview).getPropertyValue('--execution-fade-height'))
  const readableHeight = preview.clientHeight - fadeHeight
  if (!Number.isFinite(readableHeight) || readableHeight < lineHeight) {
    return null
  }

  const pageHeight = Math.min(height, Math.floor(readableHeight / lineHeight) * lineHeight)
  const pageStep = Math.max(lineHeight, pageHeight - lineHeight)
  const maxOffset = Math.max(0, height - pageHeight)
  const codeTop = code.getBoundingClientRect().top
  const blocks = Array.from(code.querySelectorAll<HTMLElement>('.execution-block'))
  const signals = Array.from(code.querySelectorAll<HTMLElement>('.execution-signal'))
  const bounds = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect()
    return { top: rect.top - codeTop, bottom: rect.bottom - codeTop }
  }
  const blockBounds = blocks.map(element => ({ element, ...bounds(element) }))
  const signalBounds = signals.map(element => ({ element, ...bounds(element) }))
  const glow = { textShadow: ['0 0 0px currentColor', '0 0 8px currentColor', '0 0 0px currentColor'] }

  // Next.js は連続して上へ流し、各 Hook が可読範囲の中央を通るときに光らせる。
  if (kind === 'next') {
    const speed = 28
    const lead = 1.2
    const duration = maxOffset / speed
    const sequence: AnimationSequence = [
      [code, { y: [0, 0] }, { at: 0, duration: lead }],
    ]
    if (maxOffset > 0) {
      sequence.push([code, { y: [0, -maxOffset] }, { at: lead, duration, ease: 'linear' }])
    }
    for (const signal of signalBounds) {
      const middle = (signal.top + signal.bottom) / 2
      const at = Math.max(0, Math.min(lead + duration, lead + (middle - pageHeight / 2) / speed - .45))
      sequence.push([signal.element, glow, { at, duration: .9, ease: 'easeInOut' }])
    }
    sequence.push([code, { y: [-maxOffset, -maxOffset] }, { at: lead + duration, duration: 1.6 }])
    return sequence
  }

  // Nuxt は現在の可読範囲を Reveal し終えてから次の範囲へ移動する。
  const revealed = new Set<HTMLElement>()
  const highlighted = new Set<HTMLElement>()
  const clip = (end: number) => 'inset(0px 0px ' + Math.max(0, height - end) + 'px 0px)'

  const sequence: AnimationSequence = [
    [code, { y: [0, 0], clipPath: [clip(0), clip(0)] }, { at: 0, duration: .01 }],
    [blocks, { opacity: [0, 0], x: [8, 8] }, { at: 0, duration: .01 }],
  ]

  let time = .01
  let previousEnd = 0

  for (let offset = 0; ; offset = Math.min(offset + pageStep, maxOffset)) {
    const end = Math.min(height, offset + pageHeight)
    const fresh = blockBounds.filter(block => block.top < end && !revealed.has(block.element))

    // Block Reveal と表示範囲の拡張は並行して行う。
    const revealDuration = Math.max(.72, .72 + (fresh.length - 1) * .42)
    sequence.push([code, { clipPath: [clip(previousEnd), clip(end)] }, {
      at: time, duration: revealDuration, ease: 'easeOut',
    }])

    fresh.forEach((block, index) => {
      sequence.push([block.element, { opacity: [0, 1], x: [8, 0] }, {
        at: time + index * .42, duration: .72, ease: 'easeOut',
      }])
      revealed.add(block.element)
    })
    time += revealDuration
    previousEnd = end

    // 現在の範囲に入った関数名だけを、一度ずつ強調する。
    const visibleSignals = signalBounds.filter(signal =>
        signal.top >= offset - 1 && signal.bottom <= end + 1 && !highlighted.has(signal.element)
    )

    for (const signal of visibleSignals) {
      sequence.push([signal.element, glow, { at: time, duration: .9, ease: 'easeInOut' }])
      highlighted.add(signal.element)
      time += .6
    }
    if (visibleSignals.length) {
      time += .3
    }

    time += 1.1
    if (offset >= maxOffset) {
      break
    }

    const next = Math.min(offset + pageStep, maxOffset)
    sequence.push([code, { y: [-offset, -next] }, { at: time, duration: 1.05, ease: 'easeInOut' }])
    time += 1.05
  }

  // 最終行を表示したまま一呼吸置く。Repeat は呼出側が所有する。
  sequence.push([code, { y: [-maxOffset, -maxOffset] }, { at: time, duration: .55 }])

  return sequence
}

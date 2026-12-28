import type { AnimationSequence } from 'motion/react'
import { flashCodeTokens } from './flashCodeTokens'

/**
 * コード先頭を原点とした、ブロックや強調箇所の上下端の位置（px）。
 * ページ自体のスクロール位置に左右されず、演出中の表示範囲と比較できる。
 */
type ExecutionBounds = { element: HTMLElement, top: number, bottom: number }

/**
 * Next.js 版の例をブロックごとに開き、同じ行の変数と呼び出しを一緒に強調する。
 * 再取得時に編集内容を残す行と作成成功の通知は、ほかの行より長く強調する。
 */
function createNextExecutionSequence(
    code: HTMLElement,
    blocks: ExecutionBounds[],
    signals: ExecutionBounds[],
    lineHeight: number,
    pageHeight: number,
    maxOffset: number,
): AnimationSequence {

  const hidden = 'inset(0px 0px 100% 0px)'
  const visible = 'inset(0px 0px 0% 0px)'
  const sequence: AnimationSequence = [
    [code, { y: [0, 0] }, { at: 0, duration: .01 }],
    [blocks.map(block => block.element), { clipPath: [hidden, hidden] }, { at: 0, duration: .01 }],
  ]
  let time = .01
  let offset = 0

  /**
   * コード先頭からの表示位置を指定し、次の強調を始められる時刻まで進める。
   * 最終ページを越えて余白が広がらない範囲で、先の行へ送る。
   */
  function scrollTo(top: number) {
    const next = Math.min(maxOffset, top)
    if (next <= offset + .5) {
      return
    }

    const duration = Math.min(1.12, .32 + (next - offset) / lineHeight * .06)
    sequence.push([code, { y: [-offset, -next] }, { at: time, duration, ease: 'easeInOut' }])
    time += duration
    offset = next
  }

  for (const block of blocks) {
    // 変数と Hook、notify とメッセージは同じ行で一緒に光らせる。
    // 和欧混植で字面の高さが異なるため、各 Span の中心から行を求める。
    const rows = new Map<number, HTMLElement[]>()
    for (const signal of signals) {
      if (!block.element.contains(signal.element)) {
        continue
      }
      const row = Math.floor(((signal.top + signal.bottom) / 2 - block.top) / lineHeight)
      const tokens = rows.get(row) ?? []
      tokens.push(signal.element)
      rows.set(row, tokens)
    }

    // 次の Block が入ってくる間に上から読み進め、着地後に発光を始める。
    const start = time
    scrollTo(block.top)
    const scan = (block.bottom - block.top) / lineHeight * .12
    sequence.push([block.element, { clipPath: [hidden, visible] }, {
      at: (start + time) / 2, duration: scan, ease: 'linear',
    }])
    time = Math.max(time + .12, start + .46)

    for (const [row, tokens] of rows) {
      // 数行しか収まらない場合も下端の Mask に発光を隠さない。
      scrollTo(block.top + (row + 1) * lineHeight - pageHeight)

      const preserveEdits = tokens.some(token => token.classList.contains('execution-current'))
      const notification = tokens.some(token => token.classList.contains('syntax-string'))
      const duration = preserveEdits ? 1.38 : notification ? 1.1 : .86
      flashCodeTokens(sequence, tokens, time, duration)
      time += duration - .3
    }
    time += .6
  }

  scrollTo(maxOffset)
  sequence.push([code, { y: [-offset, -offset] }, { at: time, duration: .85 }])
  return sequence
}

/**
 * Nuxt 版と Next.js 版のコード例で、フェードを除いて読める高さと強調箇所の位置を測る。
 * Nuxt 版はページ単位、Next.js 版はブロックと行単位で表示範囲を進める。
 *
 * @returns 現在のレイアウトでの一巡分の演出。可読範囲を一行分も測れない場合は null。
 */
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

  if (kind === 'next') {
    return createNextExecutionSequence(code, blockBounds, signalBounds, lineHeight, pageHeight, maxOffset)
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

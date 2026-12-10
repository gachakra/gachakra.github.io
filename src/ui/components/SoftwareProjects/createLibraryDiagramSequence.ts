import type { AnimationSequence } from 'motion/react'

// Case は単体、Collection は同じ型の集合、Composite は異なる型を含む構造。
export function createEnumAbstractionsSequence(): AnimationSequence {
  return [
    ['.enum-abstractions > span', { opacity: [0, 0] }, { at: 0, duration: .01 }],
    ['.enum-shape i', { opacity: [0, 0], scale: [.35, .35] }, { at: 0, duration: .01 }],
    ...[1, 2, 3].flatMap((index): AnimationSequence => {
      const group = '.enum-abstractions > span:nth-child(' + index + ')'
      const at = .01 + (index - 1) * .65
      const steps: AnimationSequence = [[group, { opacity: [0, 1] }, { at, duration: .28 }]]
      const count = index === 1 ? 1 : 3
      for (let i = 1; i <= count; i++) {
        steps.push([group + ' i:nth-child(' + i + ')', { opacity: [0, 1], scale: [.35, 1.1, 1] },
          { at: at + .12 + (i - 1) * .12, duration: .32, ease: 'easeOut' }])
      }
      return steps
    }),
  ]
}

// 一つの URI の構成要素を順に見せ、選択された構成へ展開する。
export function createUriCompositionSequence(): AnimationSequence {
  const sequence: AnimationSequence = [
    ['.uri-example > span, .uri-legend > span, .uri-composition-arrow, .uri-composition-group:last-child',
      { opacity: [0, 0] }, { at: 0, duration: .01 }],
    ['.uri-composition-result', { opacity: [0, 0], x: [5, 5] }, { at: 0, duration: .01 }],
  ]

  for (let i = 1; i <= 7; i++) {
    const at = .01 + (i - 1) * .14
    sequence.push(['.uri-example > span:nth-child(' + i + '), .uri-legend > span:nth-child(' + i + ')',
      { opacity: [0, 1] }, { at, duration: .26 }])
  }
  sequence.push(['.uri-composition-arrow', { opacity: [0, 1], y: [-4, 0] }, { at: 1.18, duration: .3 }])
  sequence.push(['.uri-composition-group:last-child', { opacity: [0, 1] }, { at: 1.4, duration: .3 }])

  for (let i = 1; i <= 3; i++) {
    sequence.push(['.uri-composition-result:nth-child(' + i + ')',
      { opacity: [0, 1], x: [5, 0] }, { at: 1.55 + (i - 1) * .28, duration: .38 }])
  }

  return sequence
}

import type { AnimationSequence } from 'motion/react'

/**
 * EnumEx の三つの抽象化を、名前に続いて図形が一つずつ現れる順序で見せる。
 * enumAbstractionsMarkup の並びに合わせ、最初の組は一個、残りの二組は三個ずつ表示する。
 * Case は単体、Collection は同じ型の集合、Composite は異なる型を含む構造を表す。
 */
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

/**
 * URI の各部分と凡例を同時に表示し、Origin・Authority・Path_Query の例へつなげる。
 * 同じ位置の子要素を対にするので、元の URI と凡例は七つの要素を同じ順で並べる。
 */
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

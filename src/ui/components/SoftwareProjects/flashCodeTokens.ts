import type { AnimationSequence } from 'motion/react'

// 光の強さだけを Motion に渡す。途中でテーマを切り替えても配色は CSS に追従する。
export function flashCodeTokens(sequence: AnimationSequence, targets: HTMLElement[], at: number, duration: number) {
  if (targets.length) {
    sequence.push([targets, { '--code-flash': [0, 1, .88, 0] }, {
      at, duration, times: [0, .22, .42, 1], ease: ['easeOut', 'linear', 'easeInOut'],
    }])
  }
}

import type { AnimationSequence } from 'motion/react'

/**
 * 指定した時刻から対象の語句をまとめて光らせる演出を、受け取った配列に追記する。
 * 開始時刻と長さは秒単位。該当する語句のない行でも呼び出せるよう、空の対象は無視する。
 * Motion に渡すのは光の強さだけ。再生中にテーマを切り替えても配色は CSS に追従する。
 */
export function flashCodeTokens(sequence: AnimationSequence, targets: HTMLElement[], at: number, duration: number) {
  if (targets.length) {
    sequence.push([targets, { '--code-flash': [0, 1, .88, 0] }, {
      at, duration, times: [0, .22, .42, 1], ease: ['easeOut', 'linear', 'easeInOut'],
    }])
  }
}

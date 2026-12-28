// Coordinates in the 768 × 1266 paper mask. The original stays in the <img>.
// All coordinates refer to the supplied artwork, including the QR marks.
type Heading = [top: number, bottom: number, ...glyphGaps: number[]]
type Entry = [top: number, bottom: number, left: number, right: number]
type Section = { heading: Heading, entries: Entry[] }

const sections: Section[] = [
  {
    // Backend
    heading: [12, 43, 456, 478, 498, 517, 535, 553, 572, 593],
    entries: [[52, 76, 600, 738], [79, 101, 607, 746]],
  },
  {
    // Frontend
    heading: [132, 163, 456, 476, 491, 510, 528, 544, 562, 580, 602],
    entries: [[171, 195, 537, 740], [199, 224, 561, 681], [227, 248, 608, 719], [254, 278, 549, 654]],
  },
  {
    // Rdbms
    heading: [307, 337, 456, 478, 498, 518, 544, 563],
    entries: [[346, 370, 578, 654], [374, 398, 526, 654], [401, 423, 559, 654]],
  },
  {
    // NoSql
    heading: [454, 491, 456, 481, 501, 521, 542, 555],
    entries: [[493, 515, 591, 653], [521, 545, 531, 653]],
  },
  {
    // WebServer
    heading: [573, 604, 454, 484, 502, 522, 542, 561, 576, 594, 613, 629],
    entries: [[613, 637, 567, 653], [640, 665, 588, 653], [667, 692, 541, 653]],
  },
  {
    // Virtualization
    heading: [721, 751, 455, 479, 489, 504, 518, 537, 557, 569, 579, 596, 615, 630, 640, 660, 681],
    entries: [[760, 783, 573, 765], [787, 809, 539, 653]],
  },
  {
    // Automation
    heading: [840, 871, 455, 480, 498, 514, 533, 559, 585, 595, 604, 624, 644],
    entries: [[879, 901, 569, 653], [907, 929, 496, 653]],
  },
  {
    // Architecture
    heading: [965, 992, 455, 480, 495, 512, 532, 541, 556, 574, 592, 607, 626, 640, 660],
    entries: [[1000, 1025, 423, 653], [1028, 1050, 453, 653], [1055, 1080, 422, 653]],
  },
  {
    // Mobile
    heading: [1107, 1137, 456, 483, 503, 523, 533, 545, 565],
    entries: [[1146, 1168, 562, 718]],
  },
  {
    // Ide
    heading: [1199, 1230, 456, 467, 487, 508],
    entries: [[1238, 1261, 550, 653]],
  },
]

const headingInterval = 500
const headingDuration = 315
const rowInterval = 210
const rowDuration = 150

// The last two codes form a quick double beat. Only lift the paper mask:
// each code appears at its final size and position in the original image.
const codeInterval = 430

/**
 * 下段 QR の最短開始時刻を過ぎて表の完了を待った場合にだけ、再開時に取る間（ms）。
 */
export const finalPairWait = 530

/**
 * 裏面の時計で見出しを開始した時刻が origin、その起点から下段 QR ③ までの時間が pairStart（ともに ms）。
 * 未確定の値は省く。表の完了後に間を取る場合、pairStart は保存時点より先の時刻になり得る。
 */
export type RevealClock = {
  origin?: number
  pairStart?: number
}

type CodeTiming = {
  stacked: boolean
  clock: RevealClock
  onSecondCode: () => void
}

/**
 * 裏面の印刷をいったん覆い、見出し・各行・QR の順にマスクを外す描画関数を作る。
 * 最初の見出しは typing が終わるまで、下段の QR ③④ は free かつ最短開始時刻に達するまで待つ。
 * 上段の QR ② を見せた時点で onSecondCode を呼び、表がルビの手前で待っていれば先に進める。
 *
 * @example
 * スマホで中断がなければ、QR ② の 1710 ms 後に ③、その 270 ms 後に ④ が現れる。
 */
export function createStackReveal(
    ctx: CanvasRenderingContext2D, image: HTMLImageElement,
    frontCue: () => 'typing' | 'headings' | 'free',
    { stacked, clock, onSecondCode }: CodeTiming,
) {
  // スマホは従来の 610ms に 1.1 秒を足す。下段 2 枚の間隔は共通。
  const pairDelay = stacked ? 1710 : 510
  const codes = [
    { x: 48, y: 386, size: 250, lower: false, beat: 0 },
    { x: 48, y: 666, size: 250, lower: false, beat: codeInterval },
    { x: 49, y: 1114, size: 116, lower: true, beat: 0 },
    { x: 179, y: 1116, size: 116, lower: true, beat: 270 },
  ]
  // Each section runs on its own clock. A longer list must not postpone
  // the following heading, but the last line must finish before the codes.
  const groups = sections.map(({ heading, entries }, index) => {
    const [top, bottom, ...gaps] = heading
    const start = index * headingInterval
    const rows = entries.map(([y, end, left, right], i) => ({
      top: y, bottom: end, left, right,
      start: start + headingDuration + 60 + i * rowInterval,
    }))
    return { top, bottom, gaps, start, rows }
  })
  const firstCode = Math.max(...groups.flatMap(group => group.rows.map(row => row.start))) + rowDuration + 650
  const earliestPair = firstCode + codeInterval + pairDelay

  const sx = image.naturalWidth / ctx.canvas.width
  const sy = image.naturalHeight / ctx.canvas.height
  const paper = (top: number, bottom: number, left: number, right: number) => {
    const blank = top < 341 ? 112 : top < 963 ? 440 : 1092
    ctx.drawImage(image, left * sx, blank * sy, (right - left) * sx, 6 * sy,
        left, top, right - left, bottom - top)
  }

  // On desktop both faces become blank together, even though the first
  // heading waits for its cue on the front.
  for (const { top, bottom, gaps, rows } of groups) {
    paper(top, bottom, gaps[0], gaps[gaps.length - 1])
    for (const row of rows) paper(row.top, row.bottom, row.left, row.right)
  }
  for (const { x, y, size } of codes) {
    ctx.drawImage(image, 360 * sx, y * sy, 12 * sx, size * sy, x, y, size, size)
  }

  // 戻った文書では新しいマスクに描き直す。見出しと下段 QR の起点だけを引き継ぐ。
  let previous = -1
  return (time: number): number | 'wait' => {
    const cue = frontCue()
    if (clock.origin === undefined) {
      if (cue === 'typing') {
        return 'wait'
      }
      clock.origin = time
    }
    const elapsed = time - clock.origin
    let next = Infinity
    for (const { top, bottom, gaps, start, rows } of groups) {
      if (previous < start + headingDuration) {
        const left = gaps[0]
        const right = gaps[gaps.length - 1]
        if (elapsed < start) {
          next = Math.min(next, start)
        } else {
          const step = headingDuration / (gaps.length - 1)
          const printed = Math.min(gaps.length - 1, Math.floor((elapsed - start) / step) + 1)
          const edge = gaps[printed]
          ctx.clearRect(left, top, edge - left, bottom - top)
          if (elapsed < start + headingDuration) {
            ctx.fillStyle = '#50504c'
            ctx.fillRect(edge - 2, top + 3, 2, bottom - top - 6)
            next = Math.min(next, start + printed * step)
          }
        }
      }

      for (const row of rows) {
        if (previous >= row.start + rowDuration) {
          continue
        }
        if (elapsed < row.start) {
          next = Math.min(next, row.start)
          continue
        }
        ctx.clearRect(row.left, row.top, row.right - row.left, row.bottom - row.top)
        const t = (elapsed - row.start) / rowDuration
        if (t < 1) {
          ctx.globalAlpha = (1 - t) ** 2
          paper(row.top, row.bottom, row.left, row.right)
          ctx.globalAlpha = 1
          next = Math.min(next, elapsed + 16)
        }
      }
    }

    // Only the final double beat waits for the front's last blink.
    if (clock.pairStart === undefined && elapsed >= earliestPair && cue === 'free') {
      clock.pairStart = previous >= earliestPair ? elapsed + finalPairWait : elapsed
    }
    for (const { x, y, size, lower, beat } of codes) {
      const start = (lower ? clock.pairStart ?? Infinity : firstCode) + beat
      if (previous >= start) {
        continue
      }
      if (elapsed < start) {
        next = Math.min(next, start)
        continue
      }
      ctx.clearRect(x, y, size, size)
      if (!lower && beat === codeInterval) {
        onSecondCode()
      }
    }
    previous = elapsed
    if (clock.pairStart === undefined) {
      if (elapsed >= earliestPair) {
        return 'wait'
      }
      next = Math.min(next, earliestPair)
    }
    return clock.origin + next
  }
}

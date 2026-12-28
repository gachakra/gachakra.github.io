/**
 * 原画の一行・一列または罫線を、紙のマスクを外す順序で表す。
 * stops は文字間の境界、step は一区間を進むミリ秒数。逆向きの行も配列の順に読む。
 * 座標は business-card-front-v20.webp（640 × 1055）に合わせる。縦書きは y を増やし、右から出す欧文は x を減らす。
 */
type Run = {
  axis: 'x' | 'y'
  from: number
  to: number
  stops: number[]
  step: number | number[]
  rule?: boolean
}

function row(top: number, bottom: number, stops: number[], step = 38): Run {
  return { axis: 'x', from: top, to: bottom, stops, step }
}

function column(left: number, right: number, stops: number[], step: Run['step'] = 120): Run {
  return { axis: 'y', from: left, to: right, stops, step }
}

function rule(axis: Run['axis'], from: number, to: number, start: number, end: number, frames: number): Run {
  const stops = Array.from({ length: frames + 1 }, (_, i) => Math.round(start + (end - start) * i / frames))
  return { axis, from, to, stops, step: 16, rule: true }
}

const heading = [
  row(81, 138, [54, 108, 153, 186, 229, 272, 309, 354], 84),
  column(358, 397, [66, 102, 137], 112),
  rule('y', 398, 415, 68, 137, 12),
  rule('x', 142, 152, 54, 434, 16),
  row(153, 187, [54, 82, 98, 115, 131, 148, 165, 175, 187, 209, 225, 237, 255, 276,
    292, 308, 323, 332, 349, 366, 387, 403, 418, 434]),
]

const reading = row(49, 78, [55, 82, 104, 129, 154, 175, 201, 222, 247, 273], 150)
const cursorBlinks = 3
const blinkHalfPeriod = 260

const services = [
  row(421, 461, [63, 89, 111, 128, 138, 161, 182, 205, 231, 251, 268, 283, 305, 341,
    373, 387, 407, 428, 439, 454, 476, 496, 511, 532, 547, 570]),
  row(461, 504, [63, 76, 109, 132, 142, 165, 196, 219, 239, 255, 278, 302, 322, 344, 362, 384, 405, 430]),
  row(504, 545, [63, 86, 107, 118, 128, 151, 175, 206, 227, 254, 280, 301, 321, 341]),
  row(545, 581, [69, 86, 107, 120, 128, 144, 165, 188, 206, 221, 233, 248, 256, 272, 289, 300, 316]),
  row(581, 614, [69, 86, 103, 119, 134, 151, 172, 198, 223, 241, 251, 271]),
  row(614, 647, [69, 86, 112, 119, 131, 151, 174, 181, 197, 216, 238]),
]

const development = column(222, 253, [669, 695, 717, 739, 761, 785, 811])
const writingAndArt = column(191, 221, [669, 695, 717, 739, 766], [120, 120, 480, 120])
const friedRice = column(158, 189, [669, 695, 720])

// 転・蓬・宿・酔 closes the vertical text in four evenly spaced beats.
const terminalClosing = column(124, 155, [669, 695, 717, 739, 766], 300)

const address = [
  row(657, 699, [422, 449, 472, 495, 518, 541, 564, 581, 603, 619], 42),
  row(699, 742, [422, 449, 471, 495, 519, 533, 557, 594], 42),
  row(742, 780, [422, 450, 474, 493, 517, 541, 561, 584, 600], 42),
  row(780, 820, [422, 450, 474, 501], 42),
]

// Start each surname together in both scripts. The cursor then moves to the given name.
const names = [
  {
    kanji: [row(868, 921, [422, 469, 517], 252), row(868, 921, [517, 564, 612], 252)],
    latin: [
      row(971, 993, [367, 351, 341, 328, 315, 302, 284, 275], 72),
      row(971, 993, [465, 448, 438, 433, 420, 406, 396, 384, 367], 63),
    ],
  },
  {
    kanji: [row(921, 970, [467, 517], 252), row(921, 970, [517, 564, 612], 252)],
    latin: [row(993, 1020, [382, 356, 350, 334], 84), row(993, 1020, [465, 447, 440, 425, 411, 398, 382], 84)],
  },
]

/**
 * 各境界に表面の時計上の時刻を割り当てた描画単位。end で最後の区間の表示時間も終わる。
 */
type TimedRun = Run & { times: number[], end: number, dark: boolean }

/**
 * 表面の各文字と罫線の出現時刻を、表面の再生開始からのミリ秒で組み立てる。
 * 裏の見出しを解禁する shopMidpoint と、裏を待たなかった場合のルビ開始時刻 readingStart も返す。
 *
 * @example
 * 「商」が 1528 ms、「會」が 1640 ms に現れるとき、shopMidpoint は 1584 ms。
 */
export function cardTimeline() {
  const runs: TimedRun[] = []

  /**
   * ひと続きの行を runs に追加し、末尾の行間を含む次の開始時刻を返す。
   * 同時に始める和文と欧文には同じ start を渡し、長い方が終わるのを待って次に進む。
   */
  function sequence(lines: Run[], start: number, gap: number, dark = false) {
    for (const line of lines) {
      const times = [start]
      for (let i = 0; i < line.stops.length - 1; i++) {
        const duration = typeof line.step === 'number' ? line.step : line.step[i]
        times.push(times[i] + duration)
      }
      const end = times[times.length - 1]
      runs.push({ ...line, times, end, dark })
      start = end + gap
    }
    return start
  }

  const servicesEnd = sequence(services, 0, 114)
  const headingStart = runs.length
  const headingEnd = sequence(heading, 900, 40)
  // 「商」が出て「會」が出るまでの中間で裏面の見出しを出す。
  const [sho, kai] = runs[headingStart + 1].times
  const shopMidpoint = (sho + kai) / 2
  // 「と」で間を取り、「画」から「炒飯」は短く繋ぐ。
  const writingStart = sequence([development], Math.max(headingEnd, servicesEnd), 90, true)
  const riceStart = sequence([writingAndArt], writingStart, 30, true)
  const closingStart = sequence([friedRice], riceStart, 90, true) + 150
  const contactStart = sequence([terminalClosing], closingStart, 90, true)
  sequence(address, contactStart, 78)
  const firstNameRun = runs.length
  let pairStart = contactStart
  for (const { kanji, latin } of names) {
    for (const i of [0, 1]) {
      const gap = i === 0 ? 0 : 100
      const kanjiEnd = sequence([kanji[i]], pairStart, gap)
      const latinEnd = sequence([latin[i]], pairStart, gap)
      pairStart = Math.max(kanjiEnd, latinEnd)
    }
  }
  // Both scripts must be complete. Do not count the trailing inter-line gap.
  const namesEnd = Math.max(...runs.slice(firstNameRun).map(run => run.end))
  const readingStart = namesEnd + 800
  sequence([reading], readingStart, 0)
  return { runs, shopMidpoint, readingStart }
}

/**
 * 指定時刻の未表示部分だけを紙で覆い、次に文字・罫線・カーソルが変わる時刻を返す。
 * 前回の描画に依存しないため、途中復帰時も同じ時刻の見た目を再現できる。最後の点滅が終わったら Infinity を返す。
 * 同じ画像の近くにある余白を使い、紙の縦の端と「dev」を横切る継ぎ目を保つ。
 */
export function paintCardTyping(
    ctx: CanvasRenderingContext2D, image: HTMLImageElement, runs: TimedRun[], elapsed: number,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  const finalLine = runs[runs.length - 1]
  if (elapsed >= finalLine.end) {
    // The last kana already has a solid caret. Start each blink with the caret off.
    const phase = Math.floor((elapsed - finalLine.end) / blinkHalfPeriod)
    if (phase >= cursorBlinks * 2) {
      return Infinity
    }
    if (phase % 2 === 1) {
      const { stops, from, to } = finalLine
      ctx.fillStyle = '#454938'
      ctx.fillRect(stops[stops.length - 1] - 1, from + 4, 2, to - from - 8)
    }
    return finalLine.end + (phase + 1) * blinkHalfPeriod
  }

  let next = Infinity
  for (const { axis, from, to, stops, times, end, dark, rule } of runs) {
    if (elapsed >= end) {
      continue
    }
    const index = times.findIndex(time => time > elapsed)
    next = Math.min(next, times[index])
    const pos = stops[index]
    const last = stops[stops.length - 1]
    const vertical = axis === 'y'
    const x = vertical ? from : Math.min(pos, last)
    const y = vertical ? pos : from
    const width = vertical ? to - from : Math.abs(pos - last)
    const height = vertical ? last - pos : to - from

    if (width && height) {
      if (dark) {
        ctx.drawImage(image, 80, y, 12, height, x, y, width, height)
      } else if (y >= 650) {
        ctx.drawImage(image, 270, y, 8, height, x, y, width, height)
      } else {
        ctx.drawImage(image, x, y < 200 ? 210 : 320, width, height, x, y, width, height)
      }
    }

    if (index === 0 || rule) {
      continue
    }
    ctx.fillStyle = dark ? '#fffffc' : '#454938'
    if (vertical) {
      ctx.fillRect(from + 4, pos - 1, width - 8, 2)
    }
    else {
      ctx.fillRect(pos - 1, from + 4, 2, height - 8)
    }
  }
  return next
}

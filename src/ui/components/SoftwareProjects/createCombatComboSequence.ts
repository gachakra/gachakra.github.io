import type { AnimationSequence } from 'motion/react'
import type { combatComboSections } from '@/content/software-projects/enumSamples'
import { flashCodeTokens } from './flashCodeTokens'

/**
 * 同時に見せる行のまとまりと、次のまとまりを出すまでの秒数。
 * 発光が終わる前に次の行を見せられるよう、間隔は各演出の長さから独立させる。
 */
type Beat = [rows: HTMLElement | HTMLElement[], interval: number]

/**
 * 技の宣言、判定の分岐、同じ入力に対する三つの得点を順にたどる。
 * Preview のセクション名と行の区切りを使って読み進める単位を決める。
 * 表示枠の寸法はスクロール量に使う。発光する case と得点はコードの意味から選び、枠内に見えるかで絞らない。
 * 起点の Enum 宣言が見つからない場合は null を返す。
 */
export function createCombatComboSequence(
    code: HTMLElement, lineHeight: number, readableHeight: number, maxOffset: number,
): AnimationSequence | null {
  const sequence: AnimationSequence = [
    [code, { y: [0, 0] }, { at: 0, duration: .01 }],
  ]
  const enums = code.querySelector<HTMLElement>('.combat-enums')
  if (!enums) {
    return null
  }

  // 宣言と括弧を同時に出し、両方の Enum で同じ順番の case を一緒に見せる。
  const cases = Array.from(enums.querySelectorAll<HTMLElement>('[data-combat-case]'))
  const classLines = Array.from(code.querySelectorAll<HTMLElement>('.combat-class > .sample-code-line'))
  const policies = Array.from(code.querySelectorAll<HTMLElement>('.combat-policy'))
  const results = Array.from(code.querySelectorAll<HTMLElement>('.combat-results > .sample-code-line'))
  const glow = { textShadow: ['0 0 0px currentColor', '0 0 4px currentColor', '0 0 0px currentColor'] }

  sequence.push([[...cases, ...classLines, ...policies, ...results], { opacity: [0, 0] }, { at: 0, duration: .01 }])
  sequence.push([enums, { opacity: [0, 1] }, { at: 0, duration: .22, ease: 'easeOut' }])
  const names = Array.from(enums.querySelectorAll<HTMLElement>('.sample-code-line > .syntax-type'))
  sequence.push([names, glow, { at: 0, duration: .52, ease: 'easeInOut' }])
  let time = .28
  for (const index of new Set(cases.map(item => item.dataset.combatCase))) {
    const pair = cases.filter(item => item.dataset.combatCase === index)
    sequence.push([pair, { opacity: [0, 1] }, { at: time, duration: .14, ease: 'easeOut' }])
    sequence.push([pair, { y: [3, -2, 0] }, {
      at: time, duration: .25, times: [0, .44, 1], ease: ['easeOut', 'easeInOut'],
    }])
    // 跳ねた頂点で光り、着地後も次の一組へ短く余韻を残す。
    flashCodeTokens(sequence, pair, time, .50)
    time += .27
  }
  time += .31

  const top = code.getBoundingClientRect().top
  let offset = 0
  const section = (name: keyof typeof combatComboSections) =>
      Array.from(code.querySelectorAll<HTMLElement>(`[data-combat-section="${name}"] > .sample-code-line`))
  const bottom = (line: HTMLElement) => line.getBoundingClientRect().bottom - top

  /**
   * 現在の時刻にコードの送りを予約する。次の表示を送りに重ねるか、
   * 着地まで待つかを呼び出し側で選べるよう、時刻は進めない。
   */
  function scrollTo(target: number, duration: number) {
    if (target <= offset) {
      return
    }
    sequence.push([code, { y: [-offset, -target] }, { at: time, duration, ease: 'easeInOut' }])
    offset = target
  }

  /**
   * 一拍分の行に含まれる分岐、技、得点を強調する。
   * 複数行にまたがる分岐も同じ起点から演出し、次の拍までの間隔だけ時刻を進める。
   * 各行に加減速を挟まないよう、この処理からスクロールは行わない。
   */
  function reveal(group: HTMLElement | HTMLElement[], interval: number, duration = .16) {
    const rows = Array.isArray(group) ? group : [group]
    const tokens = (selector: string) => rows.flatMap(row => Array.from(row.querySelectorAll<HTMLElement>(selector)))
    const accents = tokens('.syntax-keyword').filter(token => token.textContent === 'match')
    const actions = tokens('.combat-action')
    const scores = tokens('.syntax-number, .combat-score')
    sequence.push([group, { opacity: [0, 1] }, { at: time, duration, ease: 'easeOut' }])
    if (accents.length) {
      sequence.push([accents, glow, { at: time, duration: interval, ease: 'easeInOut' }])
    }
    // 技の組み合わせが先に光り、同じ分岐の得点へ少し遅れて光が移る。
    flashCodeTokens(sequence, actions, time + .04, .42)
    flashCodeTokens(sequence, scores, time + (actions.length ? .18 : .08), scores[0]?.classList.contains('combat-score') ? .68 : .48)
    time += interval
  }

  /**
   * ひと続きの拍を一度の送りにまとめる。
   * 最後の拍の末尾から送り量を測るため、表示順に並んだ空でない行グループを渡す。
   * 一行なら送りながら表示し、複数行なら下端がフェードを抜けるのを待つ。
   */
  function play(...beats: Beat[]) {
    const last = beats[beats.length - 1][0]
    const end = Array.isArray(last) ? last[last.length - 1] : last
    const target = Math.min(maxOffset, bottom(end) - readableHeight)
    const distance = Math.max(0, target - offset) / lineHeight
    const linesPerSecond = 12
    const duration = Math.min(.62, distance / linesPerSecond)
    scrollTo(target, duration)
    time += duration * (beats.length === 1 ? 1 : .45)
    for (const [group, interval] of beats) {
      reveal(group, interval)
    }
  }

  /**
   * 判定メソッドの共通部分と、メソッドごとに見せ方の異なる分岐を切り分ける。
   * 分岐の境界に使う空行は arms に残す。
   * 各メソッドの先頭は宣言と match、末尾は両方を閉じる二行を想定する。
   */
  function method(name: 'sequenceBonus' | 'combinationBonus' | 'bonus') {
    const [signature, match, ...body] = section(name)
    return { signature, match, arms: body.slice(0, -2), closing: body.slice(-2) }
  }

  const ordered = method('sequenceBonus')
  const unordered = method('combinationBonus')
  const bonus = method('bonus')
  const intro = section('intro')
  scrollTo(Math.min(maxOffset, bottom(ordered.match) - readableHeight), 1.06)
  for (const row of intro) {
    if (row.textContent?.trim()) {
      reveal(row, .2)
    }
    else {
      time += .06
    }
  }
  reveal(ordered.signature, .4)
  reveal(ordered.match, .38)
  play(...ordered.arms.map((row): Beat => [row, .25]))

  play([ordered.closing, .18], [unordered.signature, .18], [unordered.match, .32])

  // それぞれの equalsIgnoringOrder と得点を、空行で区切った一つの分岐として見せる。
  let arm: HTMLElement[] = []
  for (const row of unordered.arms) {
    if (row.textContent?.trim()) {
      arm.push(row)
    }
    else if (arm.length) {
      play([arm, .46])
      arm = []
    }
  }
  play([arm, .25], [unordered.closing, .18])

  play([bonus.signature, .18], [bonus.match, .32], ...bonus.arms.map((row): Beat => [row, .25]))
  play([bonus.closing, .18], [section('classEnd'), .18])
  play(...section('actions').map((row): Beat => [row, .2]))
  play([section('dashFinisher'), .4])

  // 折り返しを含む高さだけ先に送り、各 Policy と最後の得点は静止して見せる。
  for (const policy of policies) {
    const target = Math.min(maxOffset, bottom(policy) - readableHeight)
    if (target > offset) {
      scrollTo(target, .32)
      time += .32
    }
    reveal(policy, 1.2, .18)
  }

  if (maxOffset > offset) {
    scrollTo(maxOffset, .32)
    time += .32
  }
  for (const [index, result] of results.entries()) {
    reveal(result, index === results.length - 1 ? .2 : .4, .2)
  }
  sequence.push([code, { y: [-offset, -offset] }, { at: time, duration: 2 }])
  return sequence
}

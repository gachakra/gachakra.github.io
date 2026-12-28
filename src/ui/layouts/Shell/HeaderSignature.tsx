'use client'

import { useEffect, useRef } from 'react'
import { pageLinks } from '@/contexts/Notonza/pageLinks'
import { NotonzaSignature } from '@/ui/components/NotonzaSignature/NotonzaSignature'

/**
 * 「の」の位置を決める余白と光学補正（CSS px）。
 * 封筒の中心からの持ち上げ、狭い画面での下げ幅・下端の余白、本文との横の間隔に使う。
 */
const footerLift = 5
const mobileDrop = 4
const mobileGap = 16
const marginGap = 4

function centreY(element: Element) {
  const rect = element.getBoundingClientRect()
  return rect.top + rect.height / 2
}

/**
 * 移動区間の外では両端の値を保ち、区間に出入りする瞬間の速度をゼロにする。
 * スクロールを逆に辿っても同じ位置で同じ補正量になる。
 */
function ease(progress: number) {
  const t = Math.min(1, Math.max(0, progress))
  return t * t * (3 - 2 * t)
}

/**
 * 画面左端から本文の手前までにリンクを収めるための横移動と縮小を求める。
 * `progress` が 1 のときに必要な補正をすべて適用し、0 で元の軸と大きさに戻す。
 * 縦の移動量は呼び出し側で決める。
 * 補正が次のフレームの計測に影響しないよう、変形前の幅と位置を使う。下降は止めない。
 *
 * @example
 * 本文左端が 40 px、リンク幅が 48 px のとき、4 px の余白を残すため補正完了時の倍率は 36 / 48 = 0.75。
 */
function fitMargin(
    link: HTMLElement,
    headerLeft: number,
    contentLeft: number,
    progress: number,
) {
  const width = link.offsetWidth
  const centre = headerLeft + link.offsetLeft
  const room = Math.max(0, contentLeft - marginGap)
  const size = Math.min(room, width)
  const shift = Math.min(0, room - size / 2 - centre)
  link.style.setProperty('--signature-shift', shift * progress + 'px')
  link.style.setProperty('--signature-scale', String(1 - (1 - size / width) * progress))
}

/**
 * 二つの上限の差が `blend` 未満の範囲だけ、低い方の値からさらに少し引く。
 * 上限が入れ替わる点でも傾きがつながる。呼び出し側は正の幅を渡す。
 * 見出しに近づくと滑らかに折り返し、どちらの上限も越えないようにする。
 */
function softLimit(value: number, limit: number, blend: number) {
  const overlap = Math.max(0, blend - Math.abs(value - limit))
  return Math.min(value, limit) - overlap * overlap / (4 * blend)
}

/**
 * 端点から `ramp` までの間に、スクロール量に対する移動の割合を 0 から 1 へ上げる。
 * 終点からの残り距離に適用すると、同じ曲線で減速できる。
 */
function glide(distance: number, ramp: number) {
  if (distance < ramp) return distance * distance / (2 * ramp)
  return distance - ramp / 2
}

/**
 * モバイル配置で「の」がヘッダーから下り、再び戻るまでの縦の変位を CSS px で返す。
 * 開始からの距離と画面下端で下降を、終了までの距離と後続要素までの空きで復帰を制限する。
 * 区間外や空きがないときは 0。名刺と作品一覧で別々の区間を渡して使う。
 * 往復で同じ軌道を通り、両端と折り返し付近でだけ減速する。
 */
function mobileTravel(
    passed: number,
    remaining: number,
    bottom: number,
    clearance: number,
    speed: number,
    linkHeight: number,
) {
  if (passed <= 0 || remaining <= 0 || bottom <= 0 || clearance <= 0) return 0

  const blend = Math.min(linkHeight, (passed + remaining) / 4, bottom / 2)
  const down = softLimit(speed * glide(passed, blend), bottom, blend)
  const up = softLimit(1.32 * glide(remaining, blend), clearance, blend / 2)
  return Math.max(0, softLimit(down, up, blend))
}

// Registered CSS lengths resolve to pixels. Older engines may return the
// original unit instead, so fall back to the current viewport in that case.
function pixels(value: string, fallback: number) {
  return value.endsWith('px') ? parseFloat(value) || fallback : fallback
}

/**
 * ヘッダーの「の」を QR ページへのリンクとして表示する。
 * ホバーで回すのは字形のパスだけ。スクロールに追従する位置と大きさはリンク側で管理する。
 * 動きを減らす設定では両方の演出を解除し、リンクとしての操作は残す。
 */
export function HeaderSignature() {
  const linkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const link = linkRef.current
    const curve = link?.querySelector<SVGPathElement>('.header-signature-mark > path')
    if (!link || !curve?.animate) {
      return
    }

    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let rotation: Animation | undefined

    const reset = () => {
      rotation?.cancel()
      rotation = undefined
    }

    /**
     * ホバー中は現在の角度から一周ずつ回し、離れたら最寄りの正立位置へ戻す。
     * 途中で方向を切り替えられるよう、直前のアニメーションを止める前に角度を読む。
     */
    const turn = (repeat: boolean) => {
      const angle = parseFloat(getComputedStyle(curve).rotate) || 0
      const end = repeat ? angle + 360 : Math.round(angle / 360) * 360
      reset()
      rotation = curve.animate({ rotate: [angle + 'deg', end + 'deg'] }, repeat
          ? { duration: 7200, iterations: Infinity }
          : { duration: 480, easing: 'ease-out' })
    }
    const enter = (event: PointerEvent) => {
      if (enabled.matches && event.pointerType !== 'touch') {
        turn(true)
      }
    }
    const leave = () => {
      if (rotation && enabled.matches) {
        turn(false)
      }
    }

    link.addEventListener('pointerenter', enter)
    link.addEventListener('pointerleave', leave)
    link.addEventListener('pointercancel', reset)
    enabled.addEventListener('change', reset)
    window.addEventListener('pagehide', reset)
    return () => {
      link.removeEventListener('pointerenter', enter)
      link.removeEventListener('pointerleave', leave)
      link.removeEventListener('pointercancel', reset)
      enabled.removeEventListener('change', reset)
      window.removeEventListener('pagehide', reset)
      reset()
    }
  }, [])

  useEffect(() => {
    const link = linkRef.current
    const header = link?.closest('header')
    if (!link || !header) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)')
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    const english = header.querySelector('.language-switch [lang="en"]')
    const card = document.querySelector('.business-card .images img')
    const social = document.querySelector('.card-social .icon-list')
    const about = document.querySelector('.about-me h2')
    const gallery = document.querySelector('.some-doodle-works .mm-columns')
    const projects = document.querySelector('.software-projects')
    const colophon = document.querySelector('.about-website')
    const viewport = window.visualViewport
    const contact = document.querySelector('.contact-mail')
    const ruleLabel = document.querySelector('.footer-social-title')
    let frame = 0

    /**
     * 現在のスクロール位置と各要素の実測値から、そのフレームの配置を決める。
     * 狭い画面やタッチ主体の環境では縦の移動とヘッダー内の補正を分ける。
     * デスクトップ配置では作品一覧が画面に入り始めると加速し、配置済みの封筒を終点の基準にする。
     * 先頭に戻ったときはインラインの補正をすべて外し、初期配置を CSS に委ねる。
     */
    const update = () => {
      frame = 0
      const scroll = Math.max(0, window.scrollY)
      if (reduced.matches || !scroll) {
        link.style.removeProperty('--signature-drop')
        link.style.removeProperty('--signature-travel')
        link.style.removeProperty('--signature-shift')
        link.style.removeProperty('--signature-scale')
        return
      }

      const bar = header.getBoundingClientRect()
      const root = document.documentElement
      const remaining = Math.max(0, root.scrollHeight - root.clientHeight - scroll)

      if (narrow.matches) {
        // The browser bars move independently of the page on phones. Use
        // the smaller height for clearance and the larger one for the last
        // reachable scroll position, so neither leg changes as the bars move.
        const style = getComputedStyle(link)
        const small = pixels(style.getPropertyValue('--signature-small-height'), root.clientHeight)
        const large = pixels(style.getPropertyValue('--signature-large-height'), root.clientHeight)
        const linkHeight = link.offsetHeight
        const height = Math.min(small, viewport?.height ?? root.clientHeight)
        const bottom = height - linkHeight - mobileGap
        const aboutTop = about?.getBoundingClientRect().top ?? 0
        let travel = 0
        let margin = root.clientWidth
        if (card && aboutTop > bar.bottom) {
          const icons = social?.getBoundingClientRect()
          margin = Math.min(card.getBoundingClientRect().left, icons?.left ?? root.clientWidth)
          // The link already extends below the visible ink of the signature.
          const clearance = aboutTop - linkHeight - 4
          travel = mobileTravel(scroll, aboutTop - bar.bottom, bottom, clearance, .94, linkHeight)
        } else if (gallery && colophon) {
          const passed = bar.bottom - gallery.getBoundingClientRect().top
          const toEnd = root.scrollHeight - large - scroll
          const clearance = colophon.getBoundingClientRect().top - linkHeight - mobileGap
          travel = mobileTravel(passed, toEnd, bottom, clearance, 1.3, linkHeight)
        }
        // On narrow desktop windows the cards can leave a much wider gutter.
        // Let EN guide the mark left as the small rz reaches its top corner.
        if (mouse.matches && english && travel > 0) {
          const button = english.getBoundingClientRect()
          if (button.height > 0) {
            const hit = button.top - bar.top - button.height
            const push = ease((travel - hit) / (button.height / 2))
            const edge = bar.left + link.offsetLeft + link.offsetWidth / 2 + marginGap
            margin = Math.min(margin, edge + (button.left - edge) * push)
          }
        }
        fitMargin(link, bar.left, margin, ease(travel / Math.max(1, bar.height - linkHeight)))
        // Add headroom as the header crosses the 12px top padding on phones.
        link.style.setProperty('--signature-drop', mobileDrop * ease(scroll / 12) + 'px')
        link.style.setProperty('--signature-travel', travel + 'px')
        return
      }

      link.style.removeProperty('--signature-travel')
      // The desktop anchor is the mark's centre before the scroll transform.
      const origin = bar.top + link.offsetTop
      const atHeader = origin + Math.min(scroll, 20)
      let y = atHeader

      if (gallery && contact?.classList.contains('is-positioned') && ruleLabel) {
        // Start immediately. Blend in the faster leg when the sheep enters
        // from below, keeping the velocity continuous across that boundary.
        const approach = .30 * scroll / (scroll + remaining)
        const passed = Math.max(0, Math.min(scroll, root.clientHeight - gallery.getBoundingClientRect().top))
        const acceleration = passed > 0 ? ease(passed / (passed + remaining)) : 0
        const progress = approach + (1 - approach) * acceleration
        const envelope = centreY(contact)
        const line = centreY(ruleLabel) - remaining
        const stop = Math.min(envelope, Math.max(envelope - remaining, line))
        y += (stop - footerLift - atHeader) * progress
      }

      // Slide into the available gutter before the project text reaches the
      // mark, then regain the gallery axis once the links have passed.
      if (projects) {
        const section = projects.getBoundingClientRect()
        // 中心がセクション内なら負、外なら近い方の端までの距離。接近中から余白へ寄せる。
        const gap = Math.max(section.top - y, y - section.bottom)
        const contentLeft = section.left + parseFloat(getComputedStyle(projects).paddingLeft)
        fitMargin(link, bar.left, contentLeft, ease(1.5 - gap / link.offsetHeight))
      } else {
        link.style.removeProperty('--signature-shift')
        link.style.removeProperty('--signature-scale')
      }
      link.style.setProperty('--signature-drop', (y - origin) + 'px')
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    // The contact can dock after our scroll callback. Its existing position is
    // the source of truth, even when a font, language or viewport change moves it.
    const mail = new MutationObserver(schedule)
    if (contact) mail.observe(contact, { attributes: true, attributeFilter: ['style', 'class'] })

    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    resize.observe(header)
    if (card) resize.observe(card)
    if (about) resize.observe(about)
    if (gallery) resize.observe(gallery)
    if (colophon) resize.observe(colophon)

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('pageshow', schedule)
    window.addEventListener('resize', schedule)
    viewport?.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    narrow.addEventListener('change', schedule)
    mouse.addEventListener('change', schedule)

    return () => {
      cancelAnimationFrame(frame)
      mail.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('pageshow', schedule)
      window.removeEventListener('resize', schedule)
      viewport?.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      narrow.removeEventListener('change', schedule)
      mouse.removeEventListener('change', schedule)
    }
  }, [])

  return (
      <a className="header-signature"
         href={pageLinks.qr}
         ref={linkRef}
         aria-label="QR Code"
      >
        <NotonzaSignature variant="header"/>
      </a>
  )
}

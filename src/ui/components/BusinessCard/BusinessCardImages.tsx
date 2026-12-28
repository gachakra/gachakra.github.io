'use client'

import { useEffect, useRef } from 'react'
import { ImageViewer } from '@/ui/widgets/ImageViewer/ImageViewer'
import { cardTimeline, paintCardTyping } from './businessCardTyping'
import { desktopCardQuery, mobileStartDistance } from './cardScroll'
import { createCardPlaybackProgress } from './cardPlaybackProgress'
import type { CardPlaybackProgress, CardPosition } from './cardPlaybackProgress'
import { prepareCardHop } from './prepareCardHop'
import { createStackReveal } from './createStackReveal'
import type { RevealClock } from './createStackReveal'

const idleDelay = 3500
// 裏面は開始直前まで印刷面を見せる。わずかな逆スクロールでは再生を止めない。
const backStartRatio = .21
const backPauseRatio = .20

/**
 * PC 条件を満たさないとき、裏面が固定ヘッダーより下にどれだけ見えているかを画像の高さに対して測る。
 * 開始・再開は 21%、再生中は 20% まで許容する。拡大時にも到達できるよう、必要量は表示可能な高さの 98% を上限とする。
 */
function canWatchBack(image: HTMLImageElement, header: Element | null, playing: boolean) {
  const rect = image.getBoundingClientRect()
  const viewport = window.visualViewport
  const top = viewport?.offsetTop ?? 0
  const bottom = top + (viewport?.height ?? window.innerHeight)
  const usableTop = Math.max(top, header?.getBoundingClientRect().bottom ?? 0)
  const available = bottom - usableTop
  const visible = Math.min(rect.bottom, bottom) - Math.max(rect.top, usableTop)
  const required = rect.height * (playing ? backPauseRatio : backStartRatio)
  return available > 0 && rect.height > 0 && visible >= Math.min(required, available * .98)
}

/**
 * 印刷面の原寸と、拡大表示用の画像や演出用のマスクとの差を面ごとに持つ。
 * 原寸は読み込み後に文字とマスクの座標が合うかを確かめる基準にも使う。
 */
const artwork = {
  front: {
    name: 'business-card-front-v20', width: 640, height: 1055, alt: '名刺表 / Business card front',
    fullSrc: '/image/business-card/business-card-front-v20-full.webp', mask: undefined,
  },
  // Reuse the original for zoom. A second downsampling pass loses detail
  // in the small QR marks at the desktop card width.
  back: {
    name: 'business-card-back-v8-1', width: 1242, height: 2048, alt: '名刺裏 / Business card back',
    fullSrc: undefined, mask: { width: 768, height: 1266 },
  },
}

/**
 * 面の再生開始からの経過時間をミリ秒で受け取り、同じ時計で次に描く時刻を返す。
 * 'wait' は相手の合図待ち、Infinity は描画の完了を表す。
 */
type Painter = (elapsed: number) => number | 'wait'

/**
 * 名刺の片面に、独立して一時停止できる時計と Canvas の描画処理を持たせる。
 * 開始位置は保存値から引き継ぎ、完了時はマスクを取り除いて元の印刷面を見せる。
 */
function createPlayback(
    image: HTMLImageElement,
    position: CardPosition,
    createPainter: (ctx: CanvasRenderingContext2D) => Painter,
    onFinish: () => void,
) {
  const layer = image.nextElementSibling as HTMLCanvasElement
  const ctx = layer.getContext('2d')
  let paint: Painter | undefined
  let timer: number | undefined
  let elapsed = typeof position === 'number' ? position : 0
  let origin = 0
  let playing = false
  let finished = position === 'done'
  let waiting = false

  const finish = () => {
    if (finished) {
      return
    }
    window.clearTimeout(timer)
    finished = true
    playing = false
    if (ctx && paint) {
      ctx.clearRect(0, 0, layer.width, layer.height)
    }
    onFinish()
  }

  /**
   * 次の表示変化までタイマーを一つだけ予約する。合図待ちではタイマーを張らず、
   * 時計は進めたまま、相手からの wake または一時停止後の再開で条件を判定し直す。
   */
  const tick = () => {
    if (!playing || !paint) {
      return
    }
    const next = paint(performance.now() - origin)
    // Leave the clock pausable by hover and zoom without polling for a cue.
    waiting = next === 'wait'
    if (next === 'wait') {
      return
    }
    if (Number.isFinite(next)) {
      timer = window.setTimeout(tick, Math.ceil(origin + next - performance.now()))
    }
    else {
      finish()
    }
  }

  return {
    image,
    visible: false,
    pausedByHover: false,
    uncoveredByClose: false,
    get started() { return !!paint || position !== null },

    /**
     * 両面を同じ時刻で記録するための読み取り。表面のルビ待ちの補正は呼び出し側が行う。
     */
    positionAt(now: number): CardPosition {
      if (finished) {
        return 'done'
      }
      if (playing) {
        return now - origin
      }
      return this.started ? elapsed : null
    },
    get finished() { return finished },
    get playing() { return playing },
    get ready() {
      return image.naturalWidth === Number(image.getAttribute('width')) &&
          image.naturalHeight === Number(image.getAttribute('height'))
    },
    play(now: number) {
      if (finished || playing || this.pausedByHover || !this.visible || !this.ready) {
        return
      }
      if (!ctx) {
        finish()
        return
      }
      paint ??= createPainter(ctx)
      origin = now - elapsed
      playing = true
      tick()
    },

    /**
     * 相手の合図を待っているときだけ再判定する。ホバーなどで一時停止中なら tick は描画せずに戻る。
     */
    wake() {
      if (waiting) {
        tick()
      }
    },
    pause() {
      if (!playing) {
        return
      }
      window.clearTimeout(timer)
      elapsed = performance.now() - origin
      playing = false
    },
    finish,
  }
}

/**
 * 名刺の開始操作を受け取り、表裏の時計と履歴復元を管理する。
 * PC で表に合わせて裏を始めるときは、次の三つの合図で描画順を保つ。
 *
 * - 表 → 裏。「商」と「會」の中間で裏面の見出しを始められるようにする。
 * - 裏 → 表。上段の QR ② が遅れていれば、ルビの手前で待っている表面を起こす。
 * - 表 → 裏。表面の完了で下段の QR ③④ を表示できるようにする。
 *
 * PC 条件を満たさない場合や、表より先に開始した裏面では、表の合図を待たずに進む。
 */
function observeCardPlayback(cards: HTMLDivElement, reduced: MediaQueryList) {
  const progress = createCardPlaybackProgress()

  /**
   * 一回分の監視を組み立てる。両面が完了済みの場合や動きを抑える設定では、印刷面をそのまま残す。
   */
  const start = (saved?: CardPlaybackProgress, restored = false) => {
    if (reduced.matches || (saved?.front === 'done' && saved.back === 'done')) {
      return
    }

    const desktop = matchMedia(desktopCardQuery)
    const hover = matchMedia('(hover: hover) and (pointer: fine)')
    const [frontImage, backImage] = cards.querySelectorAll('img')
    const reveal: RevealClock = { ...saved?.reveal }
    let headingsReady = reveal.origin !== undefined
    let secondCodeVisible = saved?.secondCodeVisible ?? false
    let heldSince: number | undefined
    let extraWait = 0

    /**
     * 表面の時計上で見出しの合図とルビ前の停止位置を判定する。
     * QR ② を待った分だけ以降の描画を遅らせ、待ち時間がルビの再生時間に食い込むのを防ぐ。
     *
     * @example
     * 裏面のホバーで QR ② が遅れた場合、表はルビの 220 ms 手前で待つ。
     * QR ② の表示で待機を解き、表の再生がさらに 220 ms 進むと最初の仮名が現れる。
     */
    const front = createPlayback(frontImage, saved?.front ?? null, ctx => {
      const { runs, shopMidpoint: cue, readingStart } = cardTimeline()
      // Keep the ruby on the front's clock. If a hover stalls the second
      // QR, still leave 220 ms between that code and the first kana.
      const readingGate = readingStart - 220
      return time => {
        // 裏をホバーで止めたまま離れた場合も、ルビ待ちに入る前に見出しを解禁する。
        if (time >= cue && !headingsReady) {
          headingsReady = true
          back.wake()
        }
        const waiting = desktop.matches && !secondCodeVisible && back.started && !back.finished
        if (waiting && time >= readingGate) {
          paintCardTyping(ctx, frontImage, runs, readingGate)
          heldSince = readingGate
          return 'wait'
        }
        if (heldSince !== undefined) {
          extraWait = time - heldSince
          heldSince = undefined
        }
        const next = extraWait + paintCardTyping(ctx, frontImage, runs, time - extraWait)
        if (time < cue) {
          return Math.min(next, cue)
        }
        return waiting ? Math.min(next, readingGate) : next
      }
    }, () => onFinish(back))

    /**
     * 裏面の描画側に、表の進み具合に応じて表示できる範囲を伝える。
     * 裏を単独で始めた場合は、後から表が始まっても途中で表待ちに切り替えない。
     */
    const back = createPlayback(backImage, saved?.back ?? null, ctx => {
      const independent = !desktop.matches || !front.started
      return createStackReveal(ctx, backImage, () => {
        if (independent || !desktop.matches || front.finished) {
          return 'free'
        }
        return headingsReady ? 'headings' : 'typing'
      }, {
        stacked: !desktop.matches,
        clock: reveal,
        onSecondCode() {
          secondCodeVisible = true
          front.wake()
        },
      })
    }, () => onFinish(front))
    const sides = [front, back]
    const events = new AbortController()
    const { signal } = events

    /**
     * 一方の完了で他方の待機条件を見直す。両面が終わったときだけ全体の完了を保存し、
     * 監視の解除に伴うマスクの片付けは再生完了に数えない。
     */
    function onFinish(other: ReturnType<typeof createPlayback>) {
      if (signal.aborted) {
        return
      }
      if (other.finished) {
        progress.save({ front: 'done', back: 'done', reveal: {}, secondCodeVisible: true }, true)
      }
      else {
        other.wake()
      }
    }

    const origin = performance.getEntriesByName('card-scroll-origin', 'mark')[0] as PerformanceMark | undefined
    const initialY = origin?.detail ?? Math.max(0, window.scrollY)
    const header = document.querySelector<HTMLElement>('.container > .site-header')
    let backInView = false
    let departed = false
    let timer: number | undefined
    let deadline: number | undefined
    const viewerOpen = () => !!document.querySelector('body > .enlarged-img')
    let enlarged = viewerOpen()
    const earlyScroll = performance.getEntriesByName('card-early-scroll', 'mark').length > 0
    const started = saved && (saved.front !== null || saved.back !== null)
    let requested = started || earlyScroll || performance.getEntriesByName('card-early-hover', 'mark').length > 0

    // 初回スクロールの前に配置しておく。先に再生が始まる場合は固定を解除する。
    const release = desktop.matches && !requested && !enlarged && initialY === 0
        ? prepareCardHop(cards, header)
        : undefined

    const suspend = () => {
      release?.()
      window.clearTimeout(timer)
      sides.forEach(side => side.pause())
    }

    /**
     * 画面を離れる時点の両面の位置と同期に必要な合図を一組で記録する。
     * ルビの直前で待っている間に移動した場合は、その停止位置から再判定できるようにする。
     * navigate はキャンセルされ得るため、両面の時計を止めずに同じ時刻で読み取る。
     */
    const record = (history: boolean) => {
      if (front.finished && back.finished) {
        return
      }
      // ルビ待ちの時間は表面の進行に含めない。裏面は表とは別の時計で動く。
      const now = performance.now()
      const position = front.positionAt(now)
      progress.save({
        front: typeof position === 'number' ? heldSince ?? position - extraWait : position,
        back: back.positionAt(now),
        reveal: { ...reveal },
        secondCodeVisible,
      }, history)
    }

    progress.onDeparture(() => record(true), signal)
    const leave = () => {
      suspend()
      record(false)
    }

    /**
     * 開始の合図が届いていても、実際に表示できる面だけを進める。
     * PC では未完了の面の画像がそろうのを待つ。スマホでは裏面が見えなくなっても完了にせず、一時停止する。
     * 開始の合図は一度だけ共有し、ホバーや拡大表示からの再開では各面の時計を使う。
     */
    const update = () => {
      // 履歴復元では pageshow より先に visible になる。古い時計を再開しない。
      if (departed) {
        return
      }

      // Recheck the current geometry even if the start signal (scroll,
      // idle or return from zoom) preceded the next observer callback.
      if (!desktop.matches && !back.finished) {
        back.visible = canWatchBack(backImage, header, back.playing)
        if (!back.visible) {
          back.pause()
        }
      }
      if (enlarged || document.hidden || !sides.some(side => side.visible && side.ready && !side.finished)) {
        return
      }
      const now = performance.now()
      window.clearTimeout(timer)
      if (!requested) {
        const firstView = restored ? undefined : performance.getEntriesByName('card-first-view', 'mark')[0]
        deadline ??= (firstView?.startTime ?? now) + idleDelay
        if (deadline > now) {
          timer = window.setTimeout(requestStart, Math.ceil(deadline - now))
          return
        }
        release?.()
        requested = true
      }
      if (desktop.matches && sides.some(side => !side.ready && !side.finished)) {
        return
      }
      front.play(now)
      back.play(now)
    }

    const requestStart = () => {
      if (enlarged || document.hidden) {
        return
      }
      release?.()
      requested = true
      update()
    }

    const viewer = new MutationObserver(() => {
      const open = viewerOpen()
      if (open === enlarged) {
        return
      }
      enlarged = open
      if (enlarged) {
        sides.forEach(side => { side.pausedByHover = false })
        suspend()
      } else {
        requestStart()
      }
    })

    const viewport = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const side = entry.target === front.image ? front : back
        if (side === back) {
          backInView = entry.isIntersecting
          if (!desktop.matches) {
            // Keep the reverse's clock and mask when the reader scrolls away.
            continue
          }
        }
        if (!entry.isIntersecting && side.started) {
          side.finish()
          viewport.unobserve(side.image)
        }
        side.visible = entry.isIntersecting && (side.visible || entry.intersectionRatio >= .25)
      }
      update()
    }, { threshold: [0, .25, backPauseRatio, backStartRatio] })

    // IntersectionObserver includes the sticky header and cannot track
    // the space left by a changing mobile toolbar on its own.
    const checkReverse = () => {
      if (!desktop.matches && backInView && !back.finished) {
        update()
      }
    }
    const passive = { passive: true, signal }
    window.addEventListener('scroll', checkReverse, passive)
    window.addEventListener('resize', checkReverse, passive)
    window.visualViewport?.addEventListener('resize', checkReverse, passive)
    window.visualViewport?.addEventListener('scroll', checkReverse, passive)

    const firstScroll = () => {
      const dy = Math.max(0, window.scrollY) - initialY
      if (Math.abs(dy) < (desktop.matches ? 1 : mobileStartDistance) || enlarged || document.hidden) {
        return
      }
      window.removeEventListener('scroll', firstScroll)
      requested = true
      update()
    }
    if (!earlyScroll) {
      window.addEventListener('scroll', firstScroll, { passive: true, signal })
    }

    // Closing the zoom can expose a card under a stationary cursor.
    document.addEventListener('click', event => {
      if (!(event.target instanceof Element) || !event.target.closest('.enlarged-img')) {
        return
      }
      const target = document.elementFromPoint(event.clientX, event.clientY)
      sides.forEach(side => { side.uncoveredByClose = hover.matches && target === side.image })
    }, { signal })

    viewer.observe(document.body, { childList: true })
    for (const side of sides) {
      const { image } = side
      viewport.observe(image)
      image.addEventListener('load', update, { signal })
      const unavailable = () => {
        side.finish()
        update()
      }
      image.addEventListener('error', unavailable, { signal })
      if (image.complete && !side.ready) {
        unavailable()
      }
      image.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || !hover.matches || enlarged || side.uncoveredByClose) {
          return
        }
        if (!requested) {
          requestStart()
        }
        else if (side.playing) {
          side.pausedByHover = true
          side.pause()
        }
      }, { signal })
      const endHover = (event: PointerEvent | MediaQueryListEvent) => {
        if ('pointerType' in event && event.pointerType !== 'mouse') {
          return
        }
        side.uncoveredByClose = false
        if (!side.pausedByHover) {
          return
        }
        side.pausedByHover = false
        update()
      }
      image.addEventListener('pointerleave', endHover, { signal })
      image.addEventListener('pointercancel', endHover, { signal })
      hover.addEventListener('change', endHover, { signal })
    }
    const finish = () => {
      release?.()
      window.clearTimeout(timer)
      events.abort()
      viewport.disconnect()
      viewer.disconnect()
      back.finish()
      front.finish()
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        leave()
      }
      else {
        update()
      }
    }, { signal })
    reduced.addEventListener('change', finish, { signal })
    desktop.addEventListener('change', () => {
      release?.()
      update()
      front.wake()
      back.wake()
    }, { signal })
    window.addEventListener('pagehide', () => {
      departed = true
      leave()
    }, { signal })
    return finish
  }

  let stop = start(progress.initial)

  /**
   * 履歴キャッシュから復帰した文書の監視を最新の保存位置で組み直す。
   * 同じ文書内での先頭への移動や、通常の新規読み込みでは呼び直さない。
   */
  const restore = (event: PageTransitionEvent) => {
    // 別のトップページで再生が進んだ後に古い文書へ戻っても巻き戻さない。
    if (event.persisted) {
      const latest = progress.restore()
      if (latest) {
        stop?.()
        stop = start(latest, true)
      }
    }
  }
  window.addEventListener('pageshow', restore)
  return () => {
    window.removeEventListener('pageshow', restore)
    stop?.()
  }
}

/**
 * 表裏の画像を静的に出力し、ブラウザで再生の準備が整ったら初期の操作記録を引き継ぐ。
 * 各画像の直後の Canvas だけを描き替えるため、拡大用の画像や代替テキストは再生位置に依存しない。
 */
export function BusinessCardImages() {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.dispatchEvent(new Event('card-playback-ready'))
    const cards = container.current
    if (!cards || !window.IntersectionObserver || !window.CanvasRenderingContext2D) {
      return
    }

    // トップ内の屋号は文書を読み直さず先頭へ。別タブなどの操作はリンクに任せる。
    const title = document.querySelector<HTMLAnchorElement>('.site-title-link')
    const toTop = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || title?.origin !== location.origin || title.pathname !== '/' ||
          (title.target && title.target !== '_self') || title.hasAttribute('download')) {
        return
      }
      event.preventDefault()
      window.scrollTo(0, 0)
    }
    title?.addEventListener('click', toTop)
    const stop = observeCardPlayback(cards, matchMedia('(prefers-reduced-motion: reduce)'))
    return () => {
      title?.removeEventListener('click', toTop)
      stop()
    }
  }, [])

  return (
      <div className="images" ref={container}>
        {Object.entries(artwork).map(([side, { name, width, height, alt, fullSrc, mask }]) => (
            <span key={name} className="image-preview">
              <img src={`/image/business-card/${name}.webp`}
                   data-card-side={side}
                   data-full-src={fullSrc}
                   width={width}
                   height={height}
                   className="zoomable"
                   alt={alt}
              />
              <canvas className="card-typing" width={mask?.width ?? width}
                      height={mask?.height ?? height} aria-hidden="true"/>
            </span>
        ))}
        <ImageViewer container={container} kind="card"/>
      </div>
  )
}

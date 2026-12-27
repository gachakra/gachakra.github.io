'use client'

import { useEffect, useRef } from 'react'
import { cardTimeline, paintCardTyping } from './businessCardTyping'
import { createStackReveal } from './createStackReveal'

const idleDelay = 3500
// The first QR starts at 32% of the artwork. Begin just before it enters
// and tolerate a small reverse swipe without stopping mid-heading.
const backStartRatio = .30
const backPauseRatio = .20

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

// The page continues scrolling normally. Keep the two sides together for a
// short beat, then release only the distance the visitor actually scrolled.
function holdCards(cards: HTMLElement, startY: number) {
  const start = performance.now()
  const hold = 100
  const catchUp = 180
  let frame = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    cards.style.removeProperty('translate')
  }
  const follow = () => {
    const elapsed = performance.now() - start
    const distance = Math.max(0, window.scrollY - startY)
    if (!distance || elapsed >= hold + catchUp) {
      stop()
      return
    }
    // A slow swipe can begin with only one or two pixels of movement.
    const t = Math.max(0, (elapsed - hold) / catchUp)
    const remaining = 1 - t * t * (3 - 2 * t)
    cards.style.translate = `0 ${Math.min(distance, 28) * remaining}px`
    frame = requestAnimationFrame(follow)
  }
  follow()
  return stop
}

type Painter = (elapsed: number) => number | 'wait'

function createPlayback(
    image: HTMLImageElement, createPainter: (ctx: CanvasRenderingContext2D) => Painter,
    onFinish?: () => void,
) {
  const layer = image.nextElementSibling as HTMLCanvasElement
  const ctx = layer.getContext('2d')
  let paint: Painter | undefined
  let timer: number | undefined
  let elapsed = 0
  let origin = 0
  let playing = false
  let finished = false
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
    onFinish?.()
  }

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
    get started() { return !!paint },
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

export function BusinessCardImages() {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.dispatchEvent(new Event('card-playback-ready'))
    const cards = container.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (!cards || reduced.matches || !window.IntersectionObserver || !window.CanvasRenderingContext2D) {
      return
    }

    const stacked = matchMedia('(max-width: 768px)')
    const hover = matchMedia('(hover: hover) and (pointer: fine)')
    const [frontImage, backImage] = cards.querySelectorAll('img')
    let headingsReady = false
    let secondCodeVisible = false
    const front = createPlayback(frontImage, ctx => {
      const { runs, shopMidpoint: cue, readingStart } = cardTimeline()
      // Keep the ruby on the front's clock. If a hover stalls the second
      // QR, still leave 220 ms between that code and the first kana.
      const readingGate = readingStart - 220
      let heldSince: number | undefined
      let extraWait = 0
      return time => {
        const waiting = !stacked.matches && !secondCodeVisible && back.started && !back.finished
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
        if (!headingsReady) {
          headingsReady = true
          back.wake()
        }
        return waiting ? Math.min(next, readingGate) : next
      }
    }, () => back.wake())
    const back = createPlayback(backImage, ctx => {
      const independent = stacked.matches || !front.started
      return createStackReveal(ctx, backImage, () => {
        if (independent || stacked.matches || front.finished) {
          return 'free'
        }
        return headingsReady ? 'headings' : 'typing'
      }, {
        stacked: stacked.matches,
        onSecondCode() {
          secondCodeVisible = true
          front.wake()
        },
      })
    }, () => front.wake())
    const sides = [front, back]
    const events = new AbortController()
    const { signal } = events
    const initialY = Math.max(0, window.scrollY)
    const header = document.querySelector('.container > .site-header')
    let backInView = false
    let release: (() => void) | undefined
    let timer: number | undefined
    let deadline: number | undefined
    const viewerOpen = () => !!document.querySelector('body > .enlarged-img')
    let enlarged = viewerOpen()
    const earlyScroll = performance.getEntriesByName('card-early-scroll', 'mark').length > 0
    let requested = earlyScroll || performance.getEntriesByName('card-early-hover', 'mark').length > 0

    const suspend = () => {
      release?.()
      window.clearTimeout(timer)
      sides.forEach(side => side.pause())
    }

    // One start signal for the pair. Each face retains its own clock for
    // hovering, scrolling into view on a phone and resuming after zoom.
    const update = () => {
      // Recheck the current geometry even if the start signal (scroll,
      // idle or return from zoom) preceded the next observer callback.
      if (stacked.matches && !back.finished) {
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
        const firstView = performance.getEntriesByName('card-first-view', 'mark')[0]
        deadline ??= (firstView?.startTime ?? now) + idleDelay
        if (deadline > now) {
          timer = window.setTimeout(requestStart, Math.ceil(deadline - now))
          return
        }
        requested = true
      }
      if (!stacked.matches && sides.some(side => !side.ready && !side.finished)) {
        return
      }
      front.play(now)
      back.play(now)
    }

    const requestStart = () => {
      if (enlarged || document.hidden) {
        return
      }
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
          if (stacked.matches) {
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
      if (stacked.matches && backInView && !back.finished) {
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
      if (Math.abs(dy) < 1 || enlarged || document.hidden) {
        return
      }
      window.removeEventListener('scroll', firstScroll)
      if (front.visible && !front.finished && dy > 0 && dy < window.innerHeight / 2) {
        release = holdCards(cards, initialY)
      }
      requestStart()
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
        suspend()
      }
      else {
        update()
      }
    }, { signal })
    reduced.addEventListener('change', finish, { signal })
    stacked.addEventListener('change', () => {
      update()
      front.wake()
      back.wake()
    }, { signal })
    window.addEventListener('pagehide', suspend, { signal })
    window.addEventListener('pageshow', update, { signal })
    return finish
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
      </div>
  )
}

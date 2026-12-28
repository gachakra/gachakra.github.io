'use client'

import { useEffect, useRef } from 'react'
import { artworks } from '@/content/artworks/artworks'
import { ImageViewer } from '@/ui/widgets/ImageViewer/ImageViewer'
import { bindArtworkTitles } from './bindArtworkTitles'

/**
 * 作品の外枠が画面に入ったと判定する面積の割合。
 * モバイルでは作品ごとに判定し、デスクトップでは一作が条件を満たすと全作品の待ち時間を数え始める。
 */
const mobileThreshold = .15
const desktopThreshold = .40
// 生成される画像一覧の順（羊、猿、兎、龍）。両端の羊と龍を一緒に浮かせる。
const desktopDelaysMs = [120, 540, 800, 120] as const

/**
 * 開始位置を本来の位置より `rise` px 下げ、透明な状態から浮き上がる軌跡を作る。
 * 時間や開始の遅れは作品ごとに決められるよう、ここでは進行割合だけを使う。
 */
function entranceFrames(rise: number) {
  const smooth = (t: number) => t * t * (3 - 2 * t)

  // 色が乗るよりわずかに先に絵が浮き上がる。
  return Array.from({ length: 61 }, (_, i) => {
    const progress = i / 60
    return {
      opacity      : smooth(progress ** .94),
      transform    : `translateY(${rise * (1 - smooth(progress ** .93))}px)`,
      pointerEvents: i === 0 ? 'none' : 'auto',
    }
  })
}

/**
 * 作品一覧を描画し、作品名の表示と初回の浮き上がりを別々に管理する。
 * 拡大操作はこの一覧に結び付けた ImageViewer が受け持つ。
 * 登場演出を使えない環境でも作品名の操作は独立して利用できる。
 */
export function ArtworkGallery() {
  const columns = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (columns.current) {
      return bindArtworkTitles(columns.current)
    }
  }, [])

  useEffect(() => {
    const gallery = columns.current
    if (!gallery || !window.IntersectionObserver || !Element.prototype.animate) {
      return
    }

    const mobile = window.matchMedia(
        '(max-width: 768px) and (hover: none) and (pointer: coarse) and (prefers-reduced-motion: no-preference)'
    )
    const desktop = window.matchMedia(
        '(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    )
    const remaining = new Set(gallery.querySelectorAll('.mm-columns__item'))
    const animations = new Map<Element, Animation>()

    /**
     * 一度登場を始めた作品は、スクロールで画面外に出ても次の登場を予約しない。
     */
    function reveal(item: Element) {
      observer.unobserve(item)
      remaining.delete(item)
      animations.get(item)?.play()
    }

    // 移動する画像ではなく、固定された外枠で表示割合を測る。
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !remaining.has(entry.target)) {
          continue
        }
        // Keep the artwork reachable even in a very short or wide window.
        const threshold = desktop.matches ? desktopThreshold : mobileThreshold
        const canReach = entry.boundingClientRect.height * threshold <= (entry.rootBounds?.height ?? window.innerHeight)
        if (canReach && entry.intersectionRatio < threshold) {
          continue
        }
        // 同じ時点を起点に、羊と龍、猿、兎の順に浮かせる。
        if (desktop.matches) {
          remaining.forEach(reveal)
          return
        }
        reveal(entry.target)
      }
    }, { threshold: [0, mobileThreshold, desktopThreshold] })

    /**
     * フォーカスを受けた作品は、登場待ちでも再生中でも直ちに通常表示に戻す。
     * 見えていない画像に対してキーボード操作が始まるのを防ぐ。
     */
    function showFocusedArtwork(event: FocusEvent) {
      const item = event.target instanceof HTMLImageElement && event.target.closest('.mm-columns__item')
      if (item) {
        observer.unobserve(item)
        remaining.delete(item)
        animations.get(item)?.cancel()
        animations.delete(item)
      }
    }

    function clear() {
      observer.disconnect()
      animations.forEach(animation => animation.cancel())
      animations.clear()
    }

    /**
     * 画面幅・入力環境・動きの設定に合わせ、まだ登場していない作品だけを予約し直す。
     * 監視とアニメーションを解除しても、登場済みの作品は `remaining` に戻さない。
     */
    const sync = () => {
      clear()
      if (!mobile.matches && !desktop.matches) {
        return
      }

      if (desktop.matches && gallery.getBoundingClientRect().top < window.innerHeight) {
        remaining.clear()
        return
      }

      const frames = entranceFrames(16)
      const trailingFrames = desktop.matches ? entranceFrames(20) : frames
      for (const item of remaining) {
        // Hydration や端末の回転で、既に見えている絵を消さない。
        if (item.getBoundingClientRect().top < window.innerHeight || item.matches(':focus-within')) {
          remaining.delete(item)
          continue
        }

        // On phones each delay starts at the individual work's threshold.
        const delay = desktop.matches ? Number(item.getAttribute('data-entrance-delay')) : 140
        // PC で後から浮く猿と兎は、距離を伸ばした分だけ少し長く余韻を残す。
        const trailing = desktop.matches && delay > desktopDelaysMs[0]
        const animation = item.querySelector('.image-preview')!.animate(trailing ? trailingFrames : frames, {
          duration: mobile.matches ? 1050 : trailing ? 1150 : 900,
          delay,
          fill: 'backwards',
        })
        animation.pause()
        animation.currentTime = 0
        animations.set(item, animation)
        observer.observe(item)
      }
    }

    sync()
    mobile.addEventListener('change', sync)
    desktop.addEventListener('change', sync)
    gallery.addEventListener('focusin', showFocusedArtwork)
    return () => {
      mobile.removeEventListener('change', sync)
      desktop.removeEventListener('change', sync)
      gallery.removeEventListener('focusin', showFocusedArtwork)
      clear()
    }
  }, [])

  return (
      <section className="some-doodle-works inner-container">

        <div className="description">
          <h2>Some Doodle Works</h2>
        </div>

        <div ref={columns} className="mm-columns inner-full-width-container">
          {artworks.map((artwork, index) => (
              <div key={artwork.src}
                   className="mm-columns__item"
                   data-entrance-delay={desktopDelaysMs[index] ?? desktopDelaysMs[0]}
              >
                <span className="image-preview">
                  <img className="mm-columns__img zoomable"
                       draggable={false}
                       data-artwork-id={artwork.id}
                       src={artwork.src}
                       data-full-src={artwork.fullSrc}
                       width={artwork.width}
                       height={artwork.height}
                       decoding="async"
                       alt={artwork.alt}
                  />
                  <span className="artwork-title" lang="en" aria-hidden="true">{artwork.alt}</span>
                </span>
              </div>
          ))}
          <ImageViewer container={columns} kind="artwork"/>
        </div>

      </section>
  )
}

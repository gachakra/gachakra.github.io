const clearance = 28
const holdDuration = 170
const returnDuration = 420

/**
 * PC のページ先頭で名刺とヘッダーを一時固定し、About Me が近づいたら通常の配置へ戻す。
 * 画像下端と見出しの間に 28 px を残す位置で 170 ms 待ち、420 ms かけて弾むように戻す。
 * 固定する余地がなければ何もせず、準備できた場合は途中でも固定を解除できる関数を返す。
 * 初回の下スクロールだけを対象に、画像と本文それぞれの sticky が動ける距離を変える。
 */
export function prepareCardHop(images: HTMLElement, header: HTMLElement | null) {
  if (!window.ResizeObserver) {
    return
  }

  const track = images.closest<HTMLElement>('.card-scroll-track')
  const section = images.closest<HTMLElement>('.business-card')
  const title = track?.querySelector('.about-me h2')
  if (!track || !section || !title || !header || window.scrollY > 0 || document.hidden) {
    return
  }

  const edge = Math.max(...Array.from(images.querySelectorAll('img'), image => image.getBoundingClientRect().bottom))
  const distance = Math.floor(title.getBoundingClientRect().top - edge - clearance)
  const root = document.documentElement
  const room = Math.min(window.innerHeight, root.scrollHeight - root.clientHeight - distance)
  if (distance < 1 || room <= 0) {
    return
  }

  const { top: mastTop, height: mastHeight } = header.getBoundingClientRect()
  const cardTop = images.getBoundingClientRect().top
  const events = new AbortController()
  const { signal } = events
  let timer: number | undefined
  let frame = 0

  track.style.setProperty('--card-contact', -distance + 'px')
  track.style.setProperty('--card-overrun', room + 'px')
  section.style.setProperty('--card-top', cardTop + 'px')
  section.style.setProperty('--card-travel', distance + 'px')
  header.style.setProperty('--card-header-top', mastTop + 'px')
  header.style.setProperty('--card-progress', '0')
  track.classList.add('is-card-pinned')

  // 言語スイッチやフォントの読込でヘッダーが高くなった分だけ固定位置も移す。
  const resize = new ResizeObserver(() => {
    const change = header.getBoundingClientRect().height - mastHeight
    section.style.setProperty('--card-top', cardTop + change + 'px')
  })
  resize.observe(header, { box: 'border-box' })

  const stop = () => {
    if (signal.aborted) {
      return
    }
    events.abort()
    resize.disconnect()
    window.clearTimeout(timer)
    cancelAnimationFrame(frame)
    track.classList.remove('is-card-pinned')
    track.style.removeProperty('--card-contact')
    track.style.removeProperty('--card-overrun')
    section.style.removeProperty('--card-top')
    section.style.removeProperty('--card-travel')
    section.style.removeProperty('--card-hop')
    header.style.removeProperty('--card-header-top')
    header.style.removeProperty('--card-progress')
  }

  /**
   * 待ち時間の後にも見出しが接近していれば、固定中に進んだスクロール量を本文に反映しつつ、
   * 名刺とヘッダーの補正を解く。ブラウザのスクロール位置は書き換えない。
   */
  const release = () => {
    timer = undefined
    if (window.scrollY < distance) {
      return
    }
    const start = performance.now()
    const overrun = window.scrollY - distance
    const step = (now: number) => {
      const t = Math.max(0, (now - start) / returnDuration)
      if (t >= 1 || window.scrollY <= 0) {
        stop()
        return
      }
      // 本文が先に追いつく。名刺は本来の位置を約 9% だけ越えて着地する。
      const u = Math.min(1, t / .65)
      const tail = 1 - t
      const offset = distance * tail * tail * (2.6 * tail - 1.6)
      const progress = t * t * (3 - 2 * t)
      track.style.setProperty('--card-overrun', overrun * (1 - u * u * (3 - 2 * u)) + 'px')
      section.style.setProperty('--card-travel', Math.max(0, offset) + 'px')
      section.style.setProperty('--card-hop', Math.min(0, offset) + 'px')
      header.style.setProperty('--card-header-top', mastTop * (1 - progress) + 'px')
      header.style.setProperty('--card-progress', String(progress))
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  /**
   * 見出しが手前に戻ったら待ち時間を取り消す。先頭まで戻るか大きく読み飛ばしたら固定自体を終了する。
   */
  const onScroll = () => {
    const y = window.scrollY
    // 先頭に戻ったときや、1画面を超えて移動したときは目的の位置を優先する。
    if (y <= 0 || y > distance + window.innerHeight) {
      stop()
    }
    else if (!frame) {
      if (y < distance) {
        window.clearTimeout(timer)
        timer = undefined
      }
      else {
        timer ??= window.setTimeout(release, holdDuration)
      }
    }
  }

  window.addEventListener('scroll', onScroll, { signal, passive: true })
  window.addEventListener('resize', stop, { signal })
  document.addEventListener('focusin', stop, { signal })
  return stop
}

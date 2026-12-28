import { defaultTheme, normalizeTheme } from '@/stores/theme/Theme'
import type { Theme } from '@/stores/theme/Theme'

/**
 * 操作後は CSS のリフトと同じ 230ms で戻す。履歴からの復元だけはゆっくり始める。
 */
const returnTime = 230
const historyReturnTime = 960

/**
 * 粒子の原点は余白を除いた 29 × 29 の図柄の中心。親要素で図柄を右と下へ 4 単位ずつずらしている。
 * 各要素の中心を表す x, y は固定し、そこからの変位 dx, dy だけを SVG に反映する。
 * 三つの位置検出パターンは外枠の中心を基準にグループ全体を動かす。
 */
function readParticle(mark: Element) {
  const finder = mark.classList.contains('qr-particle-finder')
  const rect = finder ? mark.querySelector('.qr-finder') ?? mark : mark
  const x = Number(rect.getAttribute('x')) + Number(rect.getAttribute('width')) / 2 - 14.5
  const y = Number(rect.getAttribute('y')) + Number(rect.getAttribute('height')) / 2 - 14.5

  return {
    mark, finder, accent: mark.classList.contains('qr-accent'),
    x, y, dx: 0, dy: 0, fromX: 0, fromY: 0,
    angle: 0, phase: 0, speed: 0, far: false, range: 0,
  }
}

type Particle = ReturnType<typeof readParticle>
type Offset = readonly [dx: number, dy: number]

const random = () => Math.random() * 2 - 1

/**
 * 拡散を始めるときに一粒の軌道を決める。位置検出パターンは遠くへ飛ばさず、アクセントの粒は速く動かす。
 * 復帰中の再操作やテーマ変更で位置が飛ばないよう、直前の変位も残す。
 */
function release(dot: Particle) {
  dot.fromX = dot.dx
  dot.fromY = dot.dy
  dot.angle = Math.atan2(dot.y, dot.x) + random() * .7
  dot.phase = Math.random() * 2 * Math.PI
  dot.speed = (.95 + random() * .38) * (dot.finder ? .45 : dot.accent ? 1.3 : 1)

  // 一部の粒子だけ画面の長辺を基準に遠くへ飛ばし、残りは図柄の周囲で漂わせる。
  dot.far = !dot.finder && Math.random() < .23
  dot.range = dot.finder ? 8 : dot.far ? .98 + .29 * random() : 24 + 16 * random()
}

function place(dot: Particle, dx: number, dy: number) {
  dot.dx = dx
  dot.dy = dy
  dot.mark.setAttribute('transform', `translate(${dx.toFixed(3)} ${dy.toFixed(3)})`)
}

/**
 * 一つの図柄の粒子と描画予約を管理する。入力判定は bindQRInteraction に委ねる。
 * 拡散中のテーマ変更では軌道を選び直し、操作終了時と履歴復元時はそれぞれの時計で静止位置へ戻す。
 * dispose で描画を止め、表示位置の監視を終える。
 */
export function createQRParticles(link: HTMLAnchorElement, modules: SVGGElement) {

  const particles = Array.from(modules.children, readParticle)
  let theme = normalizeTheme(document.documentElement.dataset.theme) ?? defaultTheme
  let frame: number | undefined
  let returnDuration = 0
  let start = 0
  let span = 0

  /**
   * スクロールやリサイズ後のリンク位置に SVG を合わせ、画面の長辺を余白込みの viewBox の単位に換算する。
   * リンクの正方形を元の位置に残し、粒子が遠くに飛んでもスクロール範囲が広がらないようにする。
   */
  function positionField() {
    if (!link.classList.contains('is-in-flight')) {
      return
    }
    const { left, top, width } = link.getBoundingClientRect()
    if (!width) {
      return
    }
    link.style.setProperty('--qr-left', left + 'px')
    link.style.setProperty('--qr-top', top + 'px')
    link.style.setProperty('--qr-size', width + 'px')
    const viewport = document.documentElement
    span = Math.max(viewport.clientWidth, viewport.clientHeight) * 37 / width
  }

  /**
   * 拡散開始からの秒数でテーマごとの軌道を辿る。
   * blend は前の軌道から引き継いだ変位の残り具合で、開始時の 1 から 0 へ減衰する。
   */
  function drift(dot: Particle, seconds: number, blend: number) {
    const t = seconds * dot.speed
    const reach = dot.far ? dot.range * span : dot.range
    const r = reach * (1 - Math.exp(-t / (dot.far ? 7 : 3.6)))
    const phase = dot.phase + t
    const sway = Math.sin(phase) + .45 * Math.sin(phase * 1.9)
    const lift = Math.cos(phase * .8)
    const angle = dot.angle
    let x, y
    switch (theme) {
      case 'sakura': // 花びらのように揺れながら落ちる。
        x = r * (.55 * Math.cos(angle) + .28 * sway)
        y = r * (.8 + .28 * Math.sin(angle) + .09 * lift)
        break
      case 'seiji-a': // 左右に広がる波。
        x = r * (Math.cos(angle) > 0 ? 1 : -1) * (.94 + .08 * lift)
        y = r * (.36 * Math.sin(angle) + .23 * Math.sin(t * 1.4 - Math.abs(dot.x) * .25))
        break
      case 'aitetsu': { // 図柄の中心を軸に旋回する。
        const turn = .54 * t
        x = dot.x * (Math.cos(turn) - 1) - dot.y * Math.sin(turn) + r * Math.cos(angle + turn)
        y = dot.y * (Math.cos(turn) - 1) + dot.x * Math.sin(turn) + r * Math.sin(angle + turn)
        break
      }
      case 'sumi': // 同じ風になびいて立ち上る煙。
        x = r * (.19 * Math.cos(angle) + .15 * Math.sin(t * .78) + .09 * sway)
        y = -r * (.94 + .16 * lift)
        break
      default: // 胡粉は全方向へ拡散する。
        x = r * (Math.cos(angle) + .11 * sway)
        y = r * (Math.sin(angle) + .14 * lift)
    }
    place(dot, x + dot.fromX * blend, y + dot.fromY * blend)
  }

  /**
   * 復帰完了時もページ非表示などで打ち切るときも描画予約と各粒子の変換を取り除き、元の SVG に戻す。
   */
  function settle() {
    if (frame === undefined) {
      return
    }
    cancelAnimationFrame(frame)
    frame = undefined
    returnDuration = 0
    link.classList.remove('is-dispersing', 'is-in-flight')
    link.style.removeProperty('--qr-left')
    link.style.removeProperty('--qr-top')
    link.style.removeProperty('--qr-size')
    for (const dot of particles) {
      dot.mark.removeAttribute('transform')
      dot.dx = dot.dy = 0
    }
  }

  /**
   * 拡散と復帰を一つの描画ループで進める。returnDuration が 0 の間は拡散し続ける。
   * 復帰中は新しい軌道を計算せず、復帰開始時の変位に残りの割合を掛ける。
   */
  function draw(now: number) {
    const elapsed = Math.max(0, now - start)
    if (returnDuration && elapsed >= returnDuration) {
      settle()
      return
    }
    const progress = Math.min(1, elapsed / (returnDuration || returnTime))
    const blend = returnDuration === historyReturnTime
        ? 1 - progress * progress * (3 - 2 * progress)
        : (1 - progress) ** 3

    for (const dot of particles) {
      if (returnDuration) {
        place(dot, dot.fromX * blend, dot.fromY * blend)
      }
      else {
        drift(dot, elapsed / 1000, blend)
      }
    }
    frame = requestAnimationFrame(draw)
  }

  /**
   * 復帰途中やテーマ変更時にも同じ描画ループを使い、直前の変位から新しい軌道を始める。
   */
  function disperse(next = theme) {
    if (frame !== undefined && !returnDuration && theme === next) {
      return
    }
    theme = next
    returnDuration = 0
    link.classList.add('is-in-flight', 'is-dispersing')
    positionField()
    particles.forEach(release)
    start = performance.now()
    frame ??= requestAnimationFrame(draw)
  }

  /**
   * 操作終了時はその時点の変位から短い復帰を始める。復帰中の再通知では時計を戻さない。
   */
  function returnToGrid() {
    if (frame === undefined || returnDuration) {
      return
    }
    returnDuration = returnTime
    link.classList.remove('is-dispersing')
    start = performance.now()
    for (const dot of particles) {
      dot.fromX = dot.dx
      dot.fromY = dot.dy
    }
  }

  /**
   * 履歴から同じ文書に戻ったとき、クリック時点の変位からゆっくり図柄を組み直す。
   * offsets は snapshot がこの図柄の粒子順に保存した値。
   */
  function restore(offsets: Offset[]) {
    link.classList.add('is-in-flight')
    positionField()
    particles.forEach((dot, index) => {
      const [x, y] = offsets[index]
      dot.fromX = x
      dot.fromY = y
      place(dot, x, y)
    })
    returnDuration = historyReturnTime
    start = performance.now()
    frame = requestAnimationFrame(draw)
  }

  window.addEventListener('resize', positionField)
  window.addEventListener('scroll', positionField, { passive: true })
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(positionField) : undefined
  if (link.parentElement) {
    observer?.observe(link.parentElement)
  }

  return {
    disperse,
    returnToGrid,
    settle,
    restore,
    snapshot(): Offset[] | undefined {
      return frame === undefined ? undefined : particles.map(dot => [dot.dx, dot.dy])
    },
    setTheme(next: Theme) {
      if (frame !== undefined && !returnDuration) {
        disperse(next)
      }
      else {
        theme = next
      }
    },
    dispose() {
      window.removeEventListener('resize', positionField)
      window.removeEventListener('scroll', positionField)
      observer?.disconnect()
      settle()
    },
  }
}

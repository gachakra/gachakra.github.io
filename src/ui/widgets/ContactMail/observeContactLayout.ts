/**
 * メールリンクごとに、表示中の位置とレイアウト切り替えをフレーム単位で監視する。
 * 言語や画像の変更で文書の高さが変わる場合と、履歴から表示が復元される場合も測り直す。
 * 表示条件から外れたときは update(false) で配置を解除する。呼び出し側は
 * アドレス表示時にも schedule で再計測でき、アンマウント時に dispose で監視を終える。
 */
export function observeContactLayout(
    query: string,
    elements: Element[],
    update: (visible: boolean) => void,
) {
  const media = window.matchMedia(query)
  const listeners = new AbortController()
  const { signal } = listeners
  let frame: number | undefined

  function schedule() {
    // フォント読み込みの完了がアンマウント後に届くことがある。
    if (frame === undefined && !signal.aborted) {
      frame = requestAnimationFrame(() => {
        frame = undefined
        update(media.matches)
      })
    }
  }

  function scheduleVisible() {
    if (media.matches) {
      schedule()
    }
  }

  window.addEventListener('scroll', scheduleVisible, { passive: true, signal })
  window.addEventListener('resize', scheduleVisible, { signal })
  window.addEventListener('pageshow', schedule, { signal })
  media.addEventListener('change', schedule, { signal })
  document.fonts?.ready.then(scheduleVisible)

  const observer = new ResizeObserver(scheduleVisible)
  observer.observe(document.body)
  for (const element of elements) {
    observer.observe(element)
  }
  schedule()

  function dispose() {
    listeners.abort()
    observer.disconnect()
    if (frame !== undefined) {
      cancelAnimationFrame(frame)
    }
  }

  return { schedule, dispose }
}

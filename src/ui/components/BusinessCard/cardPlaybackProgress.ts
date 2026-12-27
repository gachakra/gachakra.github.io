// null はまだ実行していない面。表と裏を別々に扱い、未表示の裏まで完了扱いにしない。
export type CardPosition = number | 'done' | null

export type RevealClock = {
  origin?: number
  pairStart?: number
}

export type CardPlaybackProgress = {
  startEntry?: string
  front: CardPosition
  back: CardPosition
  reveal: RevealClock
  secondCodeVisible: boolean
}

const key = 'notonza.cardPlayback.v1'

// Firefox で古い文書が BFCache から戻ると、sessionStorage も離脱時の値になることがある。
// 同じ再生を完了した履歴だけを照合する。リロードや別の訪問には引き継がない。
type TabNavigation = {
  currentEntry: NavigationHistoryEntry | null
  entries(): NavigationHistoryEntry[]
  updateCurrentEntry(options: { state: unknown }): void
}

function tabNavigation() {
  return (window as Window & { navigation?: TabNavigation }).navigation
}

const completed: CardPlaybackProgress = { front: 'done', back: 'done', secondCodeVisible: true, reveal: {} }

export function completeCardPlayback(startEntry?: string) {
  saveCardProgress(completed)
  if (!startEntry) {
    return
  }
  try {
    const tab = tabNavigation()
    const state = tab?.currentEntry?.getState()
    if (state == null || state.constructor === Object) {
      tab?.updateCurrentEntry({ state: { ...state, notonzaCardFinished: startEntry } })
    }
  }
  catch {
    // 履歴への記録ができない場合も通常のページ移動には sessionStorage を使える。
  }
}

function isTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isPosition(value: unknown): value is CardPosition {
  return value === null || value === 'done' || isTime(value)
}

export function readCardProgress(restored = false): CardPlaybackProgress | undefined {
  try {
    // BFCache では最初に開いたときの navigation.type が残る。
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (!restored && navigation?.type !== 'back_forward' &&
        (navigation?.type === 'reload' || !document.referrer.startsWith(location.origin + '/'))) {
      sessionStorage.removeItem(key)
      return
    }

    const raw = sessionStorage.getItem(key)
    if (!raw) {
      return
    }
    const value = JSON.parse(raw)
    if (value && (value.startEntry === undefined || typeof value.startEntry === 'string') &&
        isPosition(value.front) && isPosition(value.back) &&
        (value.front !== null || value.back !== null) && typeof value.secondCodeVisible === 'boolean' &&
        value.reveal && typeof value.reveal === 'object' && !Array.isArray(value.reveal) &&
        (value.reveal.origin === undefined || isTime(value.reveal.origin)) &&
        (value.reveal.pairStart === undefined || isTime(value.reveal.pairStart))) {
      if (restored && value.startEntry && tabNavigation()?.entries().some(
          entry => entry.getState()?.notonzaCardFinished === value.startEntry,
      )) {
        saveCardProgress(completed)
        return completed
      }
      return value
    }
  }
  catch {
    // 保存が制限されたブラウザや読み取れないデータでは通常の初回再生に戻す。
  }
}

export function saveCardProgress(progress: CardPlaybackProgress) {
  if (progress.front === null && progress.back === null) {
    return
  }
  try {
    const startEntry = progress.startEntry ?? tabNavigation()?.currentEntry?.id
    sessionStorage.setItem(key, JSON.stringify({ ...progress, startEntry }))
  }
  catch {
    // 同じ文書内での再生とリンク操作は保存の可否に依存しない。
  }
}

import { finalPairWait } from './createStackReveal'
import type { RevealClock } from './createStackReveal'

// null はまだ実行していない面。表と裏を別々に扱い、未表示の裏まで完了扱いにしない。
export type CardPosition = number | 'done' | null

export type CardPlaybackProgress = {
  front: CardPosition
  back: CardPosition
  reveal: RevealClock
  secondCodeVisible: boolean
}

type Snapshot = CardPlaybackProgress & {
  startEntry?: string
  revision: number
}

type TabNavigation = EventTarget & {
  currentEntry: NavigationHistoryEntry | null
  entries(): NavigationHistoryEntry[]
  updateCurrentEntry(options: { state: unknown }): void
}

const key = 'notonza.cardPlayback.v1'

function isTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isPosition(value: unknown): value is CardPosition {
  return value === null || value === 'done' || isTime(value)
}

function isComplete(progress: CardPlaybackProgress) {
  return progress.front === 'done' && progress.back === 'done'
}

function isSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') {
    return false
  }
  const { startEntry, revision, front, back, reveal, secondCodeVisible } = value as Snapshot
  if ((startEntry !== undefined && typeof startEntry !== 'string') ||
      !Number.isSafeInteger(revision) || revision < 0 || !isPosition(front) || !isPosition(back) ||
      typeof secondCodeVisible !== 'boolean' || !reveal || typeof reveal !== 'object' || Array.isArray(reveal)) {
    return false
  }
  const { origin, pairStart } = reveal
  if (back === 'done') {
    return true
  }
  if (origin === undefined) {
    return pairStart === undefined && !secondCodeVisible
  }
  return isTime(back) && isTime(origin) && origin <= back &&
      (pairStart === undefined || (secondCodeVisible && isTime(pairStart) && pairStart <= back - origin + finalPairWait))
}

function readSession(reset = false): Snapshot | undefined {
  try {
    if (reset) {
      sessionStorage.removeItem(key)
      return
    }
    const value = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (isSnapshot(value)) {
      return value
    }
  }
  catch {
    // 保存が制限されたブラウザや読み取れないデータでは通常の初回再生に戻す。
  }
}

function writeSession(snapshot: Snapshot) {
  try {
    sessionStorage.setItem(key, JSON.stringify(snapshot))
  }
  catch {
    // 同じ文書内での再生とリンク操作は保存の可否に依存しない。
  }
}

export function createCardPlaybackProgress() {
  const tab = (window as Window & { navigation?: TabNavigation }).navigation
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const traversal = navigation?.type === 'back_forward'
  const reset = !traversal && (navigation?.type === 'reload' || !document.referrer.startsWith(location.origin + '/'))
  let latest = readSession(reset)
  // 再生前に離れても、最初の文書が同じ回の続きを識別できるようにする。
  const startEntry = latest?.startEntry ?? tab?.currentEntry?.id

  function restore() {
    // Firefox では BFCache と一緒に古い sessionStorage が戻ることがある。
    // 表裏の同期を保つため、同じ回の最新の記録を丸ごと採用する。
    const consider = (record: unknown) => {
      if (!isSnapshot(record) || record.startEntry !== startEntry || (latest && isComplete(latest))) {
        return
      }
      if (!latest || isComplete(record) || record.revision > latest.revision) {
        latest = record
      }
    }
    consider(readSession())
    if (tab && startEntry) {
      for (const entry of tab.entries()) {
        consider(entry.getState()?.notonzaCard)
      }
    }
    if (latest) {
      writeSession(latest)
    }
    return latest
  }

  function save(progress: CardPlaybackProgress, history: boolean) {
    if (latest && isComplete(latest)) {
      return
    }
    // 履歴と共有する番号は navigate と両面完了で進める。pagehide や非表示では
    // 同じ番号のまま停止位置を確定し、古い文書だけが先の番号を持つのを防ぐ。
    const advance = history || !tab || !startEntry
    const revision = (latest?.revision ?? 0) + (advance ? 1 : 0)
    latest = { ...progress, startEntry, revision }
    writeSession(latest)
    if (!history || !tab?.currentEntry || !startEntry) {
      return
    }
    try {
      const state = tab.currentEntry.getState()
      if (state == null || state.constructor === Object) {
        tab.updateCurrentEntry({ state: { ...state, notonzaCard: latest } })
      }
    }
    catch {
      // 履歴を更新できない場合も通常のページ移動には sessionStorage を使える。
    }
  }

  function onDeparture(record: () => void, signal: AbortSignal) {
    // pagehide 時点の履歴更新は遷移先から見えないことがある。遷移の中止や横取りはしない。
    tab?.addEventListener('navigate', event => {
      const { destination, navigationType } = event as Event & {
        destination: { sameDocument: boolean }
        navigationType: string
      }
      if (!event.defaultPrevented && !destination.sameDocument && navigationType !== 'reload') {
        record()
      }
    }, { signal })
  }

  return { initial: traversal ? restore() : latest, restore, save, onDeparture }
}

import { finalPairWait } from './createStackReveal'
import type { RevealClock } from './createStackReveal'

/**
 * 一面の再開位置。null は未開始、数値は再生位置（ms）、'done' は印刷面をそのまま表示する状態。
 * 0 は再生を始めた直後を指すため、未開始と区別する。
 * 未表示の裏まで完了扱いにしないよう、表と裏で別の値を持つ。
 */
export type CardPosition = number | 'done' | null

/**
 * 表裏の位置と、見出し・ルビ・下段 QR の同期を再開するための記録。
 * 別々の時点の値を組み合わせると、表示済みの QR を表が待ち続けるおそれがある。
 */
export type CardPlaybackProgress = {
  front: CardPosition
  back: CardPosition
  reveal: RevealClock
  secondCodeVisible: boolean
}

/**
 * 履歴を行き来したときに同じ回の記録を比較するため、利用可能なら開始時の履歴 ID を持たせる。
 * revision は記録の新旧を比べる番号で、再生時間とは独立している。
 */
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

/**
 * 保存値を読み込む前に、未完了の裏面の時刻と QR の表示順が矛盾していないか確認する。
 * 完了した裏面では描画の起点を復元する必要がない。
 */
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

/**
 * 同じタブ内でトップを離れても、各面の再生位置と完了を sessionStorage から引き継ぐ。
 * 履歴移動時には利用できる Navigation API の履歴も照合する。トップの再読み込みや、
 * 履歴移動以外で同じサイトの参照元を確認できない訪問は新しい回として扱う。
 *
 * @example
 * 表が完了し、まだ裏を見ていない状態で QR ページを経由して戻ると、表は印刷面を保ち、裏は表示条件を待つ。
 */
export function createCardPlaybackProgress() {
  const tab = (window as Window & { navigation?: TabNavigation }).navigation
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const traversal = navigation?.type === 'back_forward'
  const reset = !traversal && (navigation?.type === 'reload' || !document.referrer.startsWith(location.origin + '/'))
  let latest = readSession(reset)
  // 再生前に離れても、最初の文書が同じ回の続きを識別できるようにする。
  const startEntry = latest?.startEntry ?? tab?.currentEntry?.id

  /**
   * 同じ回の記録を一組ずつ比較する。両面完了の記録を最優先し、途中なら新しい revision を採用する。
   */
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

  /**
   * 再生位置をタブに保存する。history が有効なら、他の履歴データを残して現在のエントリーにも記録を試みる。
   * 同じ回で両面が完了した後は、遅れて届いた途中経過を受け付けない。
   */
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

  /**
   * 別文書へ移る直前に履歴へ記録する機会を設ける。実際の停止は非表示や pagehide の処理に任せる。
   */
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

import type { AnalyticsEvents } from './events'
import { isOptedOut } from './observeAnalyticsPreference'

/**
 * Google タグの設定と、この計測先だけを停止するブラウザー上のフラグに使う ID。
 */
const measurementId = 'G-CQ7MP0P18W'
const disableKey = `ga-disable-${measurementId}` as const
// タグは文書ごとに一度だけ用意し、操作の監視は停止と再開のたびに張り替える。
let initialized = false
let pausedBySite = false
let tracking: AbortController | undefined
const seen = new Set<keyof AnalyticsEvents>()

type AnalyticsWindow = Window & { [disableKey]?: boolean; dataLayer?: unknown[] }

/**
 * Google タグの読み込み前から命令を順に受け付けられるよう、初期化済みの dataLayer に積む。
 * タグが受け取る形式に合わせ、引数は arguments のまま渡す。
 */
function gtag(..._args: unknown[]) {
  const target = window as AnalyticsWindow
  target.dataLayer!.push(arguments)
}

/**
 * サイトの計測設定をタグと操作の監視に反映する。
 * 停止時は監視を中断し、再開時に解除するのはサイト自身が立てた停止フラグに限る。
 *
 * @param enabled サイトの設定で計測が有効かどうか。ブラウザー側の停止指定を優先する。
 * @param restored BFCache からの復元時は操作の初回判定をリセットする。
 * @returns 新たな監視を開始するときだけ、その監視の終了を知らせる AbortSignal。
 */
export function setAnalyticsEnabled(enabled: boolean, restored = false) {

  // 読み込み済みのタグには、同じページでの変更や別タブからの停止も反映する。
  const browser = window as AnalyticsWindow
  if (!enabled) {
    stopTracking()
    if (initialized && !browser[disableKey]) {
      browser[disableKey] = true
      pausedBySite = true
    }
    return
  }

  // BFCache 復元時は既存のタグと監視を維持し、操作の初回判定だけをやり直す。
  if (restored) {
    seen.clear()
  }
  if (pausedBySite) {
    delete browser[disableKey]
    pausedBySite = false
  }
  if (browser[disableKey] || tracking) {
    return
  }

  if (!initialized) {
    try {
      initializeTag(browser)
      initialized = true
    }
    catch {
      // タグを準備できない環境では、計測用の監視も開始しない。
      return
    }
  }
  tracking = new AbortController()
  return tracking.signal
}

/**
 * 広告関連の同意を拒否し、Google シグナルと広告のパーソナライズを無効にした設定を
 * キューに積んでから、タグの非同期読み込みを開始する。読み込み完了までは待たない。
 */
function initializeTag(browser: AnalyticsWindow) {
  browser.dataLayer ??= []

  gtag('js', new Date())

  // Advertising consent is separate from analytics consent.
  gtag(
      'consent',
      'default',
      {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
  )
  gtag(
      'config',
      measurementId,
      {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      },
  )

  const tag = document.createElement('script')
  tag.async = true
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId

  document.head.appendChild(tag)
}

/**
 * 現在の監視と、その期間に開始した非同期操作の計測を無効にし、初回判定を破棄する。
 * タグの停止フラグや利用者の保存設定には触れない。
 */
export function stopTracking() {
  tracking?.abort()
  tracking = undefined
  seen.clear()
}

/**
 * ブラウザーの停止フラグとサイトの停止設定を再確認し、計測できる間だけ現在のシグナルを返す。
 * 非同期処理では開始時のシグナルを保持すると、完了までに一度でも監視が終了したかを判別できる。
 */
export function currentTrackingSignal() {
  if (!tracking || tracking.signal.aborted || (window as AnalyticsWindow)[disableKey] || isOptedOut()) {
    return
  }
  return tracking.signal
}

/**
 * 送信直前に計測の可否を確認し、対象のイベントを Google タグのキューに積む。
 * 操作は対象の作品やサンプルを問わずイベント名単位で初回と反復を区別する。
 * セクションの到達にはこの区別を付けない。
 */
export function sendEvent<K extends keyof AnalyticsEvents>(name: K, params: AnalyticsEvents[K]) {
  if (!currentTrackingSignal()) {
    return
  }

  try {
    if (name === 'section_view') {
      gtag('event', name, params)
      return
    }

    gtag('event', name, { ...params, interaction_stage: seen.has(name) ? 'repeat' : 'first' })
    seen.add(name)
  }
  catch {
    // 計測の失敗をコピー、ナビゲーション、再生などの失敗として扱わない。
  }
}

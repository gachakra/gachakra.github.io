import type { AnalyticsEvents } from './events'
import { isOptedOut } from './observeAnalyticsPreference'

const measurementId = 'G-CQ7MP0P18W'
const disableKey = `ga-disable-${measurementId}` as const
let initialized = false
let pausedBySite = false
let tracking: AbortController | undefined
const seen = new Set<keyof AnalyticsEvents>()

type AnalyticsWindow = Window & { [disableKey]?: boolean; dataLayer?: unknown[] }

function gtag(..._args: unknown[]) {
  const target = window as AnalyticsWindow
  target.dataLayer!.push(arguments)
}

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

export function stopTracking() {
  tracking?.abort()
  tracking = undefined
  seen.clear()
}

// 非同期操作は開始時点の有効期間にだけ帰属させる。停止を挟んだら送らない。
export function currentTrackingSignal() {
  if (!tracking || tracking.signal.aborted || (window as AnalyticsWindow)[disableKey] || isOptedOut()) {
    return
  }
  return tracking.signal
}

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

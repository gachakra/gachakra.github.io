const storageKey = 'notonza.analyticsOptOut'

// 容量不足で書き込めない場合も、この文書では履歴からの復帰後も停止を維持する。
let unsavedOptOut = false

export function isOptedOut() {
  try {
    return unsavedOptOut || localStorage.getItem(storageKey) === '1'
  }
  catch {
    // 以前の停止設定を確認できない場合も計測しない。
    return true
  }
}

export function observeAnalyticsPreference(setEnabled: (enabled: boolean, restored?: boolean) => void) {

  function applyLocation() {
    const stop = window.location.hash === '#analytics-off'
    const resume = window.location.hash === '#analytics-on'

    if (!stop && !resume) {
      setEnabled(!isOptedOut())
      return
    }

    if (stop) {
      setEnabled(false)
    }

    // 設定用のフラグメントだけを消し、再読込・URL 共有での再実行を防ぐ。
    const url = new URL(window.location.href)
    url.hash = ''
    window.history.replaceState(window.history.state, '', url)

    try {
      if (stop) {
        localStorage.setItem(storageKey, '1')
        unsavedOptOut = false
        window.alert('このブラウザでの計測を停止しました。\nAnalytics is off for this browser on notonza.dev.')
        return
      }

      // 外部からのリンクを開くだけでは、保存済みの停止設定を解除しない。
      if (isOptedOut()) {
        if (!window.confirm('このブラウザで計測を再開しますか？\nResume analytics on notonza.dev in this browser?')) {
          return
        }
        localStorage.removeItem(storageKey)
        unsavedOptOut = false
      }
    }
    catch {
      unsavedOptOut = true
      setEnabled(false)
      window.alert('設定を保存できませんでした。このページでは計測しません。\nCould not save the setting. Analytics is off for this page.')
      return
    }

    setEnabled(!isOptedOut())
  }

  function handleStorage(event: StorageEvent) {
    // 他のタブからの停止は即時に反映し、再開時に裏のタブでページビューを発生させない。
    if (event.key === storageKey && isOptedOut()) {
      setEnabled(false)
    }
  }

  function handlePageShow(event: PageTransitionEvent) {
    if (event.persisted) {
      setEnabled(!isOptedOut(), event.persisted)
    }
  }

  applyLocation()
  window.addEventListener('hashchange', applyLocation)
  window.addEventListener('storage', handleStorage)
  window.addEventListener('pageshow', handlePageShow)

  return () => {
    window.removeEventListener('hashchange', applyLocation)
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener('pageshow', handlePageShow)
  }
}

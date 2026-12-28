const storageKey = 'notonza.analyticsOptOut'

// 容量不足で書き込めない場合も、この文書では履歴からの復帰後も停止を維持する。
let unsavedOptOut = false

/**
 * この文書で保存できなかった停止の指定を、保存済みの設定に優先して判定する。
 * ストレージを読めず以前の選択が分からない場合も停止として扱う。
 */
export function isOptedOut() {
  try {
    return unsavedOptOut || localStorage.getItem(storageKey) === '1'
  }
  catch {
    // 以前の停止設定を確認できない場合も計測しない。
    return true
  }
}

/**
 * 現在の URL と保存設定をすぐに確認し、以後の変更を計測側に通知する。
 * 他タブからは停止だけを反映し、BFCache から復元されたときは再開の可否も判定し直す。
 *
 * @param setEnabled 計測の可否を反映する関数。履歴復元時には第 2 引数に true を渡す。
 * @returns URL 変更、別タブでの設定変更、履歴復元の監視をまとめて解除する関数。
 */
export function observeAnalyticsPreference(setEnabled: (enabled: boolean, restored?: boolean) => void) {

  /**
   * #analytics-off は保存に先立って計測を止める。
   * #analytics-on で停止を解除するには利用者の確認を要し、キャンセル時は停止を維持する。
   */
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

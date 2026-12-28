'use client'

import { useEffect } from 'react'
import { site } from '@/contexts/Notonza/site'
import { setAnalyticsEnabled, stopTracking } from './googleAnalytics'
import { observeAnalyticsPreference } from './observeAnalyticsPreference'
import { observeInteractions } from './observeInteractions'
import { observeSectionViews } from './observeSectionViews'

/**
 * 本番オリジンでのみ、計測設定の監視を文書のライフサイクルに結び付ける。
 * 操作とセクションの監視は計測を新たに開始したときだけ登録する。
 * 停止中も再開の通知を受け取れるよう、設定の監視は Effect の終了まで残す。
 */
export function Analytics() {

  useEffect(() => {
    if (window.location.origin !== site.origin) {
      return
    }

    let wasDisabled = false
    const unsubscribe = observeAnalyticsPreference((enabled, restored) => {
      const signal = setAnalyticsEnabled(enabled, restored)
      if (signal) {
        observeInteractions({ signal, resumed: wasDisabled })
        observeSectionViews(signal)
      }
      wasDisabled = !enabled
    })

    return () => {
      unsubscribe()
      stopTracking()
    }
  }, [])

  return null
}

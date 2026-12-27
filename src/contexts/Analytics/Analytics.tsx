'use client'

import { useEffect } from 'react'
import { site } from '@/contexts/Notonza/site'
import { setAnalyticsEnabled, stopTracking } from './googleAnalytics'
import { observeAnalyticsPreference } from './observeAnalyticsPreference'
import { observeInteractions } from './observeInteractions'
import { observeSectionViews } from './observeSectionViews'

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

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

    const unsubscribe = observeAnalyticsPreference(enabled => {
      const signal = setAnalyticsEnabled(enabled)
      if (signal) {
        observeInteractions(signal)
        observeSectionViews(signal)
      }
    })

    return () => {
      unsubscribe()
      stopTracking()
    }
  }, [])

  return null
}

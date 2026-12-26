'use client'

import { useEffect } from 'react'
import { site } from '@/contexts/Notonza/site'
import { observeAnalyticsPreference } from './observeAnalyticsPreference'

const measurementId = 'G-CQ7MP0P18W'
const disableKey = `ga-disable-${measurementId}` as const
let initialized = false
let pausedBySite = false

function setAnalyticsEnabled(enabled: boolean) {

  // 読み込み済みのタグには、同じページでの変更や別タブからの停止も反映する。
  const browser = window as Window & { [disableKey]?: boolean }
  if (!enabled) {
    if (initialized && !browser[disableKey]) {
      browser[disableKey] = true
      pausedBySite = true
    }
    return
  }

  if (pausedBySite) {
    delete browser[disableKey]
    pausedBySite = false
  }
  if (initialized || browser[disableKey]) {
    return
  }

  initialized = true

  const target = window as Window & { dataLayer?: unknown[] }
  target.dataLayer = target.dataLayer || []

  function gtag(..._args: unknown[]) {
    target.dataLayer!.push(arguments)
  }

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

export function Analytics() {

  useEffect(() => {
    if (window.location.origin !== site.origin) {
      return
    }

    return observeAnalyticsPreference(setAnalyticsEnabled)
  }, [])

  return null
}

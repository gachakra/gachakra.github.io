import { Shell } from '@/ui/layouts/Shell/Shell'
import type { Metadata } from 'next'
import { PrivacyPolicy } from '@/ui/components/PrivacyPolicy/PrivacyPolicy'
import { LegacyInteractions } from '@/app/_composition/LegacyInteractions'

export const metadata: Metadata = { title: 'Privacy Policy' }

/**
 * 共通の枠にプライバシーポリシーを載せる。
 * 本文の日英切替と連絡先の操作には、他のページと同じスクリプトを使う。
 */
export default function PrivacyPage() {
  return (
      <>
        <Shell>
          <PrivacyPolicy/>
        </Shell>
        <LegacyInteractions page="privacy"/>
      </>
  )
}

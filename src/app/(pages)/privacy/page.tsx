import { Shell } from '@/ui/layouts/Shell/Shell'
import type { Metadata } from 'next'
import { PrivacyPolicy } from '@/ui/components/PrivacyPolicy/PrivacyPolicy'

export const metadata: Metadata = { title: 'Privacy Policy' }

/**
 * 共通の枠にプライバシーポリシーを載せる。
 * 言語と連絡先の操作は他のページと共通の Shell が提供する。
 */
export default function PrivacyPage() {
  return (
      <Shell>
        <PrivacyPolicy/>
      </Shell>
  )
}

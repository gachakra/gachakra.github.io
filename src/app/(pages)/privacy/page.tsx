import { Shell } from '@/ui/layouts/Shell/Shell'
import type { Metadata } from 'next'
import { PrivacyPolicy } from '@/ui/components/PrivacyPolicy/PrivacyPolicy'
import { LegacyInteractions } from '@/app/_composition/LegacyInteractions'

export const metadata: Metadata = { title: 'Privacy Policy' }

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

import { Shell } from '@/ui/layouts/Shell/Shell'
import type { Metadata } from 'next'
import { QRArtwork } from '@/ui/widgets/QRArtwork/QRArtwork'
import { LegacyInteractions } from '@/app/_composition/LegacyInteractions'

export const metadata: Metadata = { title: 'QR Code' }

export default function QRPage() {
  return (
      <>
        <Shell>

          <QRArtwork/>

        </Shell>

        <LegacyInteractions page="qr"/>
      </>
  )
}

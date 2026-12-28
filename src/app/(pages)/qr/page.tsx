import { Shell } from '@/ui/layouts/Shell/Shell'
import type { Metadata } from 'next'
import { QRArtwork } from '@/ui/widgets/QRArtwork/QRArtwork'
import { LegacyInteractions } from '@/app/_composition/LegacyInteractions'

export const metadata: Metadata = { title: 'QR Code' }

/**
 * QR 作品を単独で開けるページを構成する。
 * 作品の操作は QRArtwork に、言語切替と連絡先の操作は LegacyInteractions に委ねる。
 */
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

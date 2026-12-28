import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'
import { BusinessCardImages } from './BusinessCardImages'
import { cardBootstrap } from './cardBootstrap'

/**
 * トップの名刺と関連リンクを配置する。画像が DOM に現れた直後から操作を拾えるように、
 * 初期表示用のスクリプトを画像の後に置く。
 */
export function BusinessCard() {
  return (
      <section className="business-card inner-container" aria-label="Business card">
        <BusinessCardImages/>
        <script dangerouslySetInnerHTML={{ __html: cardBootstrap }}/>
        <Elsewhere/>
      </section>
  )
}

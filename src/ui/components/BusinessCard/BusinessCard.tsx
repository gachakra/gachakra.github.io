import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'
import { BusinessCardImages } from './BusinessCardImages'
import { cardBootstrap } from './cardBootstrap'

export function BusinessCard() {
  return (
      <section className="business-card inner-container" aria-label="Business card">
        <BusinessCardImages/>
        <script dangerouslySetInnerHTML={{ __html: cardBootstrap }}/>
        <Elsewhere/>
      </section>
  )
}

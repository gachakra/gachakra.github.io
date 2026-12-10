import { PrivacyText } from '@/content/privacy/PrivacyText'
import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'

export function PrivacyPolicy() {
  return (
      <>
        <main className="inner-container privacy-page-content"
              aria-labelledby="privacy-title"
        >
          <PrivacyText/>
        </main>

        <section className="privacy-page-navigation"
                 aria-label="Social links"
        >
          <Elsewhere/>
        </section>
      </>
  )
}

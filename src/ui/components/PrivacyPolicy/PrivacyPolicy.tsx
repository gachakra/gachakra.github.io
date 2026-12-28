import { PrivacyText } from '@/content/privacy/PrivacyText'
import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'

/**
 * 本文の表題を main の名前に使い、SNS への導線はポリシー本文の外に置く。
 */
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

import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'

export function BusinessCard() {
  return (
      <section className="business-card inner-container" aria-label="Business card">
        <div className="images">
          <img src="/image/business-card/business-card-front.webp"
               data-full-src="/image/business-card/business-card-front-full.webp"
               width={640}
               height={1055}
               className="zoomable"
               alt="名刺表 / Business card front"
          />
          <img src="/image/business-card/business-card-back.png"
               width={1104}
               height={1821}
               className="zoomable"
               alt="名刺裏 / Business card back"
          />
        </div>
        <Elsewhere/>
      </section>
  )
}

import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'

export function BusinessCard() {
  return (
      <section className="business-card inner-container" aria-label="Business card">
        <div className="images">
          <img src="/image/business-card/business-card-front.png"
               className="zoomable"
               alt="名刺表 / Business card front"
          />
          <img src="/image/business-card/business-card-back.png"
               className="zoomable"
               alt="名刺裏 / Business card back"
          />
        </div>
        <Elsewhere/>
      </section>
  )
}

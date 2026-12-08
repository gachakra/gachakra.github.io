import { artworks } from '@/content/artworks/artworks'

export function ArtworkGallery() {
  return (
      <section className="some-doodle-works inner-container">

        <div className="description">
          <h2>Some Doodle Works</h2>
        </div>

        <div className="mm-columns inner-full-width-container">
          {artworks.map(artwork => (
              <div key={artwork.src} className="mm-columns__item">
                <img
                    className="mm-columns__img zoomable"
                    src={artwork.src}
                    data-full-src={artwork.fullSrc}
                    width={artwork.width}
                    height={artwork.height}
                    decoding="async"
                    alt={artwork.alt}
                />
              </div>
          ))}
        </div>

      </section>
  )
}

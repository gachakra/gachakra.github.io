export type Artwork = {
  src: string
  width: number
  height: number
  alt: string
  fullSrc?: string
}

export const artworks: readonly Artwork[] = [
  {
    "src": "/image/artworks/HITUJI-full.webp",
    "width": 567,
    "height": 839,
    "alt": "Sheep illustration"
  },
  {
    "src": "/image/artworks/SARU-full.webp",
    "width": 1748,
    "height": 1748,
    "alt": "Monkey illustration"
  },
  {
    "src": "/image/artworks/USAGI-full.webp",
    "width": 1772,
    "height": 1772,
    "alt": "Rabbit illustration"
  },
  {
    "src": "/image/artworks/TATSU-preview.webp",
    "width": 1500,
    "height": 1875,
    "alt": "Dragon illustration",
    "fullSrc": "/image/artworks/TATSU-full.webp"
  }
]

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
    "alt": "Kinoto No.8 Sheep Rev"
  },
  {
    "src": "/image/artworks/SARU-full.webp",
    "width": 1748,
    "height": 1748,
    "alt": "Kanoe No.9 Monkey Dev"
  },
  {
    "src": "/image/artworks/USAGI-full.webp",
    "width": 1772,
    "height": 1772,
    "alt": "Mizonoto No.4 Rabbit Arch"
  },
  {
    "src": "/image/artworks/TATSU-preview.webp",
    "width": 1500,
    "height": 1875,
    "alt": "Mizunoe No.5 Dragon Des",
    "fullSrc": "/image/artworks/TATSU-full.webp"
  }
]

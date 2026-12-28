/**
 * ギャラリーに掲載する一作品。width と height は一覧に使う src の画像寸法を表す。
 * 拡大用の画像を別に用意している場合だけ fullSrc を指定する。
 */
export type Artwork = {
  id: 'sheep' | 'monkey' | 'rabbit' | 'dragon'
  src: string
  width: number
  height: number
  alt: string
  fullSrc?: string
}

/**
 * 掲載順に並べた作品と配信用 WebP の対応表。
 * 各 id は、画像を開いたときや拡大したときの計測にも使う。
 */
export const artworks: readonly Artwork[] = [
  {
    "id": "sheep",
    "src": "/image/artworks/HITUJI-full.webp",
    "width": 567,
    "height": 839,
    "alt": "Kinoto No.8 Sheep Rev"
  },
  {
    "id": "monkey",
    "src": "/image/artworks/SARU-full.webp",
    "width": 1748,
    "height": 1748,
    "alt": "Kanoe No.9 Monkey Dev"
  },
  {
    "id": "rabbit",
    "src": "/image/artworks/USAGI-full.webp",
    "width": 1772,
    "height": 1772,
    "alt": "Mizonoto No.4 Rabbit Arch"
  },
  {
    "id": "dragon",
    "src": "/image/artworks/TATSU-preview.webp",
    "width": 1500,
    "height": 1875,
    "alt": "Mizunoe No.5 Dragon Des",
    "fullSrc": "/image/artworks/TATSU-full.webp"
  }
]

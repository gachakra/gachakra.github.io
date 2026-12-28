/**
 * 通常のリンクで文書ごと移動するためのサイト内パス。
 * 開発時のルートと、静的出力で公開している .html 付きの URL の違いをここで吸収する。
 */
export const pageLinks = {
  home: '/',
  qr: process.env.NODE_ENV === 'development' ? '/qr' : '/qr.html',
  privacy: process.env.NODE_ENV === 'development' ? '/privacy' : '/privacy.html',
} as const

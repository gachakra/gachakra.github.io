// Next dev serves route paths; the static export preserves the existing .html URLs.
export const pageLinks = {
    home: '/',
    qr: process.env.NODE_ENV === 'development' ? '/qr' : '/qr.html',
    privacy: process.env.NODE_ENV === 'development' ? '/privacy' : '/privacy.html',
} as const

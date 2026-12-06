/** Contact details and links used across the site. */
export const SITE = {
  name: 'Huurbaken',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  phoneDisplay: '020 123 4567',
  phoneHref: 'tel:+31201234567',
  email: 'info@huurbaken.nl',
  whatsapp: 'https://wa.me/31201234567',
  linkedin: 'https://www.linkedin.com/',
  instagram: 'https://www.instagram.com/'
} as const;

/**
 * Photos: drop files in /public/images and set the paths here.
 * A section shows its photo only when a path is set, so the layout never breaks on a missing file.
 */
/** credit: shown on the photo when the licence asks for attribution; empty for the owner's own photos. */
export type Photo = { src: string; credit: string };
export const PHOTOS: { cases: (Photo | null)[] } = {
  // Sources and licences: docs/photo-credits.md
  cases: [
    { src: '/images/case-prinsengracht.jpg', credit: 'Aforaseem · CC BY-SA 4.0' },
    { src: '/images/case-parklaan.jpg', credit: 'Choinowski · CC BY-SA 4.0' },
    { src: '/images/case-maliebaan.jpg', credit: 'Pieter van Everdingen · CC BY-SA 4.0' },
    { src: '/images/case-wittevilla.jpg', credit: 'Bic · CC BY-SA 4.0' },
    { src: '/images/case-willemspark.jpg', credit: 'Dqfn13 · CC BY-SA 4.0' },
    { src: '/images/case-torenvilla.jpg', credit: 'Chris Booms (RCE) · CC BY-SA 4.0' },
    { src: '/images/case-wassenaar.jpg', credit: 'Rudolphous · CC BY-SA 4.0' }
  ]
};

/** Section anchors, in the order of the main navigation links. */
export const NAV_ANCHORS = ['#how', '#cases', '#why', '#reviews', '#faq', '#offer'] as const;

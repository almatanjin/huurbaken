/** Contact details and links used across the site (test data). */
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
export const PHOTOS: { cases: (string | null)[] } = {
  cases: [null, null, null]
};

/** Section anchors, in the order of the main navigation links. */
export const NAV_ANCHORS = ['#how', '#cases', '#why', '#reviews', '#faq', '#offer'] as const;

import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/privacy'];
  return pages.flatMap((p) =>
    (['nl', 'en'] as const).map((l) => ({
      url: `${SITE.url}/${l}${p}`,
      lastModified: new Date('2026-12-06'),
      changeFrequency: 'monthly' as const,
      priority: p ? 0.3 : 1,
      alternates: { languages: { nl: `${SITE.url}/nl${p}`, en: `${SITE.url}/en${p}` } }
    }))
  );
}

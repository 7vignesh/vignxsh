import type { MetadataRoute } from 'next';
import { getAllProjectSlugs } from '@/lib/content';
import { siteConfig, siteRoutes } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteConfig.url, lastModified: now, priority: 1 },
    ...siteRoutes.map((r) => ({ url: `${siteConfig.url}${r.href}`, lastModified: now, priority: 0.8 })),
    ...getAllProjectSlugs().map((slug) => ({
      url: `${siteConfig.url}/projects/${slug}`,
      lastModified: now,
      priority: 0.6,
    })),
  ];
}

/** Site-wide constants used by metadata, nav and the command palette. */

/**
 * Canonical origin. NEXT_PUBLIC_SITE_URL overrides it; production builds fall back to the live
 * domain (the apex redirects to www) so canonical, Open Graph and sitemap URLs never point at localhost.
 */
const PRODUCTION_URL = 'https://www.vignxsh.dev';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === 'production' ? PRODUCTION_URL : 'http://localhost:3000');

export const siteConfig = {
  url: siteUrl.replace(/\/$/, ''),
  name: 'Vignesh Gopikrishnan',
  shortName: 'vignesh',
  title: 'Vignesh Gopikrishnan | Full-Stack Engineer & AI Developer Tools',
  description:
    'Full-stack engineer based in Bangalore building AI infrastructure, developer tools and backend systems. Maintainer of Fossel and contributor to open-source engineering projects.',
} as const;

export interface SiteRoute {
  label: string;
  href: string;
  /** Terminal-style command shown in the palette. */
  command: string;
}

export const siteRoutes: SiteRoute[] = [
  { label: 'projects', href: '/projects', command: 'ls ~/projects' },
  { label: 'open source', href: '/open-source', command: 'git log --author=vignesh' },
  { label: 'experience', href: '/experience', command: 'cat experience.log' },
  { label: 'hackathons', href: '/hackathons', command: 'ls ~/hackathons' },
];

/** Anchors on the home page, for the command palette. */
export const homeSections = [
  { label: 'about', id: 'about' },
  { label: 'experience', id: 'experience' },
  { label: 'open source', id: 'open-source' },
  { label: 'projects', id: 'projects' },
  { label: 'hackathons', id: 'hackathons' },
  { label: 'skills', id: 'skills' },
  { label: 'education', id: 'education' },
] as const;

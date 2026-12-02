/** Site-wide constants used by metadata, nav and the command palette. */

export const siteConfig = {
  /** Set NEXT_PUBLIC_SITE_URL in production so OG/canonical URLs are absolute. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  name: 'Vignesh Gopikrishnan',
  shortName: 'vignesh',
  title: 'Vignesh Gopikrishnan · Full Stack AI Engineer',
  description:
    'Full stack AI engineer in Bangalore building production apps, MCP tooling and agent systems with TypeScript, Node.js and React. 40+ merged open-source PRs.',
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

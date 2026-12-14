import { personalInfo, socialLinks } from '@/data/portfolio';
import { siteConfig } from '@/lib/site';

/** Person structured data. Built from the same data as the visible page, with no statistics. */
export function JsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    url: siteConfig.url,
    jobTitle: personalInfo.role,
    description: siteConfig.description,
    address: { '@type': 'PostalAddress', addressLocality: 'Bangalore', addressCountry: 'IN' },
    sameAs: socialLinks.filter((l) => l.url.startsWith('https://')).map((l) => l.url),
    knowsAbout: [
      'AI infrastructure',
      'Developer tools',
      'Model Context Protocol',
      'TypeScript',
      'Node.js',
      'React',
      'PostgreSQL',
      'SQLite',
    ],
  };
  // `<` is escaped so the JSON can never close the script element.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

import type { Metadata } from 'next';
import { getOssStats } from '@/lib/content';
import { PageHeader } from '@/components/layout/PageHeader';
import { CountUp } from '@/components/motion/CountUp';
import { OssExplorer } from '@/components/open-source/OssExplorer';

export const metadata: Metadata = {
  title: 'Open Source',
  description:
    'Merged pull requests by Vignesh Gopikrishnan to Agent-Field, OpenSRE and more: fixes, features, refactors and tests.',
  alternates: { canonical: '/open-source' },
};

export default function OpenSourcePage() {
  const s = getOssStats();
  const stats = [
    { label: 'merged', value: s.merged },
    { label: 'external', value: s.external },
    { label: 'repositories', value: s.repos },
    { label: 'in review', value: s.open },
  ];

  return (
    <>
      <PageHeader command="git log --author=vignesh --merged" title="open source">
        Fixes, features, refactors and test coverage shipped to other people&apos;s codebases — every
        entry links to the pull request on GitHub.
      </PageHeader>

      <dl className="mx-auto mb-20 grid max-w-7xl grid-cols-2 gap-px px-5 md:grid-cols-4 md:px-10">
        {stats.map((st) => (
          <div key={st.label} className="flex flex-col-reverse gap-1 border-t border-line py-6">
            <dt className="font-mono text-xs text-muted">{st.label}</dt>
            <dd className="text-4xl font-semibold tracking-tighter">
              <CountUp value={st.value} />
            </dd>
          </div>
        ))}
      </dl>

      <OssExplorer />
    </>
  );
}

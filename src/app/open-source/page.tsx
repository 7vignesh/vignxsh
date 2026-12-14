import type { Metadata } from 'next';
import { getOssStats } from '@/lib/content';
import { PageHeader } from '@/components/layout/PageHeader';
import { CountUp } from '@/components/motion/CountUp';
import { OssExplorer } from '@/components/open-source/OssExplorer';

export const metadata: Metadata = {
  title: 'Open Source',
  description:
    'Merged and open pull requests by Vignesh Gopikrishnan to repositories he does not own, including AgentField, CodeAF and OpenSRE. Updated from the GitHub API.',
  alternates: { canonical: '/open-source' },
};

export default function OpenSourcePage() {
  const s = getOssStats();
  const stats = [
    { label: 'merged external pull requests', value: s.merged },
    { label: 'external repositories', value: s.repos },
    { label: 'open external pull requests', value: s.open },
    { label: 'maintained projects', value: s.maintained },
  ];

  return (
    <>
      <PageHeader command="git log --author=vignesh --merged" title="open source">
        Fixes, features, refactors and test coverage shipped to other people&apos;s codebases. Every
        entry links to the pull request on GitHub. My own repositories are not counted here.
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

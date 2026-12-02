import type { Metadata } from 'next';
import { hackathons } from '@/data/portfolio';
import { PageHeader } from '@/components/layout/PageHeader';
import { HackathonList } from '@/components/sections/Hackathons';

export const metadata: Metadata = {
  title: 'Hackathons',
  description:
    'Hackathon projects by Vignesh Gopikrishnan: Warden (Kiroween 2026) and SpecTruth (Ready, Spec, Ship).',
  alternates: { canonical: '/hackathons' },
};

export default function HackathonsPage() {
  return (
    <>
      <PageHeader command="ls ~/hackathons" title="hackathons">
        {hackathons.length} hackathons so far. Each project links to the live build and the source.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-10">
        <HackathonList />
      </div>
    </>
  );
}

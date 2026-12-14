/**
 * Public contribution data. Merged and open pull requests come from the generated snapshot
 * (src/data/github-snapshot.json, refreshed by `npm run sync:github`) and only ever cover
 * repositories I do not own. Direct commits are listed by hand because GitHub does not
 * surface them as pull requests.
 */
import snapshotJson from './github-snapshot.json';
import { validateSnapshot } from '@/lib/github-snapshot';
import type { GithubSnapshot, MergedPullRequest, OpenPullRequest } from '@/types/github';

export type { MergedPullRequest, OpenPullRequest };

/** Throws at build time if the committed snapshot is malformed. */
export const githubSnapshot: GithubSnapshot = validateSnapshot(snapshotJson);

export const mergedPullRequests: MergedPullRequest[] = githubSnapshot.mergedPullRequests;

/** Open, non-draft pull requests. */
export const openPullRequests: OpenPullRequest[] = githubSnapshot.openPullRequests.filter((p) => !p.draft);

export const draftPullRequests: OpenPullRequest[] = githubSnapshot.openPullRequests.filter((p) => p.draft);

export interface DirectCommit {
  sha: string;
  title: string;
  url: string;
  committedAt: string;
}

export const advayaDirectCommits: DirectCommit[] = [
  { sha: 'b830607', title: 'Optimized frontend and backend', url: 'https://github.com/ritik0506/ADVAYA/commit/b830607c4ff34879fce5c668258aa63c12ffd9ee', committedAt: '2026-02-15' },
  { sha: '2d5e422', title: 'Sorted team registration flow', url: 'https://github.com/ritik0506/ADVAYA/commit/2d5e4226000cd7e5f68514a8c25686946fc64c3b', committedAt: '2026-02-15' },
  { sha: '70368dc', title: 'Optimized the mobile view', url: 'https://github.com/ritik0506/ADVAYA/commit/70368dcaacdb547e823f37be08e2a65538dd3b38', committedAt: '2026-02-15' },
  { sha: '2853ae0', title: 'Optimized overall performance', url: 'https://github.com/ritik0506/ADVAYA/commit/2853ae09e97ef4ff8db42aeda339d997e6aed45f', committedAt: '2026-02-15' },
  { sha: '1ec3de3', title: 'Testing and verification', url: 'https://github.com/ritik0506/ADVAYA/commit/1ec3de3df05d063c906178fa7e342323b40da907', committedAt: '2026-02-15' },
  { sha: 'e63476b', title: 'Completed backend setup', url: 'https://github.com/ritik0506/ADVAYA/commit/e63476bfa494cc7de345d7c206a5115762ac2575', committedAt: '2026-02-15' },
];

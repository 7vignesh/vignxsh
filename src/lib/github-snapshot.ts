/**
 * Pure helpers for the GitHub contribution snapshot (src/data/github-snapshot.json).
 * Shared by scripts/github-sync.mts and the data adapter. No Node APIs, no path aliases and
 * only erasable TypeScript syntax, so it also runs under plain `node` type stripping.
 */
import type { GithubSnapshot, MergedPullRequest, OpenPullRequest } from '../types/github.ts';

export const USERNAME = '7vignesh';

/** Raw pull-request node as returned by the GraphQL search query. */
export interface RawPullRequestNode {
  number?: number;
  title?: string;
  url?: string;
  state?: string;
  isDraft?: boolean;
  merged?: boolean;
  mergedAt?: string | null;
  createdAt?: string;
  repository?: { nameWithOwner: string; isPrivate: boolean; owner: { login: string } };
}

export const isOwnRepository = (ownerLogin: string, username: string): boolean =>
  ownerLogin.toLowerCase() === username.toLowerCase();

const byMergedNewest = (a: MergedPullRequest, b: MergedPullRequest) =>
  b.mergedAt.localeCompare(a.mergedAt) || a.repository.localeCompare(b.repository) || b.number - a.number;

const byOpenNewest = (a: OpenPullRequest, b: OpenPullRequest) =>
  Number(a.draft) - Number(b.draft) ||
  b.createdAt.localeCompare(a.createdAt) ||
  a.repository.localeCompare(b.repository) ||
  b.number - a.number;

/**
 * Turns raw search nodes into snapshot entries.
 * Skips private repositories, repositories owned by `username`, malformed nodes and
 * closed-without-merge PRs. Duplicate URLs collapse to one entry. Output order is deterministic.
 */
export function normalizePullRequests(
  nodes: RawPullRequestNode[],
  username: string,
): { merged: MergedPullRequest[]; open: OpenPullRequest[] } {
  const merged = new Map<string, MergedPullRequest>();
  const open = new Map<string, OpenPullRequest>();

  for (const n of nodes) {
    if (!n.url || !n.title || !n.repository || typeof n.number !== 'number') continue;
    if (n.repository.isPrivate) continue;
    if (isOwnRepository(n.repository.owner.login, username)) continue;
    const repository = n.repository.nameWithOwner;

    if (n.merged === true) {
      if (!n.mergedAt) continue;
      merged.set(n.url, { repository, number: n.number, title: n.title, url: n.url, mergedAt: n.mergedAt });
    } else if (n.state === 'OPEN' && n.createdAt) {
      open.set(n.url, {
        repository,
        number: n.number,
        title: n.title,
        url: n.url,
        createdAt: n.createdAt,
        draft: n.isDraft === true,
      });
    }
    // CLOSED without a merge is intentionally dropped.
  }

  return {
    merged: [...merged.values()].sort(byMergedNewest),
    open: [...open.values()].sort(byOpenNewest),
  };
}

/* ---------- validation ---------- */

export class SnapshotValidationError extends Error {}

const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

/** Throws SnapshotValidationError unless `value` is a well-formed, external-only snapshot. */
export function validateSnapshot(value: unknown): GithubSnapshot {
  const fail = (msg: string): never => {
    throw new SnapshotValidationError(msg);
  };
  if (typeof value !== 'object' || value === null) return fail('snapshot must be an object');
  const s = value as Record<string, unknown>;
  if (s.schemaVersion !== 1) fail('unsupported schemaVersion');
  if (typeof s.username !== 'string' || !s.username) fail('username missing');
  if (typeof s.generatedAt !== 'string' || !ISO_RE.test(s.generatedAt)) fail('generatedAt must be an ISO UTC timestamp');
  if (typeof s.source !== 'string') fail('source missing');
  if (!Array.isArray(s.mergedPullRequests)) fail('mergedPullRequests must be an array');
  if (!Array.isArray(s.openPullRequests)) fail('openPullRequests must be an array');
  const username = s.username as string;

  const seen = new Set<string>();
  const checkCommon = (pr: Record<string, unknown>, where: string) => {
    const { repository, number, title, url } = pr;
    if (typeof repository !== 'string' || !REPO_RE.test(repository)) fail(`${where}: bad repository`);
    if (!Number.isInteger(number) || (number as number) <= 0) fail(`${where}: bad number`);
    if (typeof title !== 'string' || !title.trim()) fail(`${where}: empty title`);
    if (url !== `https://github.com/${repository as string}/pull/${number as number}`) fail(`${where}: url does not match repository and number`);
    if (isOwnRepository((repository as string).split('/')[0], username)) fail(`${where}: own repository in an external-only snapshot`);
    if (seen.has(url as string)) fail(`${where}: duplicate pull request`);
    seen.add(url as string);
  };

  for (const raw of s.mergedPullRequests as Record<string, unknown>[]) {
    checkCommon(raw, `merged ${String(raw?.url)}`);
    if (typeof raw.mergedAt !== 'string' || !ISO_RE.test(raw.mergedAt)) fail(`merged ${String(raw.url)}: bad mergedAt`);
  }
  for (const raw of s.openPullRequests as Record<string, unknown>[]) {
    checkCommon(raw, `open ${String(raw?.url)}`);
    if (typeof raw.createdAt !== 'string' || !ISO_RE.test(raw.createdAt)) fail(`open ${String(raw.url)}: bad createdAt`);
    if (typeof raw.draft !== 'boolean') fail(`open ${String(raw.url)}: draft must be boolean`);
  }
  return value as GithubSnapshot;
}

/* ---------- snapshot assembly and comparison (pure) ---------- */

export function buildSnapshot(input: {
  merged: MergedPullRequest[];
  open: OpenPullRequest[];
  username: string;
  generatedAt: string;
}): GithubSnapshot {
  return {
    schemaVersion: 1,
    username: input.username,
    generatedAt: input.generatedAt,
    source: 'GitHub GraphQL search API, public pull requests to repositories not owned by the user',
    mergedPullRequests: input.merged,
    openPullRequests: input.open,
  };
}

/** True when two snapshots hold the same data. `generatedAt` is ignored on purpose. */
export function snapshotsEqual(a: GithubSnapshot, b: GithubSnapshot): boolean {
  const strip = (s: GithubSnapshot) => JSON.stringify({ ...s, generatedAt: '' });
  return strip(a) === strip(b);
}

export class RegressionError extends Error {}

/**
 * A merged PR cannot become un-merged, so a fresh fetch that is missing one the previous
 * snapshot knew about is treated as partial or wrong data (unless `force` is set).
 */
export function assertNoRegression(previous: GithubSnapshot | undefined, next: GithubSnapshot, force = false): void {
  if (!previous || force) return;
  const nextUrls = new Set(next.mergedPullRequests.map((p) => p.url));
  const missing = previous.mergedPullRequests.filter((p) => !nextUrls.has(p.url));
  if (missing.length > 0) {
    throw new RegressionError(
      `refusing to overwrite: ${missing.length} previously merged PR(s) are missing from the new data (e.g. ${missing[0].url}). Use --force if this is intended.`,
    );
  }
}

export const serializeSnapshot = (s: GithubSnapshot): string => `${JSON.stringify(s, null, 2)}\n`;


/**
 * Refreshes src/data/github-snapshot.json from the GitHub GraphQL search API.
 *
 *   npm run sync:github              fetch and rewrite the snapshot if anything changed
 *   npm run sync:github -- --dry-run fetch and report, never write
 *   npm run sync:github -- --force   accept a snapshot that drops previously known merged PRs
 *
 * Only public pull requests to repositories the user does not own are stored. The existing
 * snapshot is left untouched when a request fails, pagination is incomplete or the new data
 * would lose merged PRs, so the site always builds from the last valid data.
 *
 * Runs on plain Node (type stripping): no dependencies, erasable TypeScript syntax only.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { GithubSnapshot } from '../src/types/github.ts';
import {
  USERNAME,
  assertNoRegression,
  buildSnapshot,
  normalizePullRequests,
  serializeSnapshot,
  snapshotsEqual,
  validateSnapshot,
  type RawPullRequestNode,
} from '../src/lib/github-snapshot.ts';

/** Resolved lazily so importing this module (for tests) never depends on the module URL scheme. */
const snapshotPath = (): string => fileURLToPath(new URL('../src/data/github-snapshot.json', import.meta.url));
const GRAPHQL_URL = 'https://api.github.com/graphql';
/** GitHub search never returns more than 1000 results for one query. */
const SEARCH_RESULT_CAP = 1000;
const MAX_PAGES = 12;
const MAX_ATTEMPTS = 4;
const MAX_WAIT_MS = 120_000;

/* ---------- raw GitHub shapes ---------- */

interface SearchData {
  search: {
    issueCount: number;
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: RawPullRequestNode[];
  };
}

const SEARCH_QUERY = `query($q: String!, $cursor: String) {
  search(query: $q, type: ISSUE, first: 100, after: $cursor) {
    issueCount
    pageInfo { hasNextPage endCursor }
    nodes {
      ... on PullRequest {
        number title url state isDraft merged mergedAt createdAt
        repository { nameWithOwner isPrivate owner { login } }
      }
    }
  }
}`;

/* ---------- GitHub access ---------- */

export interface HttpDeps {
  fetch: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
}

export const defaultDeps: HttpDeps = {
  fetch: (...args) => fetch(...args),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => Date.now(),
};

export class GithubApiError extends Error {}

/** Milliseconds to wait before retrying a rate-limited response, or null if it is not rate limiting. */
export function rateLimitWaitMs(res: Pick<Response, 'status' | 'headers'>, now: number): number | null {
  if (res.status !== 403 && res.status !== 429) return null;
  const retryAfter = res.headers.get('retry-after');
  if (retryAfter && Number.isFinite(Number(retryAfter))) return Math.max(1000, Number(retryAfter) * 1000);
  if (res.headers.get('x-ratelimit-remaining') === '0') {
    const reset = Number(res.headers.get('x-ratelimit-reset'));
    if (Number.isFinite(reset) && reset > 0) return Math.max(1000, reset * 1000 - now + 1000);
  }
  return res.status === 429 ? 30_000 : null;
}

export async function graphql<T>(
  token: string,
  query: string,
  variables: Record<string, unknown>,
  deps: HttpDeps = defaultDeps,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    let res: Response;
    try {
      res = await deps.fetch(GRAPHQL_URL, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          'content-type': 'application/json',
          'user-agent': 'vignxsh-portfolio-sync',
        },
        body: JSON.stringify({ query, variables }),
      });
    } catch (err) {
      if (attempt >= MAX_ATTEMPTS) throw new GithubApiError(`network error: ${(err as Error).message}`);
      await deps.sleep(1000 * 2 ** attempt);
      continue;
    }

    const wait = rateLimitWaitMs(res, deps.now());
    if (wait !== null) {
      if (wait > MAX_WAIT_MS || attempt >= MAX_ATTEMPTS) throw new GithubApiError(`rate limited (retry in ${Math.ceil(wait / 1000)}s)`);
      await deps.sleep(wait);
      continue;
    }
    if (res.status >= 500) {
      if (attempt >= MAX_ATTEMPTS) throw new GithubApiError(`GitHub returned ${res.status}`);
      await deps.sleep(1000 * 2 ** attempt);
      continue;
    }
    if (!res.ok) throw new GithubApiError(`GitHub returned ${res.status}`);

    const body = (await res.json()) as { data?: T; errors?: { type?: string; message: string }[] };
    if (body.errors?.length) {
      if (body.errors.some((e) => e.type === 'RATE_LIMITED') && attempt < MAX_ATTEMPTS) {
        await deps.sleep(Math.min(MAX_WAIT_MS, 30_000 * attempt));
        continue;
      }
      throw new GithubApiError(body.errors.map((e) => e.message).join('; '));
    }
    if (!body.data) throw new GithubApiError('GitHub returned no data');
    return body.data;
  }
}

/** Fetches every page of one search. Throws unless all `issueCount` results were retrieved. */
export async function fetchSearchAll(
  token: string,
  searchQuery: string,
  deps: HttpDeps = defaultDeps,
): Promise<RawPullRequestNode[]> {
  const nodes: RawPullRequestNode[] = [];
  let cursor: string | null = null;
  let issueCount = 0;
  for (let page = 0; ; page++) {
    if (page >= MAX_PAGES) throw new GithubApiError(`too many pages for "${searchQuery}"`);
    const data: SearchData = await graphql<SearchData>(token, SEARCH_QUERY, { q: searchQuery, cursor }, deps);
    issueCount = data.search.issueCount;
    nodes.push(...data.search.nodes);
    if (!data.search.pageInfo.hasNextPage) break;
    cursor = data.search.pageInfo.endCursor;
  }
  if (issueCount > SEARCH_RESULT_CAP) throw new GithubApiError(`"${searchQuery}" matches ${issueCount} results; search is capped at ${SEARCH_RESULT_CAP}`);
  if (nodes.length !== issueCount) throw new GithubApiError(`incomplete pagination for "${searchQuery}": received ${nodes.length} of ${issueCount}`);
  return nodes;
}

export interface SyncResult {
  snapshot: GithubSnapshot;
  /** False when the fetched data equals the previous snapshot (nothing should be written). */
  changed: boolean;
}

/** Fetch, normalise, validate and compare. Performs no file IO. */
export async function runSync(opts: {
  token: string;
  username: string;
  previous?: GithubSnapshot;
  force?: boolean;
  deps?: HttpDeps;
  generatedAt?: string;
}): Promise<SyncResult> {
  const { token, username, previous, force = false, deps = defaultDeps } = opts;
  const base = `is:pr is:public author:${username} -user:${username}`;
  const [mergedNodes, openNodes] = await Promise.all([
    fetchSearchAll(token, `${base} is:merged`, deps),
    fetchSearchAll(token, `${base} is:open`, deps),
  ]);
  const { merged } = normalizePullRequests(mergedNodes, username);
  const { open } = normalizePullRequests(openNodes, username);

  const generatedAt = opts.generatedAt ?? new Date(deps.now()).toISOString().replace(/\.\d{3}Z$/, 'Z');
  const next = validateSnapshot(buildSnapshot({ merged, open, username, generatedAt }));
  assertNoRegression(previous, next, force);

  if (previous && snapshotsEqual(previous, next)) return { snapshot: previous, changed: false };
  return { snapshot: next, changed: true };
}

/* ---------- CLI ---------- */

function resolveToken(): string | undefined {
  const fromEnv = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (fromEnv) return fromEnv;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || undefined;
  } catch {
    return undefined;
  }
}

function loadPrevious(): GithubSnapshot | undefined {
  if (!existsSync(snapshotPath())) return undefined;
  try {
    return validateSnapshot(JSON.parse(readFileSync(snapshotPath(), 'utf8')));
  } catch (err) {
    console.warn(`warning: existing snapshot is invalid and will not be used as a baseline (${(err as Error).message})`);
    return undefined;
  }
}

export async function main(argv: string[]): Promise<number> {
  const dryRun = argv.includes('--dry-run');
  const force = argv.includes('--force');
  const token = resolveToken();
  if (!token) {
    console.error('error: set GITHUB_TOKEN (or sign in with `gh auth login`) to read the GitHub API. Snapshot left unchanged.');
    return 1;
  }
  const previous = loadPrevious();
  try {
    const { snapshot, changed } = await runSync({ token, username: USERNAME, previous, force });
    const was = previous ? `${previous.mergedPullRequests.length} merged, ${previous.openPullRequests.length} open` : 'none';
    console.log(`fetched: ${snapshot.mergedPullRequests.length} merged, ${snapshot.openPullRequests.length} open (previous: ${was})`);
    if (!changed) {
      console.log('no changes; snapshot not rewritten');
    } else if (dryRun) {
      console.log('dry run; snapshot not written');
    } else {
      writeFileSync(snapshotPath(), serializeSnapshot(snapshot));
      console.log(`wrote ${snapshotPath()}`);
    }
    return 0;
  } catch (err) {
    console.error(`error: ${(err as Error).message}. Snapshot left unchanged.`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}

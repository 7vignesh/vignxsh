import { describe, it, expect, vi } from 'vitest';
import {
  RegressionError,
  SnapshotValidationError,
  assertNoRegression,
  buildSnapshot,
  normalizePullRequests,
  serializeSnapshot,
  snapshotsEqual,
  validateSnapshot,
  type RawPullRequestNode,
} from './github-snapshot';
// The sync script is plain ESM that Node runs directly; import its exports for the IO-level tests.
import {
  GithubApiError,
  fetchSearchAll,
  graphql,
  rateLimitWaitMs,
  runSync,
  type HttpDeps,
} from '../../scripts/github-sync.mts';
import type { GithubSnapshot } from '@/types/github';

const ME = '7vignesh';

const node = (over: Partial<RawPullRequestNode> & { repo?: string; owner?: string; isPrivate?: boolean } = {}): RawPullRequestNode => {
  const { repo = 'Agent-Field/agentfield', owner, isPrivate = false, ...rest } = over;
  const number = rest.number ?? 1;
  return {
    number,
    title: `PR ${number}`,
    url: `https://github.com/${repo}/pull/${number}`,
    state: 'MERGED',
    isDraft: false,
    merged: true,
    mergedAt: '2026-11-23T14:29:13Z',
    createdAt: '2026-11-20T10:00:00Z',
    repository: { nameWithOwner: repo, isPrivate, owner: { login: owner ?? repo.split('/')[0] } },
    ...rest,
  };
};

describe('normalizePullRequests', () => {
  it('keeps merged external PRs and drops my own repositories, case-insensitively', () => {
    const { merged } = normalizePullRequests(
      [
        node({ number: 1 }),
        node({ number: 2, repo: '7vignesh/fossel' }),
        node({ number: 3, repo: 'someone/else', owner: '7VIGNESH' }),
      ],
      ME,
    );
    expect(merged.map((p) => p.number)).toEqual([1]);
  });

  it('never counts closed, unmerged PRs as merged or open', () => {
    const { merged, open } = normalizePullRequests(
      [node({ number: 5, state: 'CLOSED', merged: false, mergedAt: null })],
      ME,
    );
    expect(merged).toEqual([]);
    expect(open).toEqual([]);
  });

  it('trusts the merged flag, not a stray merge timestamp on an unmerged PR', () => {
    const { merged } = normalizePullRequests(
      [node({ number: 6, state: 'CLOSED', merged: false, mergedAt: '2026-11-23T14:29:13Z' })],
      ME,
    );
    expect(merged).toEqual([]);
  });

  it('does not treat a merged PR without a merge timestamp as merged', () => {
    const { merged } = normalizePullRequests([node({ mergedAt: null })], ME);
    expect(merged).toEqual([]);
  });

  it('separates open PRs from drafts and never lists a merged PR as open', () => {
    const { merged, open } = normalizePullRequests(
      [
        node({ number: 10, state: 'OPEN', merged: false, mergedAt: null }),
        node({ number: 11, state: 'OPEN', merged: false, mergedAt: null, isDraft: true }),
        node({ number: 12 }),
      ],
      ME,
    );
    expect(open.find((p) => p.number === 10)?.draft).toBe(false);
    expect(open.find((p) => p.number === 11)?.draft).toBe(true);
    expect(merged.map((p) => p.number)).toEqual([12]);
    expect(open.some((p) => p.number === 12)).toBe(false);
  });

  it('excludes private repositories so their names never reach the snapshot', () => {
    const { merged, open } = normalizePullRequests(
      [
        node({ repo: 'secret-org/private-repo', isPrivate: true }),
        node({ number: 2, repo: 'secret-org/private-repo', isPrivate: true, state: 'OPEN', merged: false, mergedAt: null }),
      ],
      ME,
    );
    expect(merged).toEqual([]);
    expect(open).toEqual([]);
  });

  it('deduplicates by URL', () => {
    const { merged } = normalizePullRequests([node({ number: 7 }), node({ number: 7 }), node({ number: 7 })], ME);
    expect(merged).toHaveLength(1);
  });

  it('skips malformed nodes instead of throwing', () => {
    const bad: RawPullRequestNode[] = [{}, { number: 1 }, { url: 'x', title: 't' }];
    expect(normalizePullRequests(bad, ME)).toEqual({ merged: [], open: [] });
  });

  it('sorts merged PRs newest first with a deterministic tiebreak, regardless of input order', () => {
    const nodes = [
      node({ number: 1, mergedAt: '2026-01-01T00:00:00Z' }),
      node({ number: 3, mergedAt: '2026-03-01T00:00:00Z' }),
      node({ number: 2, mergedAt: '2026-03-01T00:00:00Z' }),
      node({ number: 4, repo: 'Tracer-Cloud/opensre', mergedAt: '2026-03-01T00:00:00Z' }),
    ];
    const a = normalizePullRequests(nodes, ME).merged;
    const b = normalizePullRequests([...nodes].reverse(), ME).merged;
    expect(a).toEqual(b);
    expect(a.map((p) => p.number)).toEqual([3, 2, 4, 1]);
  });
});

const snapshot = (over: Partial<GithubSnapshot> = {}): GithubSnapshot => ({
  ...buildSnapshot({
    merged: normalizePullRequests([node({ number: 1 }), node({ number: 2, repo: 'Tracer-Cloud/opensre' })], ME).merged,
    open: normalizePullRequests([node({ number: 9, state: 'OPEN', merged: false, mergedAt: null })], ME).open,
    username: ME,
    generatedAt: '2026-12-14T03:17:00Z',
  }),
  ...over,
});

describe('validateSnapshot', () => {
  it('accepts a well-formed snapshot', () => {
    expect(() => validateSnapshot(snapshot())).not.toThrow();
  });

  it('accepts the committed snapshot', async () => {
    const committed = (await import('@/data/github-snapshot.json')).default;
    expect(() => validateSnapshot(committed)).not.toThrow();
  });

  it.each([
    ['not an object', null],
    ['wrong schemaVersion', { ...snapshot(), schemaVersion: 2 }],
    ['bad timestamp', { ...snapshot(), generatedAt: 'yesterday' }],
    ['merged not an array', { ...snapshot(), mergedPullRequests: {} }],
    [
      'url that does not match the repository',
      { ...snapshot(), mergedPullRequests: [{ ...snapshot().mergedPullRequests[0], url: 'https://example.com/x' }] },
    ],
    [
      'own repository',
      {
        ...snapshot(),
        mergedPullRequests: [
          { repository: '7vignesh/fossel', number: 1, title: 't', url: 'https://github.com/7vignesh/fossel/pull/1', mergedAt: '2026-01-01T00:00:00Z' },
        ],
      },
    ],
    ['duplicate PR', { ...snapshot(), mergedPullRequests: [snapshot().mergedPullRequests[0], snapshot().mergedPullRequests[0]] }],
    ['open PR without draft flag', { ...snapshot(), openPullRequests: [{ ...snapshot().openPullRequests[0], draft: undefined }] }],
  ])('rejects %s', (_name, value) => {
    expect(() => validateSnapshot(value)).toThrow(SnapshotValidationError);
  });
});

describe('snapshot comparison and serialisation', () => {
  it('ignores generatedAt when deciding whether anything changed', () => {
    expect(snapshotsEqual(snapshot(), snapshot({ generatedAt: '2027-01-01T00:00:00Z' }))).toBe(true);
  });

  it('detects a real change', () => {
    const next = snapshot({ mergedPullRequests: snapshot().mergedPullRequests.slice(1) });
    expect(snapshotsEqual(snapshot(), next)).toBe(false);
  });

  it('serialises with a trailing newline and stable key order', () => {
    const text = serializeSnapshot(snapshot());
    expect(text.endsWith('}\n')).toBe(true);
    expect(serializeSnapshot(snapshot())).toBe(text);
  });
});

describe('assertNoRegression', () => {
  it('allows additions and no previous snapshot', () => {
    expect(() => assertNoRegression(undefined, snapshot())).not.toThrow();
    const prev = snapshot({ mergedPullRequests: snapshot().mergedPullRequests.slice(1) });
    expect(() => assertNoRegression(prev, snapshot())).not.toThrow();
  });

  it('refuses to lose a previously merged PR, unless forced', () => {
    const next = snapshot({ mergedPullRequests: snapshot().mergedPullRequests.slice(1) });
    expect(() => assertNoRegression(snapshot(), next)).toThrow(RegressionError);
    expect(() => assertNoRegression(snapshot(), next, true)).not.toThrow();
  });

  it('refuses an empty result over a populated snapshot', () => {
    expect(() => assertNoRegression(snapshot(), snapshot({ mergedPullRequests: [] }))).toThrow(RegressionError);
  });
});

/* ---------- GitHub access, with a fake fetch ---------- */

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' }, ...init });

const page = (nodes: RawPullRequestNode[], opts: { issueCount?: number; next?: string | null } = {}) =>
  json({
    data: {
      search: {
        issueCount: opts.issueCount ?? nodes.length,
        pageInfo: { hasNextPage: Boolean(opts.next), endCursor: opts.next ?? null },
        nodes,
      },
    },
  });

const deps = (fetchImpl: (url: string, init?: RequestInit) => Promise<Response>): HttpDeps & { sleeps: number[] } => {
  const sleeps: number[] = [];
  return {
    fetch: vi.fn(fetchImpl) as unknown as typeof fetch,
    sleep: async (ms: number) => {
      sleeps.push(ms);
    },
    now: () => Date.parse('2026-12-14T03:17:00Z'),
    sleeps,
  };
};

describe('fetchSearchAll', () => {
  it('follows pagination and returns every node', async () => {
    const pages = [
      page([node({ number: 1 }), node({ number: 2 })], { issueCount: 3, next: 'c1' }),
      page([node({ number: 3 })], { issueCount: 3 }),
    ];
    const d = deps(async () => pages.shift()!);
    const nodes = await fetchSearchAll('t', 'q', d);
    expect(nodes.map((n) => n.number)).toEqual([1, 2, 3]);
    expect(d.fetch).toHaveBeenCalledTimes(2);
  });

  it('fails when pagination ends before issueCount is reached', async () => {
    const d = deps(async () => page([node({ number: 1 })], { issueCount: 5 }));
    await expect(fetchSearchAll('t', 'q', d)).rejects.toThrow(/incomplete pagination/);
  });

  it('refuses a search that hits the 1000 result cap', async () => {
    const d = deps(async () => page([node({ number: 1 })], { issueCount: 1500 }));
    await expect(fetchSearchAll('t', 'q', d)).rejects.toThrow(/capped/);
  });
});

describe('graphql', () => {
  it('retries a 502 with backoff and then succeeds', async () => {
    const responses = [new Response('bad gateway', { status: 502 }), page([node()])];
    const d = deps(async () => responses.shift()!);
    await expect(graphql('t', 'query', {}, d)).resolves.toBeTruthy();
    expect(d.sleeps).toHaveLength(1);
  });

  it('waits out a primary rate limit using the reset header', async () => {
    const reset = String(Math.floor(Date.parse('2026-12-14T03:17:30Z') / 1000));
    const responses = [
      new Response('limited', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': reset } }),
      page([node()]),
    ];
    const d = deps(async () => responses.shift()!);
    await graphql('t', 'query', {}, d);
    expect(d.sleeps[0]).toBeGreaterThanOrEqual(30_000);
  });

  it('gives up instead of sleeping for a very long rate limit window', async () => {
    const reset = String(Math.floor(Date.parse('2026-12-14T05:00:00Z') / 1000));
    const d = deps(async () => new Response('limited', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': reset } }));
    await expect(graphql('t', 'query', {}, d)).rejects.toThrow(/rate limited/);
    expect(d.sleeps).toEqual([]);
  });

  it('does not retry a 401', async () => {
    const d = deps(async () => new Response('nope', { status: 401 }));
    await expect(graphql('t', 'query', {}, d)).rejects.toThrow(GithubApiError);
    expect(d.fetch).toHaveBeenCalledTimes(1);
  });

  it('turns GraphQL errors into a failure', async () => {
    const d = deps(async () => json({ errors: [{ message: 'boom' }] }));
    await expect(graphql('t', 'query', {}, d)).rejects.toThrow('boom');
  });

  it('gives up after repeated network errors', async () => {
    const d = deps(async () => {
      throw new Error('ECONNRESET');
    });
    await expect(graphql('t', 'query', {}, d)).rejects.toThrow(/network error/);
  });

  it('rateLimitWaitMs ignores ordinary errors', () => {
    expect(rateLimitWaitMs({ status: 404, headers: new Headers() }, 0)).toBeNull();
    expect(rateLimitWaitMs({ status: 403, headers: new Headers() }, 0)).toBeNull();
    expect(rateLimitWaitMs({ status: 429, headers: new Headers({ 'retry-after': '7' }) }, 0)).toBe(7000);
  });
});

describe('runSync', () => {
  const router = (mergedNodes: RawPullRequestNode[], openNodes: RawPullRequestNode[]) =>
    deps(async (_url, init) => {
      const { variables } = JSON.parse(String(init?.body)) as { variables: { q: string } };
      return page(variables.q.includes('is:merged') ? mergedNodes : openNodes);
    });

  it('builds a snapshot from both searches and excludes own repositories', async () => {
    const d = router(
      [node({ number: 1 }), node({ number: 2, repo: '7vignesh/stackforge' })],
      [node({ number: 3, state: 'OPEN', merged: false, mergedAt: null }), node({ number: 4, state: 'OPEN', merged: false, mergedAt: null, isDraft: true })],
    );
    const { snapshot: s, changed } = await runSync({ token: 't', username: ME, deps: d });
    expect(changed).toBe(true);
    expect(s.mergedPullRequests.map((p) => p.number)).toEqual([1]);
    expect(s.openPullRequests.map((p) => [p.number, p.draft])).toEqual([[3, false], [4, true]]);
    const queries = (d.fetch as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls.map(
      ([, init]) => (JSON.parse(String(init.body)) as { variables: { q: string } }).variables.q,
    );
    expect(queries.every((q) => q.includes('is:public') && q.includes('-user:7vignesh') && q.includes('author:7vignesh'))).toBe(true);
  });

  it('reports no change, and keeps the previous object, when the data is identical', async () => {
    const previous = snapshot();
    const d = router(
      [node({ number: 1 }), node({ number: 2, repo: 'Tracer-Cloud/opensre' })],
      [node({ number: 9, state: 'OPEN', merged: false, mergedAt: null })],
    );
    const result = await runSync({ token: 't', username: ME, previous, deps: d, generatedAt: '2027-01-01T00:00:00Z' });
    expect(result.changed).toBe(false);
    expect(result.snapshot).toBe(previous);
  });

  it('fails, so the caller keeps the old snapshot, when a request fails', async () => {
    const d = deps(async () => new Response('down', { status: 500 }));
    await expect(runSync({ token: 't', username: ME, previous: snapshot(), deps: d })).rejects.toThrow(GithubApiError);
  });

  it('fails instead of replacing a populated snapshot with an empty result', async () => {
    const d = router([], []);
    await expect(runSync({ token: 't', username: ME, previous: snapshot(), deps: d })).rejects.toThrow(RegressionError);
  });

  it('fails when only one of the two searches is incomplete', async () => {
    const d = deps(async (_url, init) => {
      const { variables } = JSON.parse(String(init?.body)) as { variables: { q: string } };
      return variables.q.includes('is:merged') ? page([node()], { issueCount: 4 }) : page([]);
    });
    await expect(runSync({ token: 't', username: ME, deps: d })).rejects.toThrow(/incomplete pagination/);
  });
});

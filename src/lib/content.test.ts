import { describe, it, expect } from 'vitest';
import {
  getProjectBySlug,
  getFeaturedProjects,
  getAdjacentProjects,
  getAllProjectSlugs,
  getOssStats,
  groupPrsByRepo,
  getRecentPrs,
  getRepoDisplayName,
  formatShortDate,
  getDomainLabel,
  splitTitle,
  getRepoShortName,
  getContributionRepos,
  getOpenPrsByRepo,
  getLatestMerge,
  getMaintainedProjects,
  getProjectSummary,
} from './content';
import { projects } from '@/data/portfolio';
import {
  mergedPullRequests,
  openPullRequests,
  draftPullRequests,
  advayaDirectCommits,
  githubSnapshot,
} from '@/data/openSource';

describe('projects selectors', () => {
  it('slugs are unique and URL-safe', () => {
    const slugs = getAllProjectSlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('ids are unique', () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('getProjectBySlug finds a project and returns undefined for unknown', () => {
    expect(getProjectBySlug('stackforge')?.title).toMatch(/StackForge/);
    expect(getProjectBySlug('loop-engine')?.title).toMatch(/^Loop Engine/);
    expect(getProjectBySlug('does-not-exist')).toBeUndefined();
  });

  it('keeps every project that existed before the refresh reachable by its old slug', () => {
    for (const slug of [
      'stackforge', 'fossel', 'folio', 'skannr', 'pgpulse', 'gymapp', 'traceai',
      'blogpost', 'realtime-chat', 'sorting-visualizer', 'medexplain',
    ]) {
      expect(getProjectBySlug(slug), slug).toBeDefined();
    }
  });

  it('features exactly the intended six projects, in homepage order', () => {
    expect(getFeaturedProjects().map((p) => p.slug)).toEqual([
      'fossel', 'skannr', 'loop-engine', 'stackforge', 'pgpulse', 'folio',
    ]);
  });

  it('getFeaturedProjects respects limit and keeps data order', () => {
    const top = getFeaturedProjects(3);
    expect(top.map((p) => p.slug)).toEqual(['fossel', 'skannr', 'loop-engine']);
    expect(getFeaturedProjects().length).toBe(projects.filter((p) => p.featured).length);
  });

  it('the featured projects lead the full project list', () => {
    const featured = getFeaturedProjects().map((p) => p.slug);
    expect(projects.slice(0, featured.length).map((p) => p.slug)).toEqual(featured);
  });

  it('only maintained open-source projects are counted as maintained', () => {
    expect(getMaintainedProjects().map((p) => p.slug)).toEqual(['fossel', 'skannr', 'folio']);
  });

  it('getProjectSummary prefers the explicit summary', () => {
    expect(getProjectSummary(getProjectBySlug('fossel')!)).toMatch(/persistent, repository-specific knowledge/);
    const plain = getProjectBySlug('blogpost')!;
    expect(getProjectSummary(plain)).toBe(plain.description[0]);
  });

  it('every project has a valid category, GitHub link and stack', () => {
    for (const p of projects) {
      expect(['ai', 'full-stack', 'tools'], p.slug).toContain(p.category);
      expect(p.githubUrl, p.slug).toMatch(/^https:\/\/github\.com\/7vignesh\/[A-Za-z0-9_.-]+$/);
      expect(p.techStack.length, p.slug).toBeGreaterThan(0);
      expect(p.description.length, p.slug).toBeGreaterThan(0);
      for (const url of [p.liveUrl, ...(p.links ?? []).map((l) => l.url)]) {
        if (url) expect(() => new URL(url), `${p.slug} ${url}`).not.toThrow();
      }
    }
  });

  it('flagship case studies carry the structured sections they promise', () => {
    for (const slug of ['fossel', 'skannr', 'loop-engine']) {
      const p = getProjectBySlug(slug)!;
      expect(p.overview, slug).toBeTruthy();
      expect(p.architecture?.diagram?.layers.length, slug).toBeGreaterThanOrEqual(3);
      expect(p.decisions?.length, slug).toBeGreaterThanOrEqual(4);
      expect(p.testing?.caveat, slug).toBeTruthy();
      expect(p.status?.summary, slug).toBeTruthy();
    }
  });

  it('retired claims no longer appear in project content', () => {
    const text = JSON.stringify(projects);
    for (const stale of ['96.5%', 'v1.0.6', '4 tool endpoints', 'code-analyzer', '2 tracked production deployments']) {
      expect(text, stale).not.toContain(stale);
    }
  });

  it('getAdjacentProjects wraps around', () => {
    const first = projects[0].slug;
    const last = projects[projects.length - 1].slug;
    expect(getAdjacentProjects(first)).toEqual({ prev: projects[projects.length - 1], next: projects[1] });
    expect(getAdjacentProjects(last).next).toBe(projects[0]);
    expect(getAdjacentProjects('nope')).toEqual({ prev: undefined, next: undefined });
  });
});

describe('open source selectors', () => {
  it('getOssStats counts merged, open, repos, orgs and commits', () => {
    const stats = getOssStats();
    const repos = new Set(mergedPullRequests.map((p) => p.repository));
    expect(stats.merged).toBe(mergedPullRequests.length);
    expect(stats.open).toBe(openPullRequests.length);
    expect(stats.drafts).toBe(draftPullRequests.length);
    expect(stats.repos).toBe(repos.size);
    expect(stats.directCommits).toBe(advayaDirectCommits.length);
    expect(stats.orgs).toBe(new Set([...repos].map((r) => r.split('/')[0])).size);
    expect(stats.projects).toBe(projects.length);
    expect(stats.maintained).toBe(getMaintainedProjects().length);
  });

  it('contribution data never includes my own repositories, private data or duplicates', () => {
    const all = [...githubSnapshot.mergedPullRequests, ...githubSnapshot.openPullRequests];
    for (const pr of all) expect(pr.repository.toLowerCase().startsWith('7vignesh/'), pr.url).toBe(false);
    const urls = all.map((p) => p.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(openPullRequests.every((p) => !p.draft)).toBe(true);
    expect(draftPullRequests.every((p) => p.draft)).toBe(true);
  });

  it('includes the external merges that were missing from the old hand-kept list', () => {
    const urls = new Set(mergedPullRequests.map((p) => p.url));
    for (const n of [2852, 2674, 2097]) expect(urls.has(`https://github.com/Agent-Field/CodeAF/pull/${n}`)).toBe(true);
  });

  it('does not count closed, unmerged supabase-js #2573 as a contribution', () => {
    const everywhere = [...mergedPullRequests, ...openPullRequests].map((p) => p.url);
    expect(everywhere).not.toContain('https://github.com/supabase/supabase-js/pull/2573');
  });

  it('getLatestMerge is the newest merged external PR', () => {
    const newest = [...mergedPullRequests].sort((a, b) => b.mergedAt.localeCompare(a.mergedAt))[0];
    expect(getLatestMerge()?.url).toBe(newest.url);
  });

  it('getContributionRepos groups by repository from data, most merged first, with open counts', () => {
    const repos = getContributionRepos();
    expect(repos.reduce((n, r) => n + r.merged, 0)).toBe(mergedPullRequests.length);
    expect(repos.reduce((n, r) => n + r.open, 0)).toBe(openPullRequests.length);
    for (let i = 1; i < repos.length; i++) expect(repos[i - 1].merged).toBeGreaterThanOrEqual(repos[i].merged);
    expect(new Set(repos.map((r) => r.repository)).size).toBe(repos.length);
  });

  it('getOpenPrsByRepo lists every open PR once', () => {
    const groups = getOpenPrsByRepo();
    expect(groups.flatMap((g) => g.pullRequests).map((p) => p.url).sort()).toEqual(
      openPullRequests.map((p) => p.url).sort(),
    );
  });

  it('groupPrsByRepo sorts groups by size desc and PRs by date desc', () => {
    const groups = groupPrsByRepo();
    const total = groups.reduce((n, g) => n + g.pullRequests.length, 0);
    expect(total).toBe(mergedPullRequests.length);
    for (let i = 1; i < groups.length; i++) {
      expect(groups[i - 1].pullRequests.length).toBeGreaterThanOrEqual(groups[i].pullRequests.length);
    }
    for (const g of groups) {
      const dates = g.pullRequests.map((p) => p.mergedAt);
      expect(dates).toEqual([...dates].sort().reverse());
      expect(g.url).toBe(`https://github.com/${g.repository}`);
    }
  });

  it('getRecentPrs returns newest first, ties broken by PR number', () => {
    const recent = getRecentPrs(5);
    expect(recent).toHaveLength(5);
    for (let i = 1; i < recent.length; i++) {
      const a = recent[i - 1];
      const b = recent[i];
      expect(a.mergedAt > b.mergedAt || (a.mergedAt === b.mergedAt && a.number >= b.number)).toBe(true);
    }
    expect(recent[0].mergedAt).toBe([...mergedPullRequests].map((p) => p.mergedAt).sort().at(-1));
  });

  it('getRepoDisplayName prettifies known repos and passes others through', () => {
    expect(getRepoDisplayName('Tracer-Cloud/opensre')).toBe('Tracer-Cloud / OpenSRE');
    expect(getRepoDisplayName('foo/bar')).toBe('foo / bar');
  });
});

describe('formatting helpers', () => {
  it('formatShortDate is timezone-stable', () => {
    expect(formatShortDate('2026-08-28')).toBe('Aug 28, 2026');
    expect(formatShortDate('2026-11-23T23:59:59Z')).toBe('Nov 23, 2026');
  });

  it('getDomainLabel strips www and handles bad urls', () => {
    expect(getDomainLabel('https://www.fossel.app/')).toBe('fossel.app');
    expect(getDomainLabel('not a url')).toBe('open project');
  });

  it('splitTitle separates name and subtitle on a dash', () => {
    expect(splitTitle('StackForge — AI Agent Orchestration System')).toEqual({
      name: 'StackForge',
      subtitle: 'AI Agent Orchestration System',
    });
    expect(splitTitle('Loop Engine — Deterministic Execution Engine for AI Coding Agents')).toEqual({
      name: 'Loop Engine',
      subtitle: 'Deterministic Execution Engine for AI Coding Agents',
    });
    expect(splitTitle('PgPulse')).toEqual({ name: 'PgPulse' });
    expect(splitTitle('gymApp (calorieX)')).toEqual({ name: 'gymApp (calorieX)' });
  });

  it('getRepoShortName returns the repo part', () => {
    expect(getRepoShortName('Agent-Field/agentfield')).toBe('agentfield');
  });
});

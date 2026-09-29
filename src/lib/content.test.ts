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
} from './content';
import { projects } from '@/data/portfolio';
import { mergedPullRequests, openPullRequests, advayaDirectCommits } from '@/data/openSource';

describe('projects selectors', () => {
  it('slugs are unique and URL-safe', () => {
    const slugs = getAllProjectSlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('getProjectBySlug finds a project and returns undefined for unknown', () => {
    expect(getProjectBySlug('stackforge')?.title).toMatch(/StackForge/);
    expect(getProjectBySlug('does-not-exist')).toBeUndefined();
  });

  it('getFeaturedProjects respects limit and keeps data order', () => {
    const top = getFeaturedProjects(3);
    expect(top).toHaveLength(3);
    expect(top.map((p) => p.slug)).toEqual(
      projects.filter((p) => p.featured).slice(0, 3).map((p) => p.slug),
    );
    expect(getFeaturedProjects().length).toBe(projects.filter((p) => p.featured).length);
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
    expect(stats.repos).toBe(repos.size);
    expect(stats.directCommits).toBe(advayaDirectCommits.length);
    // external = PRs to repos not owned by the author
    expect(stats.external).toBe(mergedPullRequests.filter((p) => !p.repository.startsWith('7vignesh/')).length);
    expect(stats.orgs).toBe(new Set([...repos].map((r) => r.split('/')[0])).size);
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
    expect(splitTitle('PgPulse')).toEqual({ name: 'PgPulse' });
    expect(splitTitle('gymApp (calorieX)')).toEqual({ name: 'gymApp (calorieX)' });
  });

  it('getRepoShortName returns the repo part', () => {
    expect(getRepoShortName('Agent-Field/agentfield')).toBe('agentfield');
  });
});

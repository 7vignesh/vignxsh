/**
 * Pure selectors over the static content in src/data.
 * Components should read data through these rather than re-deriving it.
 */
import { projects } from '@/data/portfolio';
import {
  mergedPullRequests,
  openPullRequests,
  draftPullRequests,
  advayaDirectCommits,
  type MergedPullRequest,
  type OpenPullRequest,
} from '@/data/openSource';
import type { Project } from '@/types';

/* ---------- projects ---------- */

export const getAllProjects = (): Project[] => projects;

export const getAllProjectSlugs = (): string[] => projects.map((p) => p.slug);

export const getProjectBySlug = (slug: string): Project | undefined =>
  projects.find((p) => p.slug === slug);

export const getFeaturedProjects = (limit?: number): Project[] => {
  const featured = projects.filter((p) => p.featured);
  return limit === undefined ? featured : featured.slice(0, limit);
};

/** Short text for metadata and cards: the explicit summary, else the first highlight. */
export const getProjectSummary = (project: Project): string => project.summary ?? project.description[0];

/** Projects I actively maintain as open source. */
export const getMaintainedProjects = (): Project[] => projects.filter((p) => p.maintained);

/** Prev/next for detail-page navigation; wraps around the list. */
export const getAdjacentProjects = (
  slug: string,
): { prev: Project | undefined; next: Project | undefined } => {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] };
};

/* ---------- open source ---------- */

/**
 * Contribution statistics. The merged and open data only covers repositories I do not own
 * (see scripts/github-sync.mts), so none of these numbers include my own projects.
 */
export interface OssStats {
  /** Merged pull requests to repositories I do not own. */
  merged: number;
  /** Distinct external repositories with a merged pull request. */
  repos: number;
  /** Distinct owners of those repositories. */
  orgs: number;
  /** Open, non-draft external pull requests. */
  open: number;
  drafts: number;
  directCommits: number;
  /** Open-source projects I maintain. */
  maintained: number;
  /** Every project in the portfolio. */
  projects: number;
}

export const getOssStats = (): OssStats => {
  const repos = new Set(mergedPullRequests.map((p) => p.repository));
  const orgs = new Set([...repos].map((r) => r.split('/')[0]));
  return {
    merged: mergedPullRequests.length,
    repos: repos.size,
    orgs: orgs.size,
    open: openPullRequests.length,
    drafts: draftPullRequests.length,
    directCommits: advayaDirectCommits.length,
    maintained: getMaintainedProjects().length,
    projects: projects.length,
  };
};

const byNewest = (a: MergedPullRequest, b: MergedPullRequest) =>
  a.mergedAt === b.mergedAt ? b.number - a.number : a.mergedAt < b.mergedAt ? 1 : -1;

export interface RepoGroup {
  repository: string;
  displayName: string;
  url: string;
  pullRequests: MergedPullRequest[];
}

/** Groups merged PRs by repo: biggest repos first, newest PRs first within each. */
export const groupPrsByRepo = (): RepoGroup[] => {
  const map = new Map<string, MergedPullRequest[]>();
  for (const pr of mergedPullRequests) {
    map.set(pr.repository, [...(map.get(pr.repository) ?? []), pr]);
  }
  return [...map.entries()]
    .map(([repository, prs]) => ({
      repository,
      displayName: getRepoDisplayName(repository),
      url: `https://github.com/${repository}`,
      pullRequests: [...prs].sort(byNewest),
    }))
    .sort((a, b) => b.pullRequests.length - a.pullRequests.length); // stable sort keeps data order on ties
};

export const getRecentPrs = (n: number): MergedPullRequest[] =>
  [...mergedPullRequests].sort(byNewest).slice(0, n);

/** The most recently merged external pull request, or undefined before any exist. */
export const getLatestMerge = (): MergedPullRequest | undefined => getRecentPrs(1)[0];

export interface ContributionRepo {
  repository: string;
  displayName: string;
  url: string;
  merged: number;
  open: number;
}

/**
 * Every external repository I have a merged or open pull request in, most merged first.
 * Repositories with only open pull requests are included, so nothing is hardcoded.
 */
export const getContributionRepos = (): ContributionRepo[] => {
  const map = new Map<string, ContributionRepo>();
  const entry = (repository: string): ContributionRepo => {
    let e = map.get(repository);
    if (!e) {
      e = { repository, displayName: getRepoDisplayName(repository), url: `https://github.com/${repository}`, merged: 0, open: 0 };
      map.set(repository, e);
    }
    return e;
  };
  for (const pr of mergedPullRequests) entry(pr.repository).merged++;
  for (const pr of openPullRequests) entry(pr.repository).open++;
  return [...map.values()].sort(
    (a, b) => b.merged - a.merged || b.open - a.open || a.repository.localeCompare(b.repository),
  );
};

/** Open external pull requests grouped under their repository, repositories A to Z. */
export const getOpenPrsByRepo = (): { repository: string; displayName: string; pullRequests: OpenPullRequest[] }[] => {
  const map = new Map<string, OpenPullRequest[]>();
  for (const pr of openPullRequests) map.set(pr.repository, [...(map.get(pr.repository) ?? []), pr]);
  return [...map.entries()]
    .map(([repository, pullRequests]) => ({ repository, displayName: getRepoDisplayName(repository), pullRequests }))
    .sort((a, b) => a.repository.localeCompare(b.repository));
};

const REPO_DISPLAY_NAMES: Record<string, string> = {
  'Tracer-Cloud/opensre': 'Tracer-Cloud / OpenSRE',
};

export const getRepoDisplayName = (repository: string): string =>
  REPO_DISPLAY_NAMES[repository] ?? repository.replace('/', ' / ');

/* ---------- formatting ---------- */

/** 'StackForge — AI Agent Orchestration System' → { name, subtitle }. */
export const splitTitle = (title: string): { name: string; subtitle?: string } => {
  const [name, ...rest] = title.split(/\s+[—–-]\s+/);
  const subtitle = rest.join(' — ').trim();
  return subtitle ? { name: name.trim(), subtitle } : { name: name.trim() };
};

/** 'Agent-Field/agentfield' → 'agentfield' */
export const getRepoShortName = (repository: string): string =>
  repository.split('/')[1] ?? repository;

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** 'YYYY-MM-DD' or an ISO timestamp → 'Aug 28, 2026' (UTC, so SSR and client agree). */
export const formatShortDate = (isoDate: string): string =>
  shortDate.format(new Date(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate));

export const getDomainLabel = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'open project';
  }
};

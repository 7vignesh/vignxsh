// Shape of src/data/github-snapshot.json, written by scripts/github-sync.ts.
// The snapshot only ever contains pull requests to repositories the author does not own.

export interface MergedPullRequest {
  /** `owner/name` */
  repository: string;
  number: number;
  title: string;
  url: string;
  /** Actual merge timestamp from GitHub, ISO 8601 UTC. */
  mergedAt: string;
}

export interface OpenPullRequest {
  repository: string;
  number: number;
  title: string;
  url: string;
  createdAt: string;
  /** Drafts are listed but never counted as "open". */
  draft: boolean;
}

export interface GithubSnapshot {
  schemaVersion: 1;
  username: string;
  /** When the data was last fetched. Not compared when deciding whether anything changed. */
  generatedAt: string;
  source: string;
  mergedPullRequests: MergedPullRequest[];
  openPullRequests: OpenPullRequest[];
}

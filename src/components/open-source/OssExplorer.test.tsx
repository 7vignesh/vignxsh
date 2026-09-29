import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { setMediaQueries } from '@/test/setup';
import { groupPrsByRepo, getOssStats } from '@/lib/content';
import { mergedPullRequests } from '@/data/openSource';
import { OssExplorer } from './OssExplorer';
import { OpenSource } from '@/components/sections/OpenSource';

describe('OssExplorer', () => {
  beforeEach(() => setMediaQueries({ '(prefers-reduced-motion: reduce)': true }));

  it('lists every merged PR by default, each linking out safely', () => {
    render(<OssExplorer />);
    const items = screen.getAllByTestId('oss-pr');
    expect(items).toHaveLength(mergedPullRequests.length);
    for (const item of items) {
      const link = within(item).getByRole('link');
      expect(link.getAttribute('href')).toMatch(/^https:\/\/github\.com\//);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('filters to a single repository', async () => {
    const user = userEvent.setup();
    render(<OssExplorer />);
    const group = groupPrsByRepo().find((g) => g.repository === 'Tracer-Cloud/opensre')!;
    const chip = screen.getByRole('button', { name: new RegExp(`^${group.displayName}`) });

    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    // AnimatePresence keeps exiting nodes briefly; wait for them to leave.
    await screen.findByText(`showing ${group.pullRequests.length} of ${mergedPullRequests.length}`);
    await expect
      .poll(() => screen.getAllByTestId('oss-pr').length)
      .toBe(group.pullRequests.length);
    for (const item of screen.getAllByTestId('oss-pr')) {
      expect(item).toHaveAttribute('data-repo', 'Tracer-Cloud/opensre');
    }
  });
});

describe('OpenSource section', () => {
  it('shows the merged count and the most recent PRs', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    render(<OpenSource />);
    const { merged } = getOssStats();
    expect(screen.getAllByText(String(merged)).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /full log/i })).toHaveAttribute('href', '/open-source');
    expect(screen.getByText(/skip disk payload writes/i)).toBeInTheDocument();
  });
});

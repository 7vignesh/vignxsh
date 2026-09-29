import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { getProjectBySlug, getAllProjects } from '@/lib/content';
import { setMediaQueries } from '@/test/setup';
import { ProjectVisual, hueFromSlug } from './ProjectVisual';
import { ProjectList } from './ProjectList';
import { ProjectGrid } from './ProjectGrid';
import userEvent from '@testing-library/user-event';

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    const { src, alt } = props as { src: string; alt: string };
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} />;
  },
}));

const stackforge = getProjectBySlug('stackforge')!;

describe('ProjectVisual', () => {
  it('falls back to a generated, decorative visual without a screenshot', () => {
    render(<ProjectVisual project={{ ...stackforge, screenshot: undefined }} />);
    const visual = screen.getByTestId('generated-visual');
    expect(visual).toHaveAttribute('aria-hidden', 'true');
    expect(visual).toHaveTextContent('~/projects/stackforge');
    expect(visual).toHaveTextContent('stackforge-web.vercel.app');
  });

  it('uses the screenshot with alt text when provided', () => {
    render(<ProjectVisual project={{ ...stackforge, screenshot: '/projects/stackforge.png' }} />);
    expect(screen.getByRole('img', { name: 'Screenshot of StackForge' })).toHaveAttribute(
      'src',
      '/projects/stackforge.png',
    );
    expect(screen.queryByTestId('generated-visual')).not.toBeInTheDocument();
  });

  it('hueFromSlug is deterministic and in range', () => {
    expect(hueFromSlug('fossel')).toBe(hueFromSlug('fossel'));
    expect(hueFromSlug('fossel')).toBeGreaterThanOrEqual(0);
    expect(hueFromSlug('fossel')).toBeLessThan(360);
  });
});

describe('ProjectList', () => {
  it('links each row to its detail page', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    const projects = getAllProjects().slice(0, 3);
    render(<ProjectList projects={projects} />);
    for (const p of projects) {
      expect(screen.getByRole('link', { name: new RegExp(p.title.split(' ')[0]) })).toHaveAttribute(
        'href',
        `/projects/${p.slug}`,
      );
    }
  });
});

describe('ProjectGrid', () => {
  it('filters by category', async () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    const user = userEvent.setup();
    const all = getAllProjects();
    render(<ProjectGrid projects={all} />);
    expect(screen.getAllByTestId('project-card')).toHaveLength(all.length);

    await user.click(screen.getByRole('button', { name: /^tools/ }));
    const tools = all.filter((p) => p.category === 'tools');
    await expect.poll(() => screen.getAllByTestId('project-card').length).toBe(tools.length);
  });
});

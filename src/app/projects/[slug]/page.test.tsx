import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { getProjectBySlug } from '@/lib/content';

const notFound = vi.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});
vi.mock('next/navigation', () => ({ notFound: () => notFound() }));

import ProjectPage, { generateMetadata, generateStaticParams } from './page';

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe('/projects/[slug]', () => {
  it('pre-renders every project', () => {
    expect(generateStaticParams()).toContainEqual({ slug: 'stackforge' });
  });

  it('calls notFound for an unknown slug', async () => {
    await expect(ProjectPage(params('nope'))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFound).toHaveBeenCalled();
  });

  it('renders highlights, stack, links and prev/next', async () => {
    const project = getProjectBySlug('fossel')!;
    render(await ProjectPage(params('fossel')));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fossel');
    for (const point of project.description) expect(screen.getByText(point)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /source/i })).toHaveAttribute('href', project.githubUrl);
    expect(screen.getByRole('link', { name: /fossel\.app/i })).toHaveAttribute('href', project.liveUrl);
    const more = screen.getByRole('navigation', { name: 'More projects' });
    expect(more.querySelectorAll('a')).toHaveLength(2);
  });

  it('builds per-project metadata', async () => {
    const meta = await generateMetadata(params('stackforge'));
    expect(meta.title).toBe('StackForge — AI Agent Orchestration System');
    expect(meta.alternates?.canonical).toBe('/projects/stackforge');
  });
});

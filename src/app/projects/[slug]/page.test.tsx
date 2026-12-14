import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { getAllProjectSlugs, getProjectBySlug } from '@/lib/content';
import { setMediaQueries } from '@/test/setup';

const notFound = vi.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});
vi.mock('next/navigation', () => ({ notFound: () => notFound() }));

import ProjectPage, { generateMetadata, generateStaticParams } from './page';

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe('/projects/[slug]', () => {
  it('pre-renders every project, including Loop Engine', () => {
    expect(generateStaticParams()).toContainEqual({ slug: 'stackforge' });
    expect(generateStaticParams()).toContainEqual({ slug: 'loop-engine' });
    expect(generateStaticParams()).toHaveLength(getAllProjectSlugs().length);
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

  it('renders the Fossel case study with verified links, metrics and the release split', async () => {
    const { container } = render(await ProjectPage(params('fossel')));
    for (const name of ['overview', 'architecture', 'key engineering decisions', 'testing and benchmarks', 'current development status']) {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(name) }), name).toBeInTheDocument();
    }
    const href = (name: RegExp) => screen.getByRole('link', { name }).getAttribute('href');
    expect(href(/npm package/)).toBe('https://www.npmjs.com/package/fossel');
    expect(href(/documentation/)).toBe('https://www.fossel.app/docs/');
    expect(href(/benchmarks and methodology/)).toBe('https://github.com/7vignesh/fossel/tree/main/bench');
    for (const value of ['93.9%', '81.8%', '0.864', '0.76 ms', '2.98 ms', '697']) {
      expect(container).toHaveTextContent(value);
    }
    expect(container).toHaveTextContent(/not universal|not production guarantees/i);
    expect(container).toHaveTextContent(/2\.3\.2/);
    expect(screen.getByRole('heading', { level: 3, name: /merged to main, not yet released/ })).toBeInTheDocument();
    for (const n of [190, 191, 192, 193, 194, 195]) {
      expect(container.querySelector(`a[href="https://github.com/7vignesh/fossel/pull/${n}"]`), `#${n}`).not.toBeNull();
    }
    expect(container).not.toHaveTextContent(/Fossel 3\.0 (is|has) (released|shipped)/i);
  });

  it('renders an accessible architecture diagram for the flagship projects', async () => {
    for (const slug of ['fossel', 'skannr', 'loop-engine']) {
      const { container, unmount } = render(await ProjectPage(params(slug)));
      const figure = container.querySelector('figure')!;
      expect(figure, slug).not.toBeNull();
      expect(figure.querySelector('figcaption')).toBeTruthy();
      expect(figure.querySelectorAll('ol > li').length, slug).toBeGreaterThanOrEqual(3);
      expect(figure.querySelector('svg, canvas, img')).toBeNull();
      unmount();
    }
  });

  it('labels the StackForge deployment as a demo', async () => {
    render(await ProjectPage(params('stackforge')));
    expect(screen.getByRole('link', { name: /stackforge-web\.vercel\.app.*\(demo\)/i })).toBeInTheDocument();
  });

  it('does not render empty sections for a simple project', async () => {
    const { container } = render(await ProjectPage(params('blogpost')));
    expect(screen.getByRole('heading', { level: 2, name: /what I built/ })).toBeInTheDocument();
    for (const name of ['overview', 'architecture', 'decisions', 'testing', 'status', 'links']) {
      expect(screen.queryByRole('heading', { level: 2, name: new RegExp(name, 'i') }), name).toBeNull();
    }
    expect(container.querySelector('figure')).toBeNull();
  });

  it('Loop Engine has no live-site link and the generated visual stands in', async () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    render(await ProjectPage(params('loop-engine')));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Loop Engine');
    expect(screen.getByRole('link', { name: /source/i })).toHaveAttribute('href', 'https://github.com/7vignesh/loop-engine');
    expect(screen.getByTestId('generated-visual')).toBeInTheDocument();
    expect(screen.getByText(/not published to npm/i)).toBeInTheDocument();
  });

  it('Skannr states the benchmark baseline and uses the current repository', async () => {
    const { container } = render(await ProjectPage(params('skannr')));
    expect(container).toHaveTextContent('87.7%');
    expect(container).toHaveTextContent(/whole module/);
    expect(container).toHaveTextContent(/not a model tokenizer/);
    expect(container).not.toHaveTextContent('96.5%');
    expect(screen.getByRole('link', { name: /source/i })).toHaveAttribute('href', 'https://github.com/7vignesh/skannr');
    expect(screen.getByRole('link', { name: /benchmark methodology/i })).toHaveAttribute(
      'href',
      'https://github.com/7vignesh/skannr/blob/main/docs/BENCHMARKS.md',
    );
  });

  it('builds per-project metadata', async () => {
    const meta = await generateMetadata(params('stackforge'));
    expect(meta.title).toBe('StackForge — AI Agent Orchestration System');
    expect(meta.alternates?.canonical).toBe('/projects/stackforge');
    const fossel = await generateMetadata(params('fossel'));
    expect(fossel.description).toBe(getProjectBySlug('fossel')!.summary);
    expect(fossel.description).not.toMatch(/\d+(\.\d+)?%/);
  });
});

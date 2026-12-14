import { render, screen } from '@testing-library/react';
import { setMediaQueries } from '@/test/setup';
import {
  education,
  experiences,
  hackathons,
  personalInfo,
  playgroundSkills,
  skills,
  skillGroups,
} from '@/data/portfolio';
import { getAllProjects, getOssStats } from '@/lib/content';
import { About } from './About';
import { Experience } from './Experience';
import { Skills } from './Skills';
import { Education } from './Education';
import { Hackathons } from './Hackathons';
import { Timeline } from '@/components/experience/Timeline';

beforeEach(() => setMediaQueries({ '(prefers-reduced-motion: reduce)': true }));

describe('About', () => {
  it('renders the full bio and stats from the selectors', () => {
    render(<About />);
    for (const paragraph of personalInfo.bio) expect(screen.getByText(paragraph)).toBeInTheDocument();
    const stats = getOssStats();
    expect(screen.getByText('merged pull requests to external projects').closest('div')).toHaveTextContent(
      String(stats.merged),
    );
    expect(screen.getByText('external repositories contributed to').closest('div')).toHaveTextContent(
      String(stats.repos),
    );
    expect(screen.getByText('open-source projects I maintain').closest('div')).toHaveTextContent(
      String(stats.maintained),
    );
    expect(screen.getByText('projects built').closest('div')).toHaveTextContent(String(getAllProjects().length));
  });
});

describe('Experience preview', () => {
  it('lists every role and links to the timeline', () => {
    render(<Experience />);
    for (const e of experiences) expect(screen.getAllByText(e.role).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /full timeline/i })).toHaveAttribute('href', '/experience');
  });
});

describe('Timeline', () => {
  it('renders work and education groups', () => {
    render(
      <Timeline
        entries={[
          { id: 'w', kind: 'work', title: 'Engineer', org: 'Acme', period: '2025' },
          { id: 'e', kind: 'education', title: 'MCA', org: 'Uni', period: '2024 - 2026' },
        ]}
      />,
    );
    expect(screen.getByRole('heading', { name: /work/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /education/ })).toBeInTheDocument();
    expect(document.getElementById('education')).toHaveTextContent('MCA');
  });
});

describe('Skills', () => {
  it('every skill belongs to exactly one group', () => {
    const grouped = skillGroups.flatMap((g) => g.items);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect([...grouped].sort()).toEqual(skills.map((s) => s.name).sort());
    for (const s of skills) expect(skillGroups.find((g) => g.label === s.group)?.items).toContain(s.name);
  });

  it('the playground only uses known skills', () => {
    const names = new Set(skills.map((s) => s.name));
    for (const p of playgroundSkills) expect(names.has(p)).toBe(true);
  });

  it('renders each group with a heading', () => {
    render(<Skills />);
    for (const g of skillGroups) {
      expect(screen.getByRole('heading', { level: 3, name: new RegExp(g.label.replace('&', '\\&')) })).toBeInTheDocument();
    }
  });

  it('renders every skill once accessibly; duplicates and playground are hidden', async () => {
    const { container } = render(<Skills />);
    for (const s of skills) {
      const visible = screen.getAllByText(s.name).filter((el) => !el.closest('[aria-hidden="true"]'));
      expect(visible).toHaveLength(1);
    }
    // Playground is lazy-loaded (next/dynamic), so wait for it.
    expect(await screen.findByTestId('skill-playground')).toHaveAttribute('aria-hidden', 'true');
    for (const s of skills) {
      const visible = screen.getAllByText(s.name).filter((el) => !el.closest('[aria-hidden="true"]'));
      expect(visible).toHaveLength(1);
    }
    for (const dup of container.querySelectorAll('[inert]')) {
      expect(dup).toHaveAttribute('aria-hidden', 'true');
    }
  });
});

describe('Education', () => {
  it('renders each degree', () => {
    render(<Education />);
    for (const e of education) expect(screen.getByText(e.degree)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /on the timeline/i })).toHaveAttribute('href', '/experience#education');
  });
});

describe('Hackathons', () => {
  it('renders each project with its links', () => {
    render(<Hackathons />);
    for (const h of hackathons) {
      expect(screen.getByText(h.project)).toBeInTheDocument();
      for (const l of h.links) expect(document.querySelector(`a[href="${l.url}"]`)).not.toBeNull();
    }
  });
});

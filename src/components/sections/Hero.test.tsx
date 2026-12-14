import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { setMediaQueries } from '@/test/setup';
import { personalInfo } from '@/data/portfolio';
import { getLatestMerge, getOssStats } from '@/lib/content';
import { Hero } from './Hero';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

describe('Hero', () => {
  it('exposes the full name and role as the h1 immediately (SEO / screen readers)', () => {
    render(<Hero />);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent(/vignesh gopikrishnan/i);
    expect(h1).toHaveTextContent(new RegExp(personalInfo.role, 'i'));
    expect(h1).toHaveTextContent(personalInfo.specialization);
  });

  it('positions me as a full-stack engineer in AI infrastructure and developer tools', () => {
    expect(personalInfo.role).toBe('Full-Stack Engineer');
    expect(personalInfo.specialization).toBe('AI Infrastructure & Developer Tools');
    expect(personalInfo.tagline).toMatch(/^I build developer tools, AI agent infrastructure and full-stack applications\./);
    expect(personalInfo.tagline).toMatch(/maintain Fossel/);
    expect(JSON.stringify(personalInfo)).not.toMatch(/10x|at 10x speed/i);
  });

  it('shows an availability indicator and the three primary actions', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    render(<Hero />);
    expect(screen.getByText(personalInfo.availability)).toBeInTheDocument();
    expect(personalInfo.availability).toBe('Open to software engineering opportunities');
    expect(screen.getByRole('link', { name: /view projects/i })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: /^open source$/i })).toHaveAttribute('href', '/open-source');
    expect(screen.getByRole('link', { name: /resume/i })).toHaveAttribute('href', '/resume.pdf');
  });

  it('now.log reports Fossel, the latest external merge and live statistics', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    const { container } = render(<Hero />);
    const log = container.querySelector('[data-hero-fade]')!;
    expect(log).toHaveTextContent('~/now.log');
    expect(log).toHaveTextContent(/maintaining\s*Fossel/);
    expect(log).toHaveTextContent(/persistent memory and lifecycle integrations/);
    const latest = getLatestMerge()!;
    expect(log.querySelector(`a[href="${latest.url}"]`)).not.toBeNull();
    const stats = getOssStats();
    expect(log).toHaveTextContent(`${stats.merged} merged PRs across ${stats.repos} external repos`);
    expect(log).toHaveTextContent(personalInfo.availability.toLowerCase());
  });

  it('renders the final text without animating when reduced motion is on', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    const { container } = render(<Hero />);
    expect(container.querySelector('[data-hero-name]')).toHaveTextContent(personalInfo.name.toLowerCase());
    expect(container.querySelector('[data-hero-typed]')).toHaveTextContent(personalInfo.role.toLowerCase());
    expect(container.querySelector('[data-hero-typed]')).toHaveTextContent(personalInfo.specialization.toLowerCase());
    expect(screen.getByText(personalInfo.tagline)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view projects/i })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: /resume/i })).toHaveAttribute('href', personalInfo.resumeUrl);
  });
});

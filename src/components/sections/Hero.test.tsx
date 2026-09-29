import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { setMediaQueries } from '@/test/setup';
import { personalInfo } from '@/data/portfolio';
import { Hero } from './Hero';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

describe('Hero', () => {
  it('exposes the full name and role as the h1 immediately (SEO / screen readers)', () => {
    render(<Hero />);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent(/vignesh gopikrishnan/i);
    expect(h1).toHaveTextContent(new RegExp(personalInfo.role, 'i'));
  });

  it('renders the final text without animating when reduced motion is on', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    const { container } = render(<Hero />);
    expect(container.querySelector('[data-hero-name]')).toHaveTextContent(personalInfo.name.toLowerCase());
    expect(container.querySelector('[data-hero-typed]')).toHaveTextContent(personalInfo.role.toLowerCase());
    expect(screen.getByText(personalInfo.tagline + '.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view projects/i })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: /resume/i })).toHaveAttribute('href', personalInfo.resumeUrl);
  });
});

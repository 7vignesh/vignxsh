import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { OPEN_PALETTE_EVENT } from '@/components/command/events';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

import { SiteNav, toPromptSegments } from './SiteNav';

const renderNav = () =>
  render(
    <ThemeProvider>
      <SiteNav />
    </ThemeProvider>,
  );

describe('SiteNav', () => {
  it('toPromptSegments splits the route', () => {
    expect(toPromptSegments('/')).toEqual([]);
    expect(toPromptSegments('/projects/stackforge')).toEqual(['projects', 'stackforge']);
  });

  it('renders primary links and the prompt path for the current route', () => {
    pathname = '/projects/fossel';
    renderNav();
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(nav).toHaveTextContent('~/vignesh/projects/fossel');
    expect(screen.getByRole('link', { name: 'projects' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'open source' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'experience' })).toHaveAttribute('href', '/experience');
  });

  it('the menu button opens the command palette', async () => {
    pathname = '/';
    const listener = vi.fn();
    window.addEventListener(OPEN_PALETTE_EVENT, listener);
    renderNav();
    await userEvent.click(screen.getByRole('button', { name: /open command menu/i }));
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(OPEN_PALETTE_EVENT, listener);
  });
});

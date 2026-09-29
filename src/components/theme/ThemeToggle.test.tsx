import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('defaults to dark and flips the html class on click', async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    const button = await screen.findByRole('button', { name: /switch to light theme/i });
    expect(document.documentElement).toHaveClass('dark');

    await userEvent.click(button);
    expect(document.documentElement).toHaveClass('light');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(await screen.findByRole('button', { name: /switch to dark theme/i })).toBeInTheDocument();
    expect(localStorage.getItem('theme')).toBe('light');
  });
});

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { openCommandPalette } from './events';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/projects',
}));

import { CommandPalette } from './CommandPalette';

const setup = () =>
  render(
    <ThemeProvider>
      <button type="button">trigger</button>
      <CommandPalette />
    </ThemeProvider>,
  );

describe('CommandPalette', () => {
  beforeEach(() => {
    push.mockClear();
  });

  it('opens with Ctrl+K and closes with Escape, restoring focus', async () => {
    setup();
    const trigger = screen.getByRole('button', { name: 'trigger' });
    trigger.focus();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/type a command/i)).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('opens from the nav event, filters, and navigates on Enter', async () => {
    setup();
    act(() => openCommandPalette());
    const input = await screen.findByPlaceholderText(/type a command/i);

    await userEvent.type(input, 'stackforge');
    expect(screen.getByRole('option', { name: /stackforge/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /^fossel/i })).not.toBeInTheDocument();

    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(push).toHaveBeenCalledWith('/projects/stackforge'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('routes to a home section when not on the home page', async () => {
    setup();
    act(() => openCommandPalette());
    await userEvent.type(await screen.findByPlaceholderText(/type a command/i), 'section skills');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(push).toHaveBeenCalledWith('/#skills'));
  });
});

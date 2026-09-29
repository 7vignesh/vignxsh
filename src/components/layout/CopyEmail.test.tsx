import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { CopyEmail } from './CopyEmail';

describe('CopyEmail', () => {
  it('copies the address and announces it', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<CopyEmail email="me@example.com" />);

    await user.click(screen.getByRole('button', { name: /me@example\.com/i }));
    expect(writeText).toHaveBeenCalledWith('me@example.com');
    expect(await screen.findByRole('status')).toHaveTextContent(/copied/i);
    writeText.mockRestore();
  });
});

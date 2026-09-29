import { render, screen } from '@testing-library/react';
import { setMediaQueries } from '@/test/setup';
import { Cursor } from './Cursor';

const FINE = '(hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';

describe('Cursor', () => {
  afterEach(() => document.documentElement.classList.remove('has-cursor'));

  it('does not mount on touch devices', () => {
    render(<Cursor />);
    expect(screen.queryByTestId('custom-cursor')).not.toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('has-cursor');
  });

  it('does not mount with reduced motion, even with a mouse', () => {
    setMediaQueries({ [FINE]: true, [REDUCED]: true });
    render(<Cursor />);
    expect(screen.queryByTestId('custom-cursor')).not.toBeInTheDocument();
  });

  it('mounts for mouse users and cleans up the html class on unmount', () => {
    setMediaQueries({ [FINE]: true });
    const { unmount } = render(<Cursor />);
    expect(screen.getByTestId('custom-cursor')).toHaveAttribute('aria-hidden', 'true');
    expect(document.documentElement).toHaveClass('has-cursor');
    unmount();
    expect(document.documentElement).not.toHaveClass('has-cursor');
  });
});

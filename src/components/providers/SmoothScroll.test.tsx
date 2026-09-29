import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { setMediaQueries } from '@/test/setup';

const lenisCtor = vi.fn();
const destroy = vi.fn();

vi.mock('lenis', () => ({
  default: class {
    constructor(opts: unknown) {
      lenisCtor(opts);
    }
    on() {}
    raf() {}
    scrollTo() {}
    destroy() {
      destroy();
    }
  },
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

import { SmoothScroll } from './SmoothScroll';

describe('SmoothScroll', () => {
  beforeEach(() => {
    lenisCtor.mockClear();
    destroy.mockClear();
  });

  it('starts Lenis when motion is allowed and destroys it on unmount', () => {
    const { unmount } = render(<SmoothScroll>content</SmoothScroll>);
    expect(lenisCtor).toHaveBeenCalledTimes(1);
    unmount();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it('does not start Lenis when reduced motion is requested', () => {
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    const { getByText } = render(<SmoothScroll>content</SmoothScroll>);
    expect(lenisCtor).not.toHaveBeenCalled();
    expect(getByText('content')).toBeInTheDocument();
  });
});

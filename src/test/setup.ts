import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => cleanup());

/**
 * Test helper: control matchMedia results per query.
 * `setMediaQueries({ '(prefers-reduced-motion: reduce)': true })`
 */
const mediaState: Record<string, boolean> = {};
export function setMediaQueries(state: Record<string, boolean>) {
  for (const k of Object.keys(mediaState)) delete mediaState[k];
  Object.assign(mediaState, state);
}
afterEach(() => setMediaQueries({}));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn((query: string) => ({
    get matches() {
      return mediaState[query] ?? false;
    },
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
// @ts-expect-error test stub
window.IntersectionObserver = IO;
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
// cmdk scrolls the selected item into view; jsdom lacks this.
Element.prototype.scrollIntoView = vi.fn();

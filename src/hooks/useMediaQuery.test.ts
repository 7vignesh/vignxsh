import { renderHook } from '@testing-library/react';
import { setMediaQueries } from '@/test/setup';
import { useReducedMotion, useFinePointer, useMounted } from './useMediaQuery';

describe('media query hooks', () => {
  it('useReducedMotion reflects the OS preference', () => {
    expect(renderHook(() => useReducedMotion()).result.current).toBe(false);
    setMediaQueries({ '(prefers-reduced-motion: reduce)': true });
    expect(renderHook(() => useReducedMotion()).result.current).toBe(true);
  });

  it('useFinePointer detects mouse devices', () => {
    setMediaQueries({ '(hover: hover) and (pointer: fine)': true });
    expect(renderHook(() => useFinePointer()).result.current).toBe(true);
  });

  it('useMounted is true on the client', () => {
    expect(renderHook(() => useMounted()).result.current).toBe(true);
  });
});

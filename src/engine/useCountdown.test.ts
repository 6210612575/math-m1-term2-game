import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountdown } from './useCountdown';

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down and triggers onExpire once at zero', () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(3, onExpire));
    expect(result.current.timeLeft).toBe(3);
    expect(result.current.progressPct).toBe(100);
    expect(result.current.isRunning).toBe(false);

    act(() => {
      result.current.start();
    });
    expect(result.current.isRunning).toBe(true);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.timeLeft).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.progressPct).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('supports pause and reset', () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(10, onExpire));

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(result.current.timeLeft).toBe(6);
    expect(result.current.progressPct).toBe(60);

    act(() => {
      result.current.pause();
    });
    expect(result.current.isRunning).toBe(false);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.timeLeft).toBe(6);

    act(() => {
      result.current.reset(8);
    });
    expect(result.current.timeLeft).toBe(8);
    expect(result.current.isRunning).toBe(false);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it('tracks active totalSeconds for progressPct across reset with a different duration', () => {
    const { result } = renderHook(() => useCountdown(10));
    expect(result.current.progressPct).toBe(100);

    act(() => {
      result.current.reset(20);
    });
    expect(result.current.timeLeft).toBe(20);
    expect(result.current.progressPct).toBe(100);

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.timeLeft).toBe(10);
    expect(result.current.progressPct).toBe(50);
  });
});

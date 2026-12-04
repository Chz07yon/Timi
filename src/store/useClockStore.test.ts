import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDefaultEventWindow, useClockStore } from './useClockStore';
import { computeCountdownSnapshot, getEffectiveNowMs } from '../utils/clockMath';

describe('useClockStore timer controls', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const t0 = 1_700_000_000_000;
    vi.setSystemTime(t0);
    useClockStore.setState({
      nowMs: t0,
      ...getDefaultEventWindow(t0, 24),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('pauses at exact timestamp and resumes without losing remaining time', () => {
    // Advance 5 minutes while running
    vi.advanceTimersByTime(5 * 60_000);
    useClockStore.getState().syncNow();
    useClockStore.getState().pause();

    const pausedState = useClockStore.getState();
    expect(pausedState.isPaused).toBe(true);
    expect(pausedState.pausedAtMs).toBe(1_700_000_000_000 + 5 * 60_000);

    // Advance 10 real-world minutes while paused -> effective remaining stays frozen at 23:55:00
    vi.advanceTimersByTime(10 * 60_000);
    const effective = getEffectiveNowMs(
      Date.now(),
      useClockStore.getState().isPaused,
      useClockStore.getState().pausedAtMs,
    );
    const snapWhilePaused = computeCountdownSnapshot(
      effective,
      useClockStore.getState().eventStartMs,
      useClockStore.getState().eventEndMs,
    );
    expect(snapWhilePaused.formattedRemaining).toBe('23:55:00');

    // Resume -> remaining time continues from 23:55:00
    useClockStore.getState().startOrResume();
    const resumedState = useClockStore.getState();
    expect(resumedState.isPaused).toBe(false);
    expect(resumedState.pausedAtMs).toBeNull();

    const snapAfterResume = computeCountdownSnapshot(
      Date.now(),
      resumedState.eventStartMs,
      resumedState.eventEndMs,
    );
    expect(snapAfterResume.formattedRemaining).toBe('23:55:00');
  });

  it('sets custom duration, adjusts custom minutes, and resets cleanly', () => {
    useClockStore.getState().setCustomDurationMs(30 * 60_000, false);
    let state = useClockStore.getState();
    expect(state.isPaused).toBe(true);
    expect(state.configuredDurationMs).toBe(30 * 60_000);

    let snap = computeCountdownSnapshot(
      getEffectiveNowMs(state.nowMs, state.isPaused, state.pausedAtMs),
      state.eventStartMs,
      state.eventEndMs,
    );
    expect(snap.formattedRemaining).toBe('00:30:00');

    useClockStore.getState().adjustEventEndMinutes(15);
    state = useClockStore.getState();
    snap = computeCountdownSnapshot(
      getEffectiveNowMs(state.nowMs, state.isPaused, state.pausedAtMs),
      state.eventStartMs,
      state.eventEndMs,
    );
    expect(snap.formattedRemaining).toBe('00:45:00');

    useClockStore.getState().startOrResume();
    vi.advanceTimersByTime(10 * 60_000);
    useClockStore.getState().resetTimer();

    state = useClockStore.getState();
    expect(state.isPaused).toBe(true);
    snap = computeCountdownSnapshot(
      getEffectiveNowMs(state.nowMs, state.isPaused, state.pausedAtMs),
      state.eventStartMs,
      state.eventEndMs,
    );
    expect(snap.formattedRemaining).toBe('00:45:00');
  });
});

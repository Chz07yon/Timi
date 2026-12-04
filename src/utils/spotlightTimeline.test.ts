import { describe, expect, it } from 'vitest';
import { DEFAULT_HOLD_MS, buildSpotlightSchedule } from './spotlightTimeline';

describe('spotlightTimeline', () => {
  it('schedules 1s black fade in, 1s card fade in, 8s hold, 1s card fade out, 1s black fade out', () => {
    const schedule = buildSpotlightSchedule(DEFAULT_HOLD_MS);

    expect(schedule.fadeCardInAtMs).toBe(1000);
    expect(schedule.holdingAtMs).toBe(2000);
    expect(schedule.fadeCardOutAtMs).toBe(10000);
    expect(schedule.fadeBgOutAtMs).toBe(11000);
    expect(schedule.completeAtMs).toBe(12000);
  });

  it('keeps card holding indefinitely when holdMs is null', () => {
    const persistent = buildSpotlightSchedule(null);

    expect(persistent.fadeCardInAtMs).toBe(1000);
    expect(persistent.holdingAtMs).toBe(2000);
    expect(persistent.fadeCardOutAtMs).toBeNull();
    expect(persistent.fadeBgOutAtMs).toBeNull();
    expect(persistent.completeAtMs).toBeNull();
  });
});

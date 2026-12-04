import { describe, expect, it } from 'vitest';
import { createMobInstance } from '../store/useMobStore';
import {
  SPONSOR_FADE_MS,
  SPONSOR_LEAD_DELAY_MS,
  getMobLifecyclePhase,
  shouldHideSponsorSection,
} from './mobTimeline';

describe('mobTimeline & 3s sponsor fade lead', () => {
  it('delays mob appearance by 3 seconds so sponsor card fades out 3s prior', () => {
    expect(SPONSOR_LEAD_DELAY_MS).toBe(3000);
    expect(SPONSOR_FADE_MS).toBe(1000);

    const mob = createMobInstance({ kind: 'voxel-builder', funnyMoment: 'trip' });
    expect(mob.appearAtMs - mob.createdAtMs).toBe(3000);

    // Immediately at spawn: sponsor hides, mob waits for 3s lead delay
    expect(shouldHideSponsorSection([mob], true, false)).toBe(true);
    expect(getMobLifecyclePhase(mob, mob.createdAtMs)).toBe('waiting');
    expect(getMobLifecyclePhase(mob, mob.createdAtMs + 2999)).toBe('waiting');

    // At 3s: mob enters and walks/runs across the screen
    expect(getMobLifecyclePhase(mob, mob.appearAtMs)).toBe('active');
    expect(getMobLifecyclePhase(mob, mob.appearAtMs + mob.durationMs - 1)).toBe('active');

    // After exit: finished, and once removed sponsor fades back in
    expect(getMobLifecyclePhase(mob, mob.appearAtMs + mob.durationMs)).toBe('finished');
    expect(shouldHideSponsorSection([], true, false)).toBe(false);
  });

  it('never hides sponsor when mobs are disabled or panicMode is active', () => {
    const mob = createMobInstance({ kind: 'voxel-slime' });
    expect(shouldHideSponsorSection([mob], false, false)).toBe(false);
    expect(shouldHideSponsorSection([mob], true, true)).toBe(false);
  });
});

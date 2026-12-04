import type { ActiveMobInstance } from '../types/mobs';

/** Sponsor card fades out 3 seconds prior to props/characters appearing. */
export const SPONSOR_LEAD_DELAY_MS = 3000;
/** Sponsor card fade-in and fade-out transition duration (1 second). */
export const SPONSOR_FADE_MS = 1000;

export type MobLifecyclePhase = 'waiting' | 'active' | 'finished';

export function getMobLifecyclePhase(mob: ActiveMobInstance, nowMs: number): MobLifecyclePhase {
  if (nowMs < mob.appearAtMs) {
    return 'waiting';
  }
  if (nowMs >= mob.appearAtMs + mob.durationMs) {
    return 'finished';
  }
  return 'active';
}

export function shouldHideSponsorSection(
  mobs: ActiveMobInstance[],
  mobsEnabled: boolean,
  panicMode: boolean,
): boolean {
  if (!mobsEnabled || panicMode) {
    return false;
  }
  return mobs.length > 0;
}

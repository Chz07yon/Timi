export type SpotlightPhase =
  | 'fade-bg-in'
  | 'fade-card-in'
  | 'holding'
  | 'fade-card-out'
  | 'fade-bg-out';

export const FADE_STEP_MS = 1000;
export const DEFAULT_HOLD_MS = 8000;

export interface SpotlightSchedule {
  fadeCardInAtMs: number;
  holdingAtMs: number;
  fadeCardOutAtMs: number | null;
  fadeBgOutAtMs: number | null;
  completeAtMs: number | null;
}

/**
 * Computes exact sequential stage timestamps for the center achievement fade combo:
 * 1. Existing slide fades to black (1s)
 * 2. Announcement card fades in (1s)
 * 3. Card stays visible (holdMs, default 8s; null = stay until cleared)
 * 4. Reverse: announcement card fades out (1s), then black fades out (1s)
 */
export function buildSpotlightSchedule(holdMs: number | null): SpotlightSchedule {
  const fadeCardInAtMs = FADE_STEP_MS;
  const holdingAtMs = FADE_STEP_MS * 2;

  if (holdMs === null || holdMs <= 0) {
    return {
      fadeCardInAtMs,
      holdingAtMs,
      fadeCardOutAtMs: null,
      fadeBgOutAtMs: null,
      completeAtMs: null,
    };
  }

  const fadeCardOutAtMs = holdingAtMs + holdMs;
  const fadeBgOutAtMs = fadeCardOutAtMs + FADE_STEP_MS;
  const completeAtMs = fadeBgOutAtMs + FADE_STEP_MS;

  return {
    fadeCardInAtMs,
    holdingAtMs,
    fadeCardOutAtMs,
    fadeBgOutAtMs,
    completeAtMs,
  };
}

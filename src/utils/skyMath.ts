import type { BackgroundVariant } from '../types/theme';

export interface CelestialPosition {
  visible: boolean;
  /** Horizontal percentage across sky (5 to 95) */
  xPercent: number;
  /** Vertical percentage from top (8 at zenith to 56 at horizon) */
  yPercent: number;
  opacity: number;
}

export interface CelestialPositions {
  sun: CelestialPosition;
  moon: CelestialPosition;
  starOpacity: number;
  torchOpacity: number;
}

/**
 * Exact time-of-day variant rules:
 * - day:   06:00 to 17:59
 * - dusk:  18:00 to 19:59
 * - night: 20:00 to 05:59
 */
export function resolveSkyVariant(
  hour24: number,
  allowed: BackgroundVariant[] = ['day', 'dusk', 'night'],
): BackgroundVariant {
  let natural: BackgroundVariant;
  if (hour24 >= 6 && hour24 <= 17) {
    natural = 'day';
  } else if (hour24 >= 18 && hour24 <= 19) {
    natural = 'dusk';
  } else {
    natural = 'night';
  }

  if (allowed.includes(natural)) {
    return natural;
  }
  return allowed[0] ?? 'night';
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function computeArcPosition(progress01: number): { xPercent: number; yPercent: number } {
  const t = clamp01(progress01);
  // Sweep left-to-right across the sky; peaks behind the opaque hotbar plaque so it never peeks behind the logo or top border
  const xPercent = 7 + t * 86;
  const elevation = Math.sin(t * Math.PI);
  const yPercent = 50 - elevation * 15;
  return {
    xPercent: Math.round(xPercent * 100) / 100,
    yPercent: Math.round(yPercent * 100) / 100,
  };
}

/**
 * Computes square pixel sun & moon sky coordinates strictly from the real time of day.
 * - Sun travels from 06:00 (left horizon) to 20:00 (right horizon).
 * - Moon travels from 18:00 (left horizon) across midnight to 06:00 (right horizon).
 */
export function getCelestialPositions(
  hour24: number,
  minute: number,
  second: number,
  variant: BackgroundVariant,
): CelestialPositions {
  const hourDecimal = hour24 + minute / 60 + second / 3600;

  // Sun window: 06:00 -> 20:00 (14 hours)
  const sunVisible = hourDecimal >= 6 && hourDecimal < 20;
  const sunProgress = sunVisible ? (hourDecimal - 6) / 14 : 0;
  const sunArc = computeArcPosition(sunProgress);
  const sunOpacity = !sunVisible ? 0 : hourDecimal >= 18 ? clamp01((20 - hourDecimal) / 2) : 1;

  // Moon window: 18:00 -> 06:00 next morning (12 hours)
  const moonVisible = hourDecimal >= 18 || hourDecimal < 6;
  const moonHoursSince18 = hourDecimal >= 18 ? hourDecimal - 18 : hourDecimal + 6;
  const moonProgress = moonVisible ? moonHoursSince18 / 12 : 0;
  const moonArc = computeArcPosition(moonProgress);
  const moonOpacity = !moonVisible ? 0 : hourDecimal >= 18 && hourDecimal < 19.5 ? clamp01((hourDecimal - 18) / 1.5) : 1;

  const starOpacity = variant === 'night' ? 0.92 : variant === 'dusk' ? 0.42 : 0;
  const torchOpacity = variant === 'night' || variant === 'dusk' ? 1 : 0;

  return {
    sun: {
      visible: sunVisible,
      xPercent: sunArc.xPercent,
      yPercent: sunArc.yPercent,
      opacity: Math.round(sunOpacity * 100) / 100,
    },
    moon: {
      visible: moonVisible,
      xPercent: moonArc.xPercent,
      yPercent: moonArc.yPercent,
      opacity: Math.round(moonOpacity * 100) / 100,
    },
    starOpacity,
    torchOpacity,
  };
}

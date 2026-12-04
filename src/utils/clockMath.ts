import type { UrgencyLevel } from '../types/theme';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';
export const DEFAULT_EVENT_DURATION_HOURS = 24;

export interface ClockParts {
  hours: string;
  minutes: string;
  seconds: string;
  formattedTime: string;
  formattedDate: string;
  hour24: number;
  minute: number;
  second: number;
  dayFraction: number;
  timeZone: string;
}

export type CountdownState = 'before' | 'during' | 'after';

export interface CountdownSnapshot {
  state: CountdownState;
  isComplete: boolean;
  totalMs: number;
  elapsedMs: number;
  remainingMs: number;
  remainingSeconds: number;
  fuseSecond: number | null;
  formattedRemaining: string;
  progressRatio: number;
  xpLevel: number;
  urgency: UrgencyLevel;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

export function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function isValidTimeZone(timeZone: string): boolean {
  const trimmed = timeZone.trim();
  if (!trimmed) return false;
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: trimmed });
    return true;
  } catch {
    return false;
  }
}

export function resolveTimeZone(timeZone?: string, fallback: string = DEFAULT_TIMEZONE): string {
  if (timeZone && isValidTimeZone(timeZone)) {
    return timeZone.trim();
  }
  if (isValidTimeZone(fallback)) {
    return fallback;
  }
  return 'UTC';
}

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = formatterCache.get(timeZone);
  if (cached) return cached;

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  formatterCache.set(timeZone, formatter);
  return formatter;
}

/**
 * Extracts 24-hour clock parts strictly from a Date instance in the target IANA timezone.
 */
export function getClockParts(now: Date, timeZone: string = DEFAULT_TIMEZONE): ClockParts {
  const resolvedTz = resolveTimeZone(timeZone);
  const parts = getFormatter(resolvedTz).formatToParts(now);

  let weekday = '';
  let day = '01';
  let month = '';
  let year = '1970';
  let rawHour = '00';
  let rawMinute = '00';
  let rawSecond = '00';

  for (const part of parts) {
    switch (part.type) {
      case 'weekday':
        weekday = part.value;
        break;
      case 'day':
        day = part.value.padStart(2, '0');
        break;
      case 'month':
        month = part.value;
        break;
      case 'year':
        year = part.value;
        break;
      case 'hour':
        rawHour = part.value;
        break;
      case 'minute':
        rawMinute = part.value;
        break;
      case 'second':
        rawSecond = part.value;
        break;
      default:
        break;
    }
  }

  const hour24 = Number(rawHour) === 24 ? 0 : Number(rawHour);
  const minute = Number(rawMinute);
  const second = Number(rawSecond);

  const hours = pad2(hour24);
  const minutes = pad2(minute);
  const seconds = pad2(second);

  const daySeconds = hour24 * 3600 + minute * 60 + second;
  const dayFraction = daySeconds / 86400;

  return {
    hours,
    minutes,
    seconds,
    formattedTime: `${hours}:${minutes}:${seconds}`,
    formattedDate: `${weekday}, ${day} ${month} ${year}`,
    hour24,
    minute,
    second,
    dayFraction,
    timeZone: resolvedTz,
  };
}

/**
 * Computes milliseconds until the next exact second boundary.
 */
export function getMsUntilNextSecond(now: Date): number {
  const ms = now.getMilliseconds();
  const remaining = 1000 - ms;
  return remaining <= 0 ? 1000 : remaining;
}

export function formatDurationHms(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(durationMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

export function adjustEventEndByMinutes(
  eventStartMs: number,
  eventEndMs: number,
  deltaMinutes: number,
): number {
  const nextEnd = eventEndMs + deltaMinutes * 60_000;
  const minEnd = eventStartMs + 60_000;
  return Math.max(minEnd, nextEnd);
}

export function getEffectiveNowMs(
  nowMs: number,
  isPaused: boolean,
  pausedAtMs: number | null,
): number {
  if (isPaused && pausedAtMs !== null && Number.isFinite(pausedAtMs)) {
    return pausedAtMs;
  }
  return nowMs;
}

/**
 * Computes the single-event countdown and multi-tier urgency escalation directly from Date.now().
 * Escalation tiers:
 * - < 1h  (3600s): 'elevated' (accent gold + slow pulse)
 * - < 10m (600s):  'warning'  (warning color + faster pulse)
 * - < 1m  (60s):   'critical' (urgent red + tnt-shake)
 * - <= 10s:        'fuse'     (oversized per-second fuse pop + urgent red + tnt-shake)
 * - 0s:            'complete' (full-screen takeover)
 */
export function computeCountdownSnapshot(
  nowMs: number,
  eventStartMs: number,
  eventEndMs: number,
  warningHourSeconds: number = 3600,
  warningTenMinSeconds: number = 600,
): CountdownSnapshot {
  const safeEndMs = Math.max(eventStartMs + 1000, eventEndMs);
  const totalMs = safeEndMs - eventStartMs;

  if (nowMs < eventStartMs) {
    const remainingMs = eventStartMs - nowMs;
    return {
      state: 'before',
      isComplete: false,
      totalMs,
      elapsedMs: 0,
      remainingMs,
      remainingSeconds: Math.ceil(remainingMs / 1000),
      fuseSecond: null,
      formattedRemaining: formatDurationHms(remainingMs),
      progressRatio: 0,
      xpLevel: 0,
      urgency: 'normal',
    };
  }

  if (nowMs >= safeEndMs) {
    return {
      state: 'after',
      isComplete: true,
      totalMs,
      elapsedMs: totalMs,
      remainingMs: 0,
      remainingSeconds: 0,
      fuseSecond: null,
      formattedRemaining: '00:00:00',
      progressRatio: 1,
      xpLevel: Math.round(totalMs / 3_600_000),
      urgency: 'complete',
    };
  }

  const elapsedMs = nowMs - eventStartMs;
  const remainingMs = safeEndMs - nowMs;
  const progressRatio = Math.min(1, Math.max(0, elapsedMs / totalMs));
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const xpLevel = Math.floor(elapsedMs / 3_600_000);

  let urgency: UrgencyLevel = 'normal';
  let fuseSecond: number | null = null;

  if (remainingSeconds <= 10) {
    urgency = 'fuse';
    fuseSecond = remainingSeconds;
  } else if (remainingSeconds < 60) {
    urgency = 'critical';
  } else if (remainingSeconds < warningTenMinSeconds) {
    urgency = 'warning';
  } else if (remainingSeconds < warningHourSeconds) {
    urgency = 'elevated';
  }

  return {
    state: 'during',
    isComplete: false,
    totalMs,
    elapsedMs,
    remainingMs,
    remainingSeconds,
    fuseSecond,
    formattedRemaining: formatDurationHms(remainingMs),
    progressRatio,
    xpLevel,
    urgency,
  };
}

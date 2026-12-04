import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_TIMEZONE,
  adjustEventEndByMinutes,
  computeCountdownSnapshot,
  formatDurationHms,
  getClockParts,
  getMsUntilNextSecond,
  isValidTimeZone,
} from './clockMath';

describe('clockMath', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('zero-pads hours, minutes, seconds, and single-digit days in Asia/Kolkata', () => {
    const sample = new Date('2026-12-02T21:37:09.420Z');
    const parts = getClockParts(sample, DEFAULT_TIMEZONE);

    expect(parts.formattedTime).toBe('03:07:09');
    expect(parts.hours).toBe('03');
    expect(parts.minutes).toBe('07');
    expect(parts.seconds).toBe('09');
    expect(parts.formattedDate).toBe('Thu, 03 Dec 2026');
    expect(parts.timeZone).toBe('Asia/Kolkata');
  });

  it('handles midnight rollover cleanly from 23:59:59 to 00:00:00 without 24:00:00', () => {
    const beforeMidnight = new Date('2026-12-02T18:29:59.000Z');
    const atMidnight = new Date('2026-12-02T18:30:00.000Z');

    const beforeParts = getClockParts(beforeMidnight, 'Asia/Kolkata');
    const midnightParts = getClockParts(atMidnight, 'Asia/Kolkata');

    expect(beforeParts.formattedTime).toBe('23:59:59');
    expect(beforeParts.formattedDate).toBe('Wed, 02 Dec 2026');

    expect(midnightParts.formattedTime).toBe('00:00:00');
    expect(midnightParts.hour24).toBe(0);
    expect(midnightParts.formattedDate).toBe('Thu, 03 Dec 2026');
  });

  it('formats the exact same instant accurately across IANA timezone overrides', () => {
    const instant = new Date('2026-12-02T18:30:00.000Z');

    expect(getClockParts(instant, 'Asia/Kolkata').formattedTime).toBe('00:00:00');
    expect(getClockParts(instant, 'UTC').formattedTime).toBe('18:30:00');
    expect(getClockParts(instant, 'America/New_York').formattedTime).toBe('13:30:00');
    expect(getClockParts(instant, 'Asia/Tokyo').formattedTime).toBe('03:30:00');
  });

  it('validates IANA timezones and falls back to Asia/Kolkata on invalid override', () => {
    expect(isValidTimeZone('Asia/Kolkata')).toBe(true);
    expect(isValidTimeZone('Mars/Olympus_Mons')).toBe(false);

    const instant = new Date('2026-12-02T18:30:00.000Z');
    const fallbackParts = getClockParts(instant, 'Mars/Olympus_Mons');
    expect(fallbackParts.timeZone).toBe('Asia/Kolkata');
    expect(fallbackParts.formattedTime).toBe('00:00:00');
  });

  it('never skips a second across a simulated full hour of boundary-aligned ticks', () => {
    vi.useFakeTimers();
    const startMs = new Date('2026-12-02T18:00:00.437Z').getTime();
    vi.setSystemTime(startMs);

    const observed: string[] = [];

    const tick = () => {
      const now = new Date();
      observed.push(getClockParts(now, 'Asia/Kolkata').formattedTime);
      setTimeout(tick, getMsUntilNextSecond(now));
    };

    tick();
    vi.advanceTimersByTime(3600 * 1000);

    expect(observed.length).toBe(3601);
    expect(observed[0]).toBe('23:30:00');
    expect(observed[1799]).toBe('23:59:59');
    expect(observed[1800]).toBe('00:00:00');
    expect(observed[3600]).toBe('00:30:00');

    for (let i = 1; i < observed.length; i++) {
      const expected = getClockParts(
        new Date(Math.floor(startMs / 1000) * 1000 + i * 1000),
        'Asia/Kolkata',
      ).formattedTime;
      expect(observed[i]).toBe(expected);
    }
  });

  it('computes before, during, and after states for absolute eventStart/eventEnd countdown', () => {
    const start = 1_700_000_000_000;
    const end = start + 24 * 3_600_000;

    const before = computeCountdownSnapshot(start - 3600_000, start, end, 3600, 600);
    expect(before.state).toBe('before');
    expect(before.formattedRemaining).toBe('01:00:00');
    expect(before.progressRatio).toBe(0);
    expect(before.urgency).toBe('normal');

    const midpoint = computeCountdownSnapshot(start + 12 * 3_600_000, start, end, 3600, 600);
    expect(midpoint.state).toBe('during');
    expect(midpoint.formattedRemaining).toBe('12:00:00');
    expect(midpoint.progressRatio).toBeCloseTo(0.5, 5);
    expect(midpoint.urgency).toBe('normal');

    const warning = computeCountdownSnapshot(end - 1800_000, start, end, 3600, 600);
    expect(warning.state).toBe('during');
    expect(warning.urgency).toBe('elevated');

    const tenMinWarning = computeCountdownSnapshot(end - 300_000, start, end, 3600, 600);
    expect(tenMinWarning.state).toBe('during');
    expect(tenMinWarning.urgency).toBe('warning');

    const critical = computeCountdownSnapshot(end - 45_000, start, end, 3600, 600);
    expect(critical.state).toBe('during');
    expect(critical.urgency).toBe('critical');

    const fuse = computeCountdownSnapshot(end - 7_000, start, end, 3600, 600);
    expect(fuse.state).toBe('during');
    expect(fuse.urgency).toBe('fuse');
    expect(fuse.fuseSecond).toBe(7);

    const after = computeCountdownSnapshot(end + 5000, start, end, 3600, 600);
    expect(after.state).toBe('after');
    expect(after.isComplete).toBe(true);
    expect(after.progressRatio).toBe(1);
    expect(after.urgency).toBe('complete');
  });

  it('adjusts eventEnd by +10 min / -10 min without dropping below start + 1 min', () => {
    const start = 1_700_000_000_000;
    const end = start + 20 * 60_000;

    expect(adjustEventEndByMinutes(start, end, 10)).toBe(start + 30 * 60_000);
    expect(adjustEventEndByMinutes(start, end, -10)).toBe(start + 10 * 60_000);
    expect(adjustEventEndByMinutes(start, start + 5 * 60_000, -10)).toBe(start + 60_000);
  });

  it('formats durations up to 24 hours in HH:MM:SS', () => {
    expect(formatDurationHms(24 * 3600 * 1000)).toBe('24:00:00');
    expect(formatDurationHms(3661 * 1000)).toBe('01:01:01');
  });
});

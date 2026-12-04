import { describe, expect, it } from 'vitest';
import { getCelestialPositions, resolveSkyVariant } from './skyMath';

describe('skyMath', () => {
  it('resolves exact day (06:00-17:59), dusk (18:00-19:59), and night (20:00-05:59) boundaries', () => {
    expect(resolveSkyVariant(5)).toBe('night');
    expect(resolveSkyVariant(6)).toBe('day');
    expect(resolveSkyVariant(12)).toBe('day');
    expect(resolveSkyVariant(17)).toBe('day');
    expect(resolveSkyVariant(18)).toBe('dusk');
    expect(resolveSkyVariant(19)).toBe('dusk');
    expect(resolveSkyVariant(20)).toBe('night');
    expect(resolveSkyVariant(0)).toBe('night');

    // Respects theme allowed variants fallback
    expect(resolveSkyVariant(12, ['night'])).toBe('night');
  });

  it('tracks real-time square pixel sun & moon arcs, stars, and edge torches', () => {
    const noon = getCelestialPositions(13, 0, 0, 'day');
    expect(noon.sun.visible).toBe(true);
    expect(noon.sun.yPercent).toBeLessThanOrEqual(36);
    expect(noon.moon.visible).toBe(false);
    expect(noon.starOpacity).toBe(0);
    expect(noon.torchOpacity).toBe(0);

    const dusk = getCelestialPositions(18, 30, 0, 'dusk');
    expect(dusk.sun.visible).toBe(true);
    expect(dusk.sun.xPercent).toBeGreaterThan(75);
    expect(dusk.moon.visible).toBe(true);
    expect(dusk.moon.xPercent).toBeLessThan(20);
    expect(dusk.starOpacity).toBeGreaterThan(0);
    expect(dusk.torchOpacity).toBe(1);

    const midnight = getCelestialPositions(0, 0, 0, 'night');
    expect(midnight.sun.visible).toBe(false);
    expect(midnight.moon.visible).toBe(true);
    expect(midnight.moon.xPercent).toBe(50);
    expect(midnight.moon.yPercent).toBe(35);
    expect(midnight.starOpacity).toBeGreaterThan(0.8);
    expect(midnight.torchOpacity).toBe(1);
  });
});

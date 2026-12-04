import { describe, expect, it } from 'vitest';
import {
  isAudioSupported,
  playThemeSound,
  resolveSoundPreset,
  unlockAudio,
} from './soundPlayer';

describe('soundPlayer procedural synthesis & autoplay fallback', () => {
  it('maps string sound identifiers to synthesized royalty-free note sequences', () => {
    for (const key of ['levelup.ogg', 'click.ogg', 'hiss.ogg', 'boom.ogg']) {
      const resolved = resolveSoundPreset(key);
      expect(resolved.enabled).toBe(true);
      expect(resolved.notes.length).toBeGreaterThan(0);
    }

    const disabled = resolveSoundPreset('none');
    expect(disabled.enabled).toBe(false);
  });

  it('fails gracefully without throwing when Web Audio API is unavailable', async () => {
    expect(isAudioSupported()).toBe(false);
    expect(await unlockAudio()).toBe(false);
    expect(() => playThemeSound('levelup.ogg', 0.3, true)).not.toThrow();
    expect(playThemeSound('levelup.ogg', 0.3, true)).toBe(false);
  });
});

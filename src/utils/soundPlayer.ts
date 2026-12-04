import type { ThemeSoundPreset, ThemeSoundPresetObject } from '../types/theme';

let sharedAudioCtx: AudioContext | null = null;
let audioUnlocked = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

export function isAudioSupported(): boolean {
  return getAudioContextConstructor() !== null;
}

export function isAudioUnlocked(): boolean {
  return audioUnlocked || sharedAudioCtx?.state === 'running';
}

function getAudioContext(): AudioContext | null {
  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'running') {
      audioUnlocked = true;
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Unlocks Web Audio on user gesture for browser autoplay restrictions.
 * Gracefully returns false if audio fails to initialize or is unsupported.
 */
export async function unlockAudio(): Promise<boolean> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    audioUnlocked = ctx.state === 'running';
    return audioUnlocked;
  } catch {
    return false;
  }
}

/**
 * Royalty-free Web Audio procedural presets mapped from sound identifiers.
 * Zero Mojang/Microsoft audio files are used or shipped.
 */
export const SYNTH_SOUND_PRESETS: Record<string, ThemeSoundPresetObject> = {
  'levelup.ogg': {
    enabled: true,
    notes: [
      { frequency: 523.25, durationMs: 85, delayMs: 0, gain: 0.3, waveform: 'triangle' },
      { frequency: 659.25, durationMs: 85, delayMs: 90, gain: 0.32, waveform: 'triangle' },
      { frequency: 783.99, durationMs: 95, delayMs: 180, gain: 0.35, waveform: 'triangle' },
      { frequency: 1046.5, durationMs: 240, delayMs: 280, gain: 0.4, waveform: 'sine' },
    ],
  },
  'click.ogg': {
    enabled: true,
    notes: [
      { frequency: 880, durationMs: 35, delayMs: 0, gain: 0.32, waveform: 'square' },
      { frequency: 1318.5, durationMs: 45, delayMs: 40, gain: 0.25, waveform: 'triangle' },
    ],
  },
  'hiss.ogg': {
    enabled: true,
    notes: [
      { frequency: 1200, durationMs: 90, delayMs: 0, gain: 0.25, waveform: 'sawtooth' },
      { frequency: 1650, durationMs: 110, delayMs: 95, gain: 0.28, waveform: 'sawtooth' },
      { frequency: 2100, durationMs: 150, delayMs: 210, gain: 0.32, waveform: 'square' },
    ],
  },
  'boom.ogg': {
    enabled: true,
    notes: [
      { frequency: 130.81, durationMs: 140, delayMs: 0, gain: 0.5, waveform: 'sawtooth' },
      { frequency: 98.0, durationMs: 220, delayMs: 90, gain: 0.52, waveform: 'triangle' },
      { frequency: 65.41, durationMs: 340, delayMs: 180, gain: 0.55, waveform: 'sine' },
    ],
  },
};

export function resolveSoundPreset(preset: ThemeSoundPreset): ThemeSoundPresetObject {
  if (typeof preset === 'string') {
    const key = preset.trim().toLowerCase();
    return (
      SYNTH_SOUND_PRESETS[key] ?? {
        enabled: key !== 'none' && key !== 'off',
        notes: SYNTH_SOUND_PRESETS['click.ogg'].notes,
      }
    );
  }
  return preset;
}

/**
 * Plays synthesized royalty-free Web Audio notes defined strictly by the active JSON theme.
 * Fails gracefully if audio is blocked or unsupported.
 */
export function playThemeSound(
  preset: ThemeSoundPreset,
  masterVolume: number,
  enabled: boolean,
): boolean {
  const resolved = resolveSoundPreset(preset);
  if (!enabled || !resolved.enabled || resolved.notes.length === 0) {
    return false;
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const baseTime = ctx.currentTime;
    const safeMaster = Math.min(1, Math.max(0, masterVolume));

    for (const note of resolved.notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const startAt = baseTime + Math.max(0, note.delayMs) / 1000;
      const duration = Math.max(0.02, note.durationMs / 1000);
      const peakGain = Math.max(0.001, (note.gain ?? 0.35) * safeMaster);

      osc.type = note.waveform ?? 'triangle';
      osc.frequency.setValueAtTime(note.frequency, startAt);

      gainNode.gain.setValueAtTime(0.0001, startAt);
      gainNode.gain.exponentialRampToValueAtTime(peakGain, startAt + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startAt);
      osc.stop(startAt + duration + 0.02);
    }
    return true;
  } catch {
    return false;
  }
}

import { create } from 'zustand';
import type { SyncEventPayload } from '../sync/SyncAdapter';
import { DEFAULT_EVENT_DURATION_HOURS, adjustEventEndByMinutes } from '../utils/clockMath';

export const EVENT_STORAGE_KEY = 'sustain-iq-event-window-v2';

export type EventWindow = SyncEventPayload;

interface ClockState extends EventWindow {
  nowMs: number;
  syncNow: () => void;
  startOrResume: () => void;
  pause: () => void;
  resetTimer: () => void;
  setCustomDurationMs: (durationMs: number, autoStart?: boolean) => void;
  setEventWindow: (startMs: number, endMs: number) => void;
  setEventStartMs: (startMs: number) => void;
  setEventEndMs: (endMs: number) => void;
  adjustEventEndMinutes: (deltaMinutes: number) => void;
  resetEvent24hFromNow: (durationHours?: number) => void;
  applyRemoteEventWindow: (window: EventWindow) => void;
}

export function getDefaultEventWindow(
  anchorMs: number = Date.now(),
  durationHours: number = DEFAULT_EVENT_DURATION_HOURS,
): EventWindow {
  const durationMs = Math.max(60_000, Math.round(durationHours * 3_600_000));
  return {
    eventStartMs: anchorMs,
    eventEndMs: anchorMs + durationMs,
    isPaused: false,
    pausedAtMs: null,
    configuredDurationMs: durationMs,
  };
}

export function loadStoredEventWindow(): EventWindow {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return getDefaultEventWindow();
  }

  try {
    const raw = localStorage.getItem(EVENT_STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultEventWindow();
      localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<EventWindow>;
    if (
      typeof parsed.eventStartMs === 'number' &&
      Number.isFinite(parsed.eventStartMs) &&
      typeof parsed.eventEndMs === 'number' &&
      Number.isFinite(parsed.eventEndMs)
    ) {
      const safeEnd = Math.max(parsed.eventStartMs + 1000, parsed.eventEndMs);
      const isPaused = typeof parsed.isPaused === 'boolean' ? parsed.isPaused : false;
      const pausedAtMs =
        isPaused && typeof parsed.pausedAtMs === 'number' && Number.isFinite(parsed.pausedAtMs)
          ? parsed.pausedAtMs
          : null;
      const configuredDurationMs =
        typeof parsed.configuredDurationMs === 'number' &&
        Number.isFinite(parsed.configuredDurationMs) &&
        parsed.configuredDurationMs >= 1000
          ? parsed.configuredDurationMs
          : safeEnd - parsed.eventStartMs;

      return {
        eventStartMs: parsed.eventStartMs,
        eventEndMs: safeEnd,
        isPaused,
        pausedAtMs,
        configuredDurationMs,
      };
    }
  } catch {
    // Ignore storage errors.
  }

  return getDefaultEventWindow();
}

function saveEventWindow(windowData: EventWindow): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(windowData));
  } catch {
    // Ignore storage errors.
  }
}

export function extractEventWindow(state: EventWindow): EventWindow {
  return {
    eventStartMs: state.eventStartMs,
    eventEndMs: state.eventEndMs,
    isPaused: state.isPaused,
    pausedAtMs: state.pausedAtMs,
    configuredDurationMs: state.configuredDurationMs,
  };
}

const initialWindow = loadStoredEventWindow();

export const useClockStore = create<ClockState>((set, get) => ({
  nowMs: Date.now(),
  ...initialWindow,

  syncNow: () => {
    set({ nowMs: Date.now() });
  },

  startOrResume: () => {
    const now = Date.now();
    const state = get();

    if (state.isPaused && state.pausedAtMs !== null) {
      const pausedDuration = Math.max(0, now - state.pausedAtMs);
      const next: EventWindow = {
        eventStartMs: state.eventStartMs + pausedDuration,
        eventEndMs: state.eventEndMs + pausedDuration,
        isPaused: false,
        pausedAtMs: null,
        configuredDurationMs: state.configuredDurationMs,
      };
      saveEventWindow(next);
      set({ ...next, nowMs: now });
      return;
    }

    // If timer already finished or wasn't running, start a fresh run of configuredDurationMs
    if (now >= state.eventEndMs) {
      const next: EventWindow = {
        eventStartMs: now,
        eventEndMs: now + state.configuredDurationMs,
        isPaused: false,
        pausedAtMs: null,
        configuredDurationMs: state.configuredDurationMs,
      };
      saveEventWindow(next);
      set({ ...next, nowMs: now });
    }
  },

  pause: () => {
    const state = get();
    if (state.isPaused) return;
    const now = Date.now();
    const next: EventWindow = {
      ...extractEventWindow(state),
      isPaused: true,
      pausedAtMs: now,
    };
    saveEventWindow(next);
    set({ ...next, nowMs: now });
  },

  resetTimer: () => {
    const now = Date.now();
    const state = get();
    const duration = Math.max(1000, state.configuredDurationMs);
    const next: EventWindow = {
      eventStartMs: now,
      eventEndMs: now + duration,
      isPaused: true,
      pausedAtMs: now,
      configuredDurationMs: duration,
    };
    saveEventWindow(next);
    set({ ...next, nowMs: now });
  },

  setCustomDurationMs: (durationMs: number, autoStart: boolean = false) => {
    const now = Date.now();
    const safeDuration = Math.max(1000, Math.round(durationMs));
    const next: EventWindow = {
      eventStartMs: now,
      eventEndMs: now + safeDuration,
      isPaused: !autoStart,
      pausedAtMs: autoStart ? null : now,
      configuredDurationMs: safeDuration,
    };
    saveEventWindow(next);
    set({ ...next, nowMs: now });
  },

  setEventWindow: (startMs: number, endMs: number) => {
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return;
    const safeEnd = Math.max(startMs + 60_000, endMs);
    const state = get();
    const next: EventWindow = {
      eventStartMs: startMs,
      eventEndMs: safeEnd,
      isPaused: state.isPaused,
      pausedAtMs: state.pausedAtMs,
      configuredDurationMs: safeEnd - startMs,
    };
    saveEventWindow(next);
    set({ ...next, nowMs: Date.now() });
  },

  setEventStartMs: (startMs: number) => {
    if (!Number.isFinite(startMs)) return;
    const state = get();
    const safeEnd = Math.max(startMs + 60_000, state.eventEndMs);
    const next: EventWindow = {
      eventStartMs: startMs,
      eventEndMs: safeEnd,
      isPaused: state.isPaused,
      pausedAtMs: state.pausedAtMs,
      configuredDurationMs: safeEnd - startMs,
    };
    saveEventWindow(next);
    set({ ...next, nowMs: Date.now() });
  },

  setEventEndMs: (endMs: number) => {
    if (!Number.isFinite(endMs)) return;
    const state = get();
    const safeEnd = Math.max(state.eventStartMs + 60_000, endMs);
    const next: EventWindow = {
      eventStartMs: state.eventStartMs,
      eventEndMs: safeEnd,
      isPaused: state.isPaused,
      pausedAtMs: state.pausedAtMs,
      configuredDurationMs: safeEnd - state.eventStartMs,
    };
    saveEventWindow(next);
    set({ ...next, nowMs: Date.now() });
  },

  adjustEventEndMinutes: (deltaMinutes: number) => {
    if (!Number.isFinite(deltaMinutes) || deltaMinutes === 0) return;
    const state = get();
    const nextEnd = adjustEventEndByMinutes(state.eventStartMs, state.eventEndMs, deltaMinutes);
    const next: EventWindow = {
      ...extractEventWindow(state),
      eventEndMs: nextEnd,
      configuredDurationMs: Math.max(60_000, nextEnd - state.eventStartMs),
    };
    saveEventWindow(next);
    set({ ...next, nowMs: Date.now() });
  },

  resetEvent24hFromNow: (durationHours: number = DEFAULT_EVENT_DURATION_HOURS) => {
    const now = Date.now();
    const next = getDefaultEventWindow(now, durationHours);
    saveEventWindow(next);
    set({ ...next, nowMs: now });
  },

  applyRemoteEventWindow: (windowData: EventWindow) => {
    const safeEnd = Math.max(windowData.eventStartMs + 1000, windowData.eventEndMs);
    const next: EventWindow = {
      eventStartMs: windowData.eventStartMs,
      eventEndMs: safeEnd,
      isPaused: Boolean(windowData.isPaused),
      pausedAtMs: windowData.isPaused ? (windowData.pausedAtMs ?? Date.now()) : null,
      configuredDurationMs:
        typeof windowData.configuredDurationMs === 'number' && windowData.configuredDurationMs >= 1000
          ? windowData.configuredDurationMs
          : safeEnd - windowData.eventStartMs,
    };
    saveEventWindow(next);
    set(next);
  },
}));

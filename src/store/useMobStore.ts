import { create } from 'zustand';
import {
  ALL_FUNNY_MOMENTS,
  ALL_MOB_KINDS,
  FUNNY_SPEECH_LINES,
  type ActiveMobInstance,
  type FunnyMomentKind,
  type MobDirection,
  type MobKind,
  type MobPace,
  type MobSpawnRequest,
} from '../types/mobs';
import { SPONSOR_LEAD_DELAY_MS } from '../utils/mobTimeline';

const MAX_ACTIVE_MOBS = 5;

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function createMobInstance(
  request: MobSpawnRequest = {},
  funnyChancePercent: number = 15,
): ActiveMobInstance {
  const kind: MobKind =
    !request.kind || request.kind === 'random' ? pickRandom(ALL_MOB_KINDS) : request.kind;

  const direction: MobDirection =
    !request.direction || request.direction === 'random'
      ? Math.random() < 0.5
        ? 'ltr'
        : 'rtl'
      : request.direction;

  let funnyMoment: FunnyMomentKind;
  if (!request.funnyMoment || request.funnyMoment === 'random') {
    funnyMoment =
      Math.random() * 100 < funnyChancePercent ? pickRandom(ALL_FUNNY_MOMENTS) : 'none';
  } else {
    funnyMoment = request.funnyMoment;
  }

  let pace: MobPace =
    !request.pace || request.pace === 'random'
      ? Math.random() < 0.4
        ? 'run'
        : 'walk'
      : request.pace;

  if (funnyMoment === 'caffeine-rush' || funnyMoment === 'chased') {
    pace = 'run';
  }

  const baseDuration = pace === 'run' ? 6800 : 12800;
  const durationMs =
    funnyMoment === 'nap' || funnyMoment === 'trade-offer' ? baseDuration + 2500 : baseDuration;

  const speechText =
    funnyMoment !== 'none' ? pickRandom(FUNNY_SPEECH_LINES[funnyMoment]) : null;

  const chaserOptions = ALL_MOB_KINDS.filter((k) => k !== kind);
  const chaserKind = funnyMoment === 'chased' ? pickRandom(chaserOptions) : undefined;

  const now = Date.now();

  return {
    id: `mob-${now}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    direction,
    pace,
    funnyMoment,
    speechText,
    durationMs,
    laneOffsetPx: Math.round((Math.random() - 0.5) * 10),
    createdAtMs: now,
    appearAtMs: now + SPONSOR_LEAD_DELAY_MS,
    chaserKind,
  };
}

interface MobStoreState {
  mobs: ActiveMobInstance[];
  spawnMob: (request?: MobSpawnRequest, funnyChancePercent?: number) => ActiveMobInstance;
  addRemoteMob: (mob: ActiveMobInstance) => void;
  removeMob: (id: string) => void;
  clearMobs: () => void;
}

export const useMobStore = create<MobStoreState>((set) => ({
  mobs: [],

  spawnMob: (request = {}, funnyChancePercent = 15) => {
    const instance = createMobInstance(request, funnyChancePercent);
    set((state) => ({
      mobs: [...state.mobs.slice(-(MAX_ACTIVE_MOBS - 1)), instance],
    }));
    return instance;
  },

  addRemoteMob: (mob: ActiveMobInstance) => {
    set((state) => {
      if (state.mobs.some((m) => m.id === mob.id)) return state;
      return {
        mobs: [...state.mobs.slice(-(MAX_ACTIVE_MOBS - 1)), mob],
      };
    });
  },

  removeMob: (id: string) => {
    set((state) => ({
      mobs: state.mobs.filter((m) => m.id !== id),
    }));
  },

  clearMobs: () => {
    set({ mobs: [] });
  },
}));

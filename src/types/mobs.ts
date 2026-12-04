export type MobKind =
  | 'voxel-builder'
  | 'voxel-merchant'
  | 'voxel-bot'
  | 'voxel-scout'
  | 'voxel-bee'
  | 'voxel-chicken'
  | 'voxel-sheep'
  | 'voxel-slime';

export type MobDirection = 'ltr' | 'rtl';
export type MobPace = 'walk' | 'run';
export type FunnyMomentKind =
  | 'none'
  | 'trip'
  | 'caffeine-rush'
  | 'trade-offer'
  | 'chased'
  | 'confetti-jump'
  | 'nap';

export interface MobSpawnRequest {
  kind?: MobKind | 'random';
  direction?: MobDirection | 'random';
  pace?: MobPace | 'random';
  funnyMoment?: FunnyMomentKind | 'random';
}

export interface ActiveMobInstance {
  id: string;
  kind: MobKind;
  direction: MobDirection;
  pace: MobPace;
  funnyMoment: FunnyMomentKind;
  speechText: string | null;
  durationMs: number;
  laneOffsetPx: number;
  createdAtMs: number;
  appearAtMs: number;
  chaserKind?: MobKind;
}

export const ALL_MOB_KINDS: MobKind[] = [
  'voxel-builder',
  'voxel-merchant',
  'voxel-bot',
  'voxel-scout',
  'voxel-bee',
  'voxel-chicken',
  'voxel-sheep',
  'voxel-slime',
];

export const ALL_FUNNY_MOMENTS: Exclude<FunnyMomentKind, 'none'>[] = [
  'trip',
  'caffeine-rush',
  'trade-offer',
  'chased',
  'confetti-jump',
  'nap',
];

export const FUNNY_SPEECH_LINES: Record<Exclude<FunnyMomentKind, 'none'>, string[]> = {
  trip: ['WHOA! Bug in prod?!', 'Tripped on a semicolon!', 'CSS overflow!!'],
  'caffeine-rush': ['COFFEE +100!!', 'SPRINT MODE ENGAGED!', '2AM ENERGY!!'],
  'trade-offer': ['3 Coffees -> 1 Working Build?', 'Hrmm... needs more RGB!', 'Trade snacks for Wi-Fi?'],
  chased: ['DEADLINE APPROACHING!', 'RUN! DEMO TIME!!', 'IT FOLLOWED ME!!'],
  'confetti-jump': ['IT COMPILED!!', 'ZERO ERRORS?!', 'SHIP IT!!'],
  nap: ['Zzz... 5 more mins...', 'Zzz... npm install...', 'Oh! Still building!'],
};

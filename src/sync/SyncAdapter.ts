import type { ActiveMobInstance } from '../types/mobs';
import type { ThemeConfig } from '../types/theme';

export type AnnouncementMode = 'none' | 'ticker' | 'takeover';
export type AnnouncementKind = 'advancement' | 'warning' | 'note' | 'announcement' | 'update';
export type AnnouncementIcon =
  | 'emerald'
  | 'trophy'
  | 'alert'
  | 'megaphone'
  | 'scroll'
  | 'gear'
  | 'bell'
  | 'bolt';

export interface AnnouncementState {
  id: string;
  text: string;
  title?: string;
  kind: AnnouncementKind;
  icon: AnnouncementIcon;
  mode: AnnouncementMode;
  autoCloseMs: number | null;
  sentAtMs: number;
}

export interface AnnouncementBundle {
  tickerQueue: AnnouncementState[];
  takeover: AnnouncementState | null;
}

export type QrMode = 'link' | 'wifi';
export type WifiSecurity = 'WPA' | 'WEP' | 'nopass';
export type MainDisplayMode = 'countdown' | 'clock';

export interface SyncSettingsPayload {
  displayMode: MainDisplayMode;
  showSeconds: boolean;
  blinkColon: boolean;
  showDate: boolean;
  showEventName: boolean;
  showCountdown: boolean;
  soundEnabled: boolean;
  tickerDurationSeconds: number;
  eventNameOverride: string;
  timeZone: string;
  themeId: string;
  panicMode: boolean;
  showQrCode: boolean;
  qrMode: QrMode;
  qrLabel: string;
  qrUrl: string;
  qrWifiSsid: string;
  qrWifiPassword: string;
  qrWifiSecurity: WifiSecurity;
  mobsEnabled: boolean;
  mobsAutoSpawn: boolean;
  mobsIntervalSeconds: number;
  mobsFunnyChancePercent: number;
}

export interface SyncEventPayload {
  eventStartMs: number;
  eventEndMs: number;
  isPaused: boolean;
  pausedAtMs: number | null;
  configuredDurationMs: number;
}

export interface SyncSnapshot {
  settings: SyncSettingsPayload;
  event: SyncEventPayload;
  announcements: AnnouncementBundle;
  theme: ThemeConfig;
}

export type SyncMessage =
  | { type: 'SETTINGS_UPDATED'; senderId: string; payload: SyncSettingsPayload }
  | { type: 'EVENT_UPDATED'; senderId: string; payload: SyncEventPayload }
  | { type: 'ANNOUNCEMENT_UPDATED'; senderId: string; payload: AnnouncementBundle }
  | { type: 'THEME_UPDATED'; senderId: string; payload: { theme: ThemeConfig } }
  | { type: 'SPAWN_MOB'; senderId: string; payload: ActiveMobInstance }
  | { type: 'CLEAR_MOBS'; senderId: string }
  | { type: 'REQUEST_SNAPSHOT'; senderId: string }
  | { type: 'STATE_SNAPSHOT'; senderId: string; payload: SyncSnapshot };

export type SyncListener = (message: SyncMessage) => void;

/**
 * Transport-agnostic synchronization interface.
 * Implementations can use BroadcastChannel (same-origin tabs), WebSocket, or Supabase Realtime.
 */
export interface SyncAdapter {
  readonly transportName: string;
  isConnected(): boolean;
  publish(message: SyncMessage): void;
  subscribe(listener: SyncListener): () => void;
  close(): void;
}

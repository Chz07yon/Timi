import { create } from 'zustand';
import type { MainDisplayMode, QrMode, SyncSettingsPayload, WifiSecurity } from '../sync/SyncAdapter';
import { DEFAULT_THEME } from '../theme/themeLoader';
import { DEFAULT_TIMEZONE, isValidTimeZone, resolveTimeZone } from '../utils/clockMath';

export const SETTINGS_STORAGE_KEY = 'sustain-iq-clock-settings-v2';
const MOB_DEFAULTS_MIGRATED_KEY = 'sustain-iq-mob-defaults-v2';

export type ClockSettings = SyncSettingsPayload;

interface SettingsState extends ClockSettings {
  setDisplayMode: (mode: MainDisplayMode) => void;
  setShowSeconds: (value: boolean) => void;
  setBlinkColon: (value: boolean) => void;
  setShowDate: (value: boolean) => void;
  setShowEventName: (value: boolean) => void;
  setShowCountdown: (value: boolean) => void;
  setSoundEnabled: (value: boolean) => void;
  setTickerDurationSeconds: (seconds: number) => void;
  setEventNameOverride: (value: string) => void;
  setTimeZone: (value: string) => boolean;
  setThemeId: (themeId: string) => void;
  setPanicMode: (value: boolean) => void;
  setShowQrCode: (value: boolean) => void;
  setQrMode: (mode: QrMode) => void;
  setQrLabel: (label: string) => void;
  setQrUrl: (url: string) => void;
  setQrWifiSsid: (ssid: string) => void;
  setQrWifiPassword: (password: string) => void;
  setQrWifiSecurity: (security: WifiSecurity) => void;
  setMobsEnabled: (value: boolean) => void;
  setMobsAutoSpawn: (value: boolean) => void;
  setMobsIntervalSeconds: (seconds: number) => void;
  setMobsFunnyChancePercent: (percent: number) => void;
  resetTimeZone: (defaultTimeZone?: string) => void;
  applyRemoteSettings: (settings: ClockSettings) => void;
  hydrateFromStorage: () => void;
}

export function getDefaultSettings(defaultTimeZone: string = DEFAULT_THEME.labels.defaultTimeZone): ClockSettings {
  return {
    displayMode: 'countdown',
    showSeconds: true,
    blinkColon: true,
    showDate: true,
    showEventName: true,
    showCountdown: true,
    soundEnabled: true,
    tickerDurationSeconds: 10,
    eventNameOverride: '',
    timeZone: resolveTimeZone(defaultTimeZone, DEFAULT_TIMEZONE),
    themeId: DEFAULT_THEME.id,
    panicMode: false,
    showQrCode: false,
    qrMode: 'link',
    qrLabel: 'SUBMIT PROJECT',
    qrUrl: 'https://sustain-iq.vercel.app',
    qrWifiSsid: 'SustainIQ-Hackathon',
    qrWifiPassword: '',
    qrWifiSecurity: 'WPA',
    mobsEnabled: true,
    mobsAutoSpawn: true,
    mobsIntervalSeconds: 150,
    mobsFunnyChancePercent: 15,
  };
}

export function loadStoredSettings(defaultTimeZone: string = DEFAULT_THEME.labels.defaultTimeZone): ClockSettings {
  const defaults = getDefaultSettings(defaultTimeZone);
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return defaults;
  }

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ClockSettings>;
    const needsMobMigration = localStorage.getItem(MOB_DEFAULTS_MIGRATED_KEY) !== '1';
    const rawInterval =
      needsMobMigration && parsed.mobsIntervalSeconds === 22
        ? defaults.mobsIntervalSeconds
        : parsed.mobsIntervalSeconds;
    const rawFunny =
      needsMobMigration && parsed.mobsFunnyChancePercent === 45
        ? defaults.mobsFunnyChancePercent
        : parsed.mobsFunnyChancePercent;
    const loaded: ClockSettings = {
      displayMode:
        parsed.displayMode === 'countdown' || parsed.displayMode === 'clock'
          ? parsed.displayMode
          : defaults.displayMode,
      showSeconds: typeof parsed.showSeconds === 'boolean' ? parsed.showSeconds : defaults.showSeconds,
      blinkColon: typeof parsed.blinkColon === 'boolean' ? parsed.blinkColon : defaults.blinkColon,
      showDate: typeof parsed.showDate === 'boolean' ? parsed.showDate : defaults.showDate,
      showEventName: typeof parsed.showEventName === 'boolean' ? parsed.showEventName : defaults.showEventName,
      showCountdown: typeof parsed.showCountdown === 'boolean' ? parsed.showCountdown : defaults.showCountdown,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      tickerDurationSeconds:
        typeof parsed.tickerDurationSeconds === 'number' &&
        Number.isFinite(parsed.tickerDurationSeconds) &&
        parsed.tickerDurationSeconds >= 2
          ? Math.min(120, Math.round(parsed.tickerDurationSeconds))
          : defaults.tickerDurationSeconds,
      eventNameOverride:
        typeof parsed.eventNameOverride === 'string' ? parsed.eventNameOverride : defaults.eventNameOverride,
      timeZone:
        typeof parsed.timeZone === 'string' && isValidTimeZone(parsed.timeZone)
          ? parsed.timeZone.trim()
          : defaults.timeZone,
      themeId: typeof parsed.themeId === 'string' && parsed.themeId ? parsed.themeId : defaults.themeId,
      panicMode: typeof parsed.panicMode === 'boolean' ? parsed.panicMode : defaults.panicMode,
      showQrCode: typeof parsed.showQrCode === 'boolean' ? parsed.showQrCode : defaults.showQrCode,
      qrMode: parsed.qrMode === 'wifi' || parsed.qrMode === 'link' ? parsed.qrMode : defaults.qrMode,
      qrLabel: typeof parsed.qrLabel === 'string' ? parsed.qrLabel : defaults.qrLabel,
      qrUrl: typeof parsed.qrUrl === 'string' ? parsed.qrUrl : defaults.qrUrl,
      qrWifiSsid: typeof parsed.qrWifiSsid === 'string' ? parsed.qrWifiSsid : defaults.qrWifiSsid,
      qrWifiPassword:
        typeof parsed.qrWifiPassword === 'string' ? parsed.qrWifiPassword : defaults.qrWifiPassword,
      qrWifiSecurity:
        parsed.qrWifiSecurity === 'WPA' ||
        parsed.qrWifiSecurity === 'WEP' ||
        parsed.qrWifiSecurity === 'nopass'
          ? parsed.qrWifiSecurity
          : defaults.qrWifiSecurity,
      mobsEnabled: typeof parsed.mobsEnabled === 'boolean' ? parsed.mobsEnabled : defaults.mobsEnabled,
      mobsAutoSpawn:
        typeof parsed.mobsAutoSpawn === 'boolean' ? parsed.mobsAutoSpawn : defaults.mobsAutoSpawn,
      mobsIntervalSeconds:
        typeof rawInterval === 'number' && rawInterval >= 4
          ? Math.min(600, Math.round(rawInterval))
          : defaults.mobsIntervalSeconds,
      mobsFunnyChancePercent:
        typeof rawFunny === 'number' && rawFunny >= 0
          ? Math.min(100, Math.round(rawFunny))
          : defaults.mobsFunnyChancePercent,
    };
    if (needsMobMigration) {
      saveSettings(loaded);
    }
    return loaded;
  } catch {
    return defaults;
  }
}

function saveSettings(settings: ClockSettings): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    localStorage.setItem(MOB_DEFAULTS_MIGRATED_KEY, '1');
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export function extractSettings(state: ClockSettings): ClockSettings {
  return {
    displayMode: state.displayMode,
    showSeconds: state.showSeconds,
    blinkColon: state.blinkColon,
    showDate: state.showDate,
    showEventName: state.showEventName,
    showCountdown: state.showCountdown,
    soundEnabled: state.soundEnabled,
    tickerDurationSeconds: state.tickerDurationSeconds,
    eventNameOverride: state.eventNameOverride,
    timeZone: state.timeZone,
    themeId: state.themeId,
    panicMode: state.panicMode,
    showQrCode: state.showQrCode,
    qrMode: state.qrMode,
    qrLabel: state.qrLabel,
    qrUrl: state.qrUrl,
    qrWifiSsid: state.qrWifiSsid,
    qrWifiPassword: state.qrWifiPassword,
    qrWifiSecurity: state.qrWifiSecurity,
    mobsEnabled: state.mobsEnabled,
    mobsAutoSpawn: state.mobsAutoSpawn,
    mobsIntervalSeconds: state.mobsIntervalSeconds,
    mobsFunnyChancePercent: state.mobsFunnyChancePercent,
  };
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const updateField = <K extends keyof ClockSettings>(key: K, value: ClockSettings[K]) => {
    const next = { ...extractSettings(get()), [key]: value };
    set({ [key]: value } as Pick<SettingsState, K>);
    saveSettings(next);
  };

  return {
    ...loadStoredSettings(),

    setDisplayMode: (mode) => updateField('displayMode', mode),
    setShowSeconds: (value) => updateField('showSeconds', value),
    setBlinkColon: (value) => updateField('blinkColon', value),
    setShowDate: (value) => updateField('showDate', value),
    setShowEventName: (value) => updateField('showEventName', value),
    setShowCountdown: (value) => updateField('showCountdown', value),
    setSoundEnabled: (value) => updateField('soundEnabled', value),
    setTickerDurationSeconds: (seconds) => {
      const clamped = Math.max(2, Math.min(120, Math.round(seconds || 10)));
      updateField('tickerDurationSeconds', clamped);
    },
    setEventNameOverride: (value) => updateField('eventNameOverride', value),

    setTimeZone: (value: string) => {
      const trimmed = value.trim();
      if (!isValidTimeZone(trimmed)) {
        return false;
      }
      updateField('timeZone', trimmed);
      return true;
    },

    setThemeId: (themeId) => updateField('themeId', themeId),
    setPanicMode: (value) => updateField('panicMode', value),
    setShowQrCode: (value) => updateField('showQrCode', value),
    setQrMode: (mode) => updateField('qrMode', mode),
    setQrLabel: (label) => updateField('qrLabel', label),
    setQrUrl: (url) => updateField('qrUrl', url),
    setQrWifiSsid: (ssid) => updateField('qrWifiSsid', ssid),
    setQrWifiPassword: (password) => updateField('qrWifiPassword', password),
    setQrWifiSecurity: (security) => updateField('qrWifiSecurity', security),
    setMobsEnabled: (value) => updateField('mobsEnabled', value),
    setMobsAutoSpawn: (value) => updateField('mobsAutoSpawn', value),
    setMobsIntervalSeconds: (seconds) =>
      updateField('mobsIntervalSeconds', Math.max(4, Math.min(600, Math.round(seconds || 150)))),
    setMobsFunnyChancePercent: (percent) =>
      updateField('mobsFunnyChancePercent', Math.max(0, Math.min(100, Math.round(percent || 0)))),

    resetTimeZone: (defaultTimeZone?: string) => {
      const resolved = resolveTimeZone(
        defaultTimeZone ?? DEFAULT_THEME.labels.defaultTimeZone,
        DEFAULT_TIMEZONE,
      );
      updateField('timeZone', resolved);
    },

    applyRemoteSettings: (settings: ClockSettings) => {
      const defaults = getDefaultSettings();
      const merged: ClockSettings = {
        ...defaults,
        ...settings,
        tickerDurationSeconds:
          typeof settings.tickerDurationSeconds === 'number' && settings.tickerDurationSeconds >= 2
            ? Math.min(120, Math.round(settings.tickerDurationSeconds))
            : defaults.tickerDurationSeconds,
        mobsIntervalSeconds:
          typeof settings.mobsIntervalSeconds === 'number' && settings.mobsIntervalSeconds >= 4
            ? Math.min(600, Math.round(settings.mobsIntervalSeconds))
            : defaults.mobsIntervalSeconds,
        mobsFunnyChancePercent:
          typeof settings.mobsFunnyChancePercent === 'number' && settings.mobsFunnyChancePercent >= 0
            ? Math.min(100, Math.round(settings.mobsFunnyChancePercent))
            : defaults.mobsFunnyChancePercent,
        timeZone: isValidTimeZone(settings.timeZone) ? settings.timeZone : DEFAULT_TIMEZONE,
      };
      set(merged);
      saveSettings(merged);
    },

    hydrateFromStorage: () => {
      set(loadStoredSettings());
    },
  };
});

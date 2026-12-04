import { beforeEach, describe, expect, it } from 'vitest';
import {
  SETTINGS_STORAGE_KEY,
  getDefaultSettings,
  loadStoredSettings,
  useSettingsStore,
} from './useSettingsStore';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'window', { value: globalThis, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true });
  return mockStorage;
}

describe('useSettingsStore', () => {
  beforeEach(() => {
    installMockLocalStorage();
    useSettingsStore.setState(getDefaultSettings());
  });

  it('defaults to Asia/Kolkata and initializes panic, QR, and display options', () => {
    const defaults = loadStoredSettings();
    expect(defaults.displayMode).toBe('countdown');
    expect(defaults.timeZone).toBe('Asia/Kolkata');
    expect(defaults.showSeconds).toBe(true);
    expect(defaults.blinkColon).toBe(true);
    expect(defaults.showDate).toBe(true);
    expect(defaults.showEventName).toBe(true);
    expect(defaults.showCountdown).toBe(true);
    expect(defaults.soundEnabled).toBe(true);
    expect(defaults.tickerDurationSeconds).toBe(10);
    expect(defaults.panicMode).toBe(false);
    expect(defaults.showQrCode).toBe(false);
    expect(defaults.qrMode).toBe('link');
  });

  it('persists toggles, panicMode, QR settings, and timezone to localStorage', () => {
    const store = useSettingsStore.getState();
    store.setShowSeconds(false);
    store.setBlinkColon(false);
    store.setShowDate(false);
    store.setShowEventName(false);
    store.setShowCountdown(false);
    store.setSoundEnabled(false);
    store.setTickerDurationSeconds(15);
    store.setEventNameOverride('SUSTAIN-IQ FINALS');
    store.setThemeId('corporate-clean');
    store.setPanicMode(true);
    store.setShowQrCode(true);
    store.setQrMode('wifi');
    store.setQrLabel('HACKATHON WI-FI');
    store.setQrWifiSsid('SustainIQ-5G');
    store.setQrWifiPassword('craft2026');
    store.setQrWifiSecurity('WPA');
    expect(store.setTimeZone('Europe/London')).toBe(true);

    expect(localStorage.getItem(SETTINGS_STORAGE_KEY)).not.toBeNull();

    expect(loadStoredSettings()).toEqual({
      displayMode: 'countdown',
      showSeconds: false,
      blinkColon: false,
      showDate: false,
      showEventName: false,
      showCountdown: false,
      soundEnabled: false,
      tickerDurationSeconds: 15,
      eventNameOverride: 'SUSTAIN-IQ FINALS',
      timeZone: 'Europe/London',
      themeId: 'corporate-clean',
      panicMode: true,
      showQrCode: true,
      qrMode: 'wifi',
      qrLabel: 'HACKATHON WI-FI',
      qrUrl: 'https://sustain-iq.vercel.app',
      qrWifiSsid: 'SustainIQ-5G',
      qrWifiPassword: 'craft2026',
      qrWifiSecurity: 'WPA',
      mobsEnabled: true,
      mobsAutoSpawn: true,
      mobsIntervalSeconds: 150,
      mobsFunnyChancePercent: 15,
    });
  });

  it('migrates legacy untouched mob defaults (22s / 45%) once while preserving later edits', () => {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        mobsIntervalSeconds: 22,
        mobsFunnyChancePercent: 45,
      }),
    );

    const migrated = loadStoredSettings();
    expect(migrated.mobsIntervalSeconds).toBe(150);
    expect(migrated.mobsFunnyChancePercent).toBe(15);

    useSettingsStore.getState().setMobsIntervalSeconds(22);
    useSettingsStore.getState().setMobsFunnyChancePercent(45);
    const reloaded = loadStoredSettings();
    expect(reloaded.mobsIntervalSeconds).toBe(22);
    expect(reloaded.mobsFunnyChancePercent).toBe(45);
  });

  it('rejects invalid IANA timezones and preserves the previous valid timezone', () => {
    const store = useSettingsStore.getState();
    expect(store.setTimeZone('Invalid/Zone')).toBe(false);
    expect(useSettingsStore.getState().timeZone).toBe('Asia/Kolkata');
  });
});

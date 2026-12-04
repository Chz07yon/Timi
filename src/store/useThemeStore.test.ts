import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PRESET_THEME, FALLBACK_PRESET_THEME } from '../theme/themeCatalog';
import { useThemeStore } from './useThemeStore';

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
}

describe('useThemeStore CRUD & JSON import', () => {
  beforeEach(() => {
    installMockLocalStorage();
    useThemeStore.setState({
      theme: DEFAULT_PRESET_THEME,
      customThemes: [],
      themeErrors: [],
    });
  });

  it('duplicates, saves, and deletes custom themes while protecting presets', () => {
    const store = useThemeStore.getState();

    // Cannot delete built-in preset
    expect(store.deleteCustomTheme(DEFAULT_PRESET_THEME.id)).toBe(false);

    const copy = store.duplicateTheme(DEFAULT_PRESET_THEME, 'Hackathon Neon');
    expect(copy.id).toBe('hackathon-neon');
    expect(useThemeStore.getState().customThemes).toHaveLength(1);

    const updated = {
      ...copy,
      colors: { ...copy.colors, primary: '#00FFAA' },
    };
    expect(useThemeStore.getState().saveCustomTheme(updated)).toBe(true);
    expect(useThemeStore.getState().theme.colors.primary).toBe('#00FFAA');

    expect(useThemeStore.getState().deleteCustomTheme('hackathon-neon')).toBe(true);
    expect(useThemeStore.getState().customThemes).toHaveLength(0);
    expect(useThemeStore.getState().theme.id).toBe(DEFAULT_PRESET_THEME.id);
  });

  it('imports valid theme JSON via Zod and rejects invalid JSON', () => {
    const bad = useThemeStore.getState().importThemeFromJson('{"id": "bad"}');
    expect(bad.ok).toBe(false);
    expect(bad.errors.length).toBeGreaterThan(0);

    const validJson = JSON.stringify({
      ...FALLBACK_PRESET_THEME,
      id: 'custom-imported',
      name: 'Custom Imported',
    });
    const good = useThemeStore.getState().importThemeFromJson(validJson);
    expect(good.ok).toBe(true);
    expect(useThemeStore.getState().theme.id).toBe('custom-imported');
  });
});

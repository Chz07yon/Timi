import { create } from 'zustand';
import {
  DEFAULT_PRESET_THEME,
  PRESET_THEMES,
  findPresetTheme,
  isPresetThemeId,
} from '../theme/themeCatalog';
import {
  applyThemeToDocument,
  parseThemeWithZod,
} from '../theme/themeLoader';
import type { ThemeConfig } from '../theme/themeSchema';

export const CUSTOM_THEMES_STORAGE_KEY = 'sustain-iq-custom-themes-v2';
export const ACTIVE_THEME_ID_STORAGE_KEY = 'sustain-iq-active-theme-id-v2';
export const ACTIVE_THEME_SNAPSHOT_KEY = 'sustain-iq-active-theme-snapshot-v2';

interface ThemeState {
  theme: ThemeConfig;
  customThemes: ThemeConfig[];
  themeErrors: string[];
  initTheme: () => Promise<void>;
  getAllThemes: () => ThemeConfig[];
  selectTheme: (themeId: string) => boolean;
  updateActiveTheme: (candidate: ThemeConfig) => boolean;
  saveCustomTheme: (candidate: ThemeConfig) => boolean;
  duplicateTheme: (source: ThemeConfig, customName?: string) => ThemeConfig;
  deleteCustomTheme: (themeId: string) => boolean;
  importThemeFromJson: (rawJson: string) => { ok: boolean; errors: string[] };
  applyRemoteTheme: (candidate: unknown) => void;
  resetToDefaultPreset: () => void;
}

function readCustomThemesFromStorage(): ThemeConfig[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return [];
  }
  try {
    const raw = localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: ThemeConfig[] = [];
    for (const item of parsed) {
      const res = parseThemeWithZod(item);
      if (res.ok) {
        valid.push(res.theme);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

function writeCustomThemesToStorage(customThemes: ThemeConfig[]): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(customThemes));
  } catch {
    // Ignore storage quota errors.
  }
}

function readActiveThemeSnapshot(): ThemeConfig | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = localStorage.getItem(ACTIVE_THEME_SNAPSHOT_KEY);
    if (!raw) return null;
    const res = parseThemeWithZod(JSON.parse(raw));
    if (!res.ok) return null;
    // Always use latest shipped preset definition when active theme is a built-in preset
    if (isPresetThemeId(res.theme.id)) {
      return findPresetTheme(res.theme.id) ?? res.theme;
    }
    return res.theme;
  } catch {
    return null;
  }
}

function writeActiveThemeSnapshot(theme: ThemeConfig): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(ACTIVE_THEME_ID_STORAGE_KEY, theme.id);
    localStorage.setItem(ACTIVE_THEME_SNAPSHOT_KEY, JSON.stringify(theme));
  } catch {
    // Ignore storage quota errors.
  }
}

function slugifyId(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'custom-theme'
  );
}

const initialCustomThemes = readCustomThemesFromStorage();
const initialActive = readActiveThemeSnapshot() ?? DEFAULT_PRESET_THEME;

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initialActive,
  customThemes: initialCustomThemes,
  themeErrors: [],

  initTheme: async () => {
    const storedSnapshot = readActiveThemeSnapshot();
    if (storedSnapshot) {
      applyThemeToDocument(storedSnapshot);
      set({ theme: storedSnapshot, themeErrors: [] });
      return;
    }

    applyThemeToDocument(DEFAULT_PRESET_THEME);

    try {
      const response = await fetch('/themes/sustain-iq-blocky.json', { cache: 'no-cache' });
      if (response.ok) {
        const json: unknown = await response.json();
        const res = parseThemeWithZod(json);
        if (res.ok) {
          applyThemeToDocument(res.theme);
          set({ theme: res.theme, themeErrors: [] });
        }
      }
    } catch {
      // Offline or test env: bundled preset remains active.
    }
  },

  getAllThemes: () => {
    return [...PRESET_THEMES, ...get().customThemes];
  },

  selectTheme: (themeId: string) => {
    const preset = findPresetTheme(themeId);
    const custom = get().customThemes.find((item) => item.id === themeId);
    const target = preset ?? custom;
    if (!target) return false;

    applyThemeToDocument(target);
    writeActiveThemeSnapshot(target);
    set({ theme: target, themeErrors: [] });
    return true;
  },

  updateActiveTheme: (candidate: ThemeConfig) => {
    const parsed = parseThemeWithZod(candidate);
    if (!parsed.ok) {
      set({ themeErrors: parsed.errors });
      return false;
    }

    applyThemeToDocument(parsed.theme);
    writeActiveThemeSnapshot(parsed.theme);

    // If editing a custom theme in-place, also update it in customThemes list
    const existingCustomIdx = get().customThemes.findIndex((t) => t.id === parsed.theme.id);
    if (existingCustomIdx >= 0 && !isPresetThemeId(parsed.theme.id)) {
      const nextCustom = [...get().customThemes];
      nextCustom[existingCustomIdx] = parsed.theme;
      writeCustomThemesToStorage(nextCustom);
      set({ theme: parsed.theme, customThemes: nextCustom, themeErrors: [] });
    } else {
      set({ theme: parsed.theme, themeErrors: [] });
    }
    return true;
  },

  saveCustomTheme: (candidate: ThemeConfig) => {
    const parsed = parseThemeWithZod(candidate);
    if (!parsed.ok) {
      set({ themeErrors: parsed.errors });
      return false;
    }

    // If someone tries to save over a preset ID, mint a custom ID automatically
    let toSave = parsed.theme;
    if (isPresetThemeId(toSave.id)) {
      toSave = {
        ...toSave,
        id: `${toSave.id}-custom-${Date.now().toString(36)}`,
        name: `${toSave.name} (Custom)`,
      };
    }

    const existingIdx = get().customThemes.findIndex((t) => t.id === toSave.id);
    const nextCustom = [...get().customThemes];
    if (existingIdx >= 0) {
      nextCustom[existingIdx] = toSave;
    } else {
      nextCustom.push(toSave);
    }

    writeCustomThemesToStorage(nextCustom);
    applyThemeToDocument(toSave);
    writeActiveThemeSnapshot(toSave);
    set({ theme: toSave, customThemes: nextCustom, themeErrors: [] });
    return true;
  },

  duplicateTheme: (source: ThemeConfig, customName?: string) => {
    const baseName = customName?.trim() || `${source.name} Copy`;
    const baseId = slugifyId(baseName);
    const existingIds = new Set([...PRESET_THEMES, ...get().customThemes].map((t) => t.id));
    let finalId = baseId;
    let counter = 2;
    while (existingIds.has(finalId)) {
      finalId = `${baseId}-${counter}`;
      counter += 1;
    }

    const duplicated: ThemeConfig = {
      ...structuredClone(source),
      id: finalId,
      name: baseName,
    };

    const nextCustom = [...get().customThemes, duplicated];
    writeCustomThemesToStorage(nextCustom);
    applyThemeToDocument(duplicated);
    writeActiveThemeSnapshot(duplicated);
    set({ theme: duplicated, customThemes: nextCustom, themeErrors: [] });
    return duplicated;
  },

  deleteCustomTheme: (themeId: string) => {
    if (isPresetThemeId(themeId)) {
      return false;
    }
    const nextCustom = get().customThemes.filter((t) => t.id !== themeId);
    if (nextCustom.length === get().customThemes.length) {
      return false;
    }
    writeCustomThemesToStorage(nextCustom);

    const activeWasDeleted = get().theme.id === themeId;
    if (activeWasDeleted) {
      applyThemeToDocument(DEFAULT_PRESET_THEME);
      writeActiveThemeSnapshot(DEFAULT_PRESET_THEME);
      set({ theme: DEFAULT_PRESET_THEME, customThemes: nextCustom, themeErrors: [] });
    } else {
      set({ customThemes: nextCustom, themeErrors: [] });
    }
    return true;
  },

  importThemeFromJson: (rawJson: string) => {
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawJson);
    } catch {
      const errors = ['Invalid JSON syntax.'];
      set({ themeErrors: errors });
      return { ok: false, errors };
    }

    const res = parseThemeWithZod(parsedJson);
    if (!res.ok) {
      set({ themeErrors: res.errors });
      return { ok: false, errors: res.errors };
    }

    let imported = res.theme;
    if (isPresetThemeId(imported.id)) {
      imported = {
        ...imported,
        id: `${imported.id}-imported-${Date.now().toString(36)}`,
      };
    }

    const existingIdx = get().customThemes.findIndex((t) => t.id === imported.id);
    const nextCustom = [...get().customThemes];
    if (existingIdx >= 0) {
      nextCustom[existingIdx] = imported;
    } else {
      nextCustom.push(imported);
    }

    writeCustomThemesToStorage(nextCustom);
    applyThemeToDocument(imported);
    writeActiveThemeSnapshot(imported);
    set({ theme: imported, customThemes: nextCustom, themeErrors: [] });
    return { ok: true, errors: [] };
  },

  applyRemoteTheme: (candidate: unknown) => {
    const res = parseThemeWithZod(candidate);
    if (!res.ok) return;
    applyThemeToDocument(res.theme);
    writeActiveThemeSnapshot(res.theme);
    set({ theme: res.theme, themeErrors: [] });
  },

  resetToDefaultPreset: () => {
    applyThemeToDocument(DEFAULT_PRESET_THEME);
    writeActiveThemeSnapshot(DEFAULT_PRESET_THEME);
    set({ theme: DEFAULT_PRESET_THEME, themeErrors: [] });
  },
}));

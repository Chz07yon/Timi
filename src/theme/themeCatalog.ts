import corporateCleanJson from '../../public/themes/corporate-clean.json';
import sustainIqBlockyJson from '../../public/themes/sustain-iq-blocky.json';
import { ThemeSchema, type ThemeConfig } from './themeSchema';

export const PRESET_THEMES: ThemeConfig[] = [
  ThemeSchema.parse(sustainIqBlockyJson),
  ThemeSchema.parse(corporateCleanJson),
];

export const DEFAULT_PRESET_THEME: ThemeConfig = PRESET_THEMES[0];
export const FALLBACK_PRESET_THEME: ThemeConfig = PRESET_THEMES[1];

export function isPresetThemeId(themeId: string): boolean {
  return PRESET_THEMES.some((preset) => preset.id === themeId);
}

export function findPresetTheme(themeId: string): ThemeConfig | undefined {
  return PRESET_THEMES.find((preset) => preset.id === themeId);
}

import { PRESET_THEMES } from './themeCatalog';
import { ThemeSchema, type ThemeConfig } from './themeSchema';

export const DEFAULT_THEME: ThemeConfig = PRESET_THEMES[0];

const BUNDLED_FONT_FAMILIES = new Set([
  'silkscreen',
  'press start 2p',
  'vt323',
  'jetbrains mono',
  'space grotesk',
]);

export type ThemeValidationResult =
  | { ok: true; theme: ThemeConfig; errors: [] }
  | { ok: false; theme: null; errors: string[] };

export function parseThemeWithZod(candidate: unknown): ThemeValidationResult {
  const parsed = ThemeSchema.safeParse(candidate);
  if (parsed.success) {
    return { ok: true, theme: parsed.data, errors: [] };
  }

  const errors = parsed.error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join('.') : 'root';
    return `${path}: ${issue.message}`;
  });
  return { ok: false, theme: null, errors };
}

export function isValidThemeConfig(candidate: unknown): candidate is ThemeConfig {
  return ThemeSchema.safeParse(candidate).success;
}

export function buildFontFamilyStack(fontName: string, kind: 'display' | 'body'): string {
  const clean = fontName.replace(/["']/g, '').trim();
  const fallback =
    kind === 'display'
      ? "'Press Start 2P', 'Silkscreen', monospace"
      : "'VT323', 'Space Grotesk', sans-serif";
  if (!clean) return fallback;
  return `'${clean}', ${fallback}`;
}

export function buildGoogleFontsUrl(displayFont: string, bodyFont: string): string | null {
  const families = [displayFont, bodyFont]
    .map((f) => f.replace(/["']/g, '').trim())
    .filter((f) => f.length > 0 && !BUNDLED_FONT_FAMILIES.has(f.toLowerCase()));

  const unique = Array.from(new Set(families));
  if (unique.length === 0) return null;

  const query = unique
    .map((name) => `family=${encodeURIComponent(name)}:wght@400;600;700`)
    .join('&');
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

export function syncGoogleFontsLink(displayFont: string, bodyFont: string): void {
  if (typeof document === 'undefined') return;
  const linkId = 'sustain-iq-google-fonts';
  const existing = document.getElementById(linkId) as HTMLLinkElement | null;
  const url = buildGoogleFontsUrl(displayFont, bodyFont);

  if (!url) {
    if (existing) existing.remove();
    return;
  }

  if (existing) {
    if (existing.href !== url) {
      existing.href = url;
    }
    return;
  }

  const link = document.createElement('link');
  link.id = linkId;
  link.rel = 'stylesheet';
  link.href = url;
  document.head.appendChild(link);
}

function toKebabCase(input: string): string {
  return input.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function resolveTextShadowValue(effect: string | boolean, shadowColor: string): string {
  if (effect === false) return 'none';
  if (effect === true) return `3px 3px 0 ${shadowColor}`;
  const trimmed = effect.trim();
  if (!trimmed || trimmed.toLowerCase() === 'none') return 'none';
  return `${trimmed} ${shadowColor}`;
}

/**
 * Converts every visual decision from ThemeConfig into root CSS custom properties.
 */
export function buildThemeCssVariables(theme: ThemeConfig): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [key, value] of Object.entries(theme.colors)) {
    vars[`--theme-${toKebabCase(key)}`] = value;
  }

  vars['--theme-font-display'] = buildFontFamilyStack(theme.fonts.display, 'display');
  vars['--theme-font-body'] = buildFontFamilyStack(theme.fonts.body, 'body');
  vars['--theme-font-mono'] = "'JetBrains Mono', monospace";

  vars['--theme-radius'] = theme.effects.pixelated ? '0px' : '12px';
  vars['--theme-border-width'] = theme.effects.pixelated ? '4px' : '2px';
  vars['--theme-bevel-depth'] = theme.effects.pixelated ? '6px' : '0px';

  const hardShadow = resolveTextShadowValue(theme.effects.textShadow, theme.colors.textShadow);
  vars['--theme-text-shadow-effect'] = hardShadow;
  vars['--theme-digit-shadow-effect'] = hardShadow;
  vars['--theme-pixel-rendering'] = theme.effects.pixelated ? 'pixelated' : 'auto';

  return vars;
}

export function applyThemeToDocument(theme: ThemeConfig): void {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  const vars = buildThemeCssVariables(theme);
  for (const [prop, val] of Object.entries(vars)) {
    root.style.setProperty(prop, val);
  }

  root.dataset.themeId = theme.id;
  root.dataset.clockStyle = theme.clockStyle;
  root.dataset.progressStyle = theme.progressStyle;
  root.dataset.pixelated = String(theme.effects.pixelated);
  document.title = `${theme.labels.eventTitle} • ${theme.name}`;

  syncGoogleFontsLink(theme.fonts.display, theme.fonts.body);
}

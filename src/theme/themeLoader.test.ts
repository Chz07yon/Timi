import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PRESET_THEME,
  FALLBACK_PRESET_THEME,
  PRESET_THEMES,
} from './themeCatalog';
import {
  buildGoogleFontsUrl,
  buildThemeCssVariables,
  isValidThemeConfig,
  parseThemeWithZod,
} from './themeLoader';

describe('themeLoader & Zod schema', () => {
  it('ships Sustain-IQ Blocky and Corporate Clean presets passing Zod validation', () => {
    expect(PRESET_THEMES).toHaveLength(2);
    expect(DEFAULT_PRESET_THEME.name).toBe('Sustain-IQ Blocky');
    expect(DEFAULT_PRESET_THEME.clockStyle).toBe('hotbar');
    expect(DEFAULT_PRESET_THEME.progressStyle).toBe('xp-bar');
    expect(DEFAULT_PRESET_THEME.background.type).toBe('parallax-pixel');
    expect(DEFAULT_PRESET_THEME.effects.urgencyAnimation).toBe('tnt-shake');
    expect(DEFAULT_PRESET_THEME.effects.textShadow).toBe('3px 3px 0');

    expect(FALLBACK_PRESET_THEME.name).toBe('Corporate Clean');
    expect(isValidThemeConfig(DEFAULT_PRESET_THEME)).toBe(true);
    expect(isValidThemeConfig(FALLBACK_PRESET_THEME)).toBe(true);

    expect(DEFAULT_PRESET_THEME.brand.eventLogo).toBe('/assets/sustain-iq-logo.png');
    expect(DEFAULT_PRESET_THEME.brand.organizers).toHaveLength(4);
    expect(DEFAULT_PRESET_THEME.brand.organizers.map((o) => o.name)).toEqual([
      'VVCE',
      'Dept. of CV',
      'Inunity',
      'IVC',
    ]);
    expect(DEFAULT_PRESET_THEME.brand.organizers.map((o) => o.logo)).toEqual([
      '/assets/vvce-logo.png',
      '/assets/civil-dept-logo.png',
      '/assets/inunity-logo.png',
      '/assets/ivc-logo.png',
    ]);
  });

  it('rejects invalid theme payloads with Zod error paths', () => {
    const broken = {
      ...DEFAULT_PRESET_THEME,
      colors: {
        ...DEFAULT_PRESET_THEME.colors,
        primary: 'not-a-hex',
      },
    };
    const res = parseThemeWithZod(broken);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes('colors.primary'))).toBe(true);
    }
  });

  it('converts all theme tokens to root CSS variables including hard 3px no-blur text shadow', () => {
    const vars = buildThemeCssVariables(DEFAULT_PRESET_THEME);
    expect(vars['--theme-bg']).toBe('#101D02');
    expect(vars['--theme-primary']).toBe('#ADF604');
    expect(vars['--theme-panel-dark']).toBe('#272D37');
    expect(vars['--theme-font-display']).toContain('Press Start 2P');
    expect(vars['--theme-font-body']).toContain('VT323');
    expect(vars['--theme-radius']).toBe('0px');
    expect(vars['--theme-text-shadow-effect']).toBe('3px 3px 0 #081D02');
    expect(vars['--theme-digit-shadow-effect']).toBe('3px 3px 0 #081D02');

    const corpVars = buildThemeCssVariables(FALLBACK_PRESET_THEME);
    expect(corpVars['--theme-radius']).toBe('12px');
    expect(corpVars['--theme-text-shadow-effect']).toBe('none');
  });

  it('builds Google Fonts URLs only for non-bundled fonts', () => {
    expect(buildGoogleFontsUrl('Press Start 2P', 'VT323')).toBeNull();
    const url = buildGoogleFontsUrl('Orbitron', 'Inter');
    expect(url).toContain('family=Orbitron');
    expect(url).toContain('family=Inter');
  });
});

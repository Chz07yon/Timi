import { useState, type ChangeEvent } from 'react';
import { isPresetThemeId } from '../theme/themeCatalog';
import {
  BackgroundTypeSchema,
  BackgroundVariantSchema,
  ClockStyleSchema,
  ColonAnimationSchema,
  OrganizerShapeSchema,
  ProgressStyleSchema,
  SceneryItemSchema,
  UrgencyAnimationSchema,
  type ThemeColors,
  type ThemeConfig,
} from '../theme/themeSchema';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import { getSyncCoordinator } from '../sync/syncManager';
import { evaluateContrast } from '../utils/contrast';
import {
  applyExtractedPaletteToColors,
  extractPaletteFromImageFile,
} from '../utils/paletteExtractor';
import { playThemeSound } from '../utils/soundPlayer';

const GOOGLE_FONT_SUGGESTIONS = [
  'Silkscreen',
  'Press Start 2P',
  'Space Grotesk',
  'JetBrains Mono',
  'Orbitron',
  'Chakra Petch',
  'Pixelify Sans',
  'VT323',
  'Inter',
  'Poppins',
  'Roboto Mono',
];

const COLOR_FIELDS: Array<{ key: keyof ThemeColors; label: string }> = [
  { key: 'bg', label: 'bg' },
  { key: 'panel', label: 'panel' },
  { key: 'panelDark', label: 'panelDark' },
  { key: 'primary', label: 'primary' },
  { key: 'primaryDark', label: 'primaryDark' },
  { key: 'accent', label: 'accent' },
  { key: 'sky', label: 'sky' },
  { key: 'dirt', label: 'dirt' },
  { key: 'stone', label: 'stone' },
  { key: 'warning', label: 'warning' },
  { key: 'urgent', label: 'urgent' },
  { key: 'text', label: 'text' },
  { key: 'textShadow', label: 'textShadow' },
];

export function ThemeStudio() {
  const theme = useThemeStore((s) => s.theme);
  const customThemes = useThemeStore((s) => s.customThemes);
  const themeErrors = useThemeStore((s) => s.themeErrors);
  const getAllThemes = useThemeStore((s) => s.getAllThemes);
  const selectTheme = useThemeStore((s) => s.selectTheme);
  const updateActiveTheme = useThemeStore((s) => s.updateActiveTheme);
  const saveCustomTheme = useThemeStore((s) => s.saveCustomTheme);
  const duplicateTheme = useThemeStore((s) => s.duplicateTheme);
  const deleteCustomTheme = useThemeStore((s) => s.deleteCustomTheme);
  const importThemeFromJson = useThemeStore((s) => s.importThemeFromJson);
  const resetToDefaultPreset = useThemeStore((s) => s.resetToDefaultPreset);

  const setThemeId = useSettingsStore((s) => s.setThemeId);

  const [extractedSwatches, setExtractedSwatches] = useState<string[]>([]);
  const [studioStatus, setStudioStatus] = useState<string>('');
  const sync = getSyncCoordinator();

  const allThemes = getAllThemes();
  const isPreset = isPresetThemeId(theme.id);

  const bgContrast = evaluateContrast(theme.colors.text, theme.colors.bg);
  const panelContrast = evaluateContrast(theme.colors.text, theme.colors.panel);
  const hasLowContrast = !bgContrast.passesAA || !panelContrast.passesAA;

  const commitTheme = (next: ThemeConfig) => {
    if (updateActiveTheme(next)) {
      setThemeId(next.id);
      sync.publishTheme();
      sync.publishSettings();
    }
  };

  const handleColorChange = (key: keyof ThemeColors, value: string) => {
    commitTheme({
      ...theme,
      colors: {
        ...theme.colors,
        [key]: value,
      },
    });
  };

  const handleSelectTheme = (id: string) => {
    if (selectTheme(id)) {
      setThemeId(id);
      sync.publishTheme();
      sync.publishSettings();
      setStudioStatus('');
    }
  };

  const handleSaveTheme = () => {
    if (saveCustomTheme(theme)) {
      const saved = useThemeStore.getState().theme;
      setThemeId(saved.id);
      sync.publishTheme();
      sync.publishSettings();
      setStudioStatus(`Saved "${saved.name}"`);
    }
  };

  const handleDuplicate = () => {
    const copy = duplicateTheme(theme);
    setThemeId(copy.id);
    sync.publishTheme();
    sync.publishSettings();
    setStudioStatus(`Duplicated as "${copy.name}"`);
  };

  const handleDelete = () => {
    if (deleteCustomTheme(theme.id)) {
      const next = useThemeStore.getState().theme;
      setThemeId(next.id);
      sync.publishTheme();
      sync.publishSettings();
      setStudioStatus('Deleted custom theme');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${theme.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importThemeFromJson(text);
    if (res.ok) {
      const imported = useThemeStore.getState().theme;
      setThemeId(imported.id);
      sync.publishTheme();
      sync.publishSettings();
      setStudioStatus(`Imported "${imported.name}"`);
    }
    event.target.value = '';
  };

  const handleLogoUploadAndExtract = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, palette } = await extractPaletteFromImageFile(file);
      setExtractedSwatches(palette.swatches);
      commitTheme({
        ...theme,
        colors: applyExtractedPaletteToColors(theme.colors, palette),
        brand: {
          ...theme.brand,
          eventLogo: dataUrl,
        },
      });
      setStudioStatus('Extracted palette from uploaded logo');
    } catch {
      setStudioStatus('Could not decode uploaded logo image');
    }
    event.target.value = '';
  };

  const handleOrganizerLogoUpload = async (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const nextOrgs = [...theme.brand.organizers];
      nextOrgs[index] = { ...nextOrgs[index], logo: String(reader.result) };
      commitTheme({
        ...theme,
        brand: { ...theme.brand, organizers: nextOrgs },
      });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div className="settings-card studio-card">
      <div className="studio-header">
        <h2 className="settings-section-title">{theme.labels.studioTitle}</h2>
        {studioStatus && <span className="studio-status-pill">{studioStatus}</span>}
      </div>

      {/* Theme Selector & CRUD Actions */}
      <div className="settings-field">
        <label className="settings-field-label" htmlFor="studio-theme-select">
          {theme.labels.studioThemeSelectLabel} ({customThemes.length} custom)
        </label>
        <select
          id="studio-theme-select"
          className="settings-input"
          value={theme.id}
          onChange={(e) => handleSelectTheme(e.target.value)}
        >
          {allThemes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} ({isPresetThemeId(item.id) ? 'Preset' : 'Custom'})
            </option>
          ))}
        </select>

        <div className="settings-btn-row settings-btn-row--wrap">
          <button type="button" className="settings-action-btn settings-action-btn--primary" onClick={handleSaveTheme}>
            {theme.labels.studioSaveLabel}
          </button>
          <button type="button" className="settings-action-btn" onClick={handleDuplicate}>
            {theme.labels.studioDuplicateLabel}
          </button>
          <button
            type="button"
            className="settings-action-btn"
            disabled={isPreset}
            onClick={handleDelete}
          >
            {theme.labels.studioDeleteLabel}
          </button>
          <button
            type="button"
            className="settings-action-btn"
            onClick={() => {
              resetToDefaultPreset();
              setThemeId(useThemeStore.getState().theme.id);
              sync.publishTheme();
              sync.publishSettings();
            }}
          >
            {theme.labels.studioResetPresetLabel}
          </button>
          <button type="button" className="settings-action-btn" onClick={handleExportJson}>
            {theme.labels.studioExportLabel}
          </button>
          <label className="settings-action-btn settings-file-label">
            {theme.labels.studioImportLabel}
            <input type="file" accept=".json,application/json" onChange={handleImportJson} hidden />
          </label>
        </div>

        {themeErrors.length > 0 && (
          <div className="settings-error" role="alert">
            {themeErrors.map((err, i) => (
              <div key={i}>{err}</div>
            ))}
          </div>
        )}
      </div>

      {/* WCAG Contrast Checker */}
      <div
        className={`contrast-banner ${hasLowContrast ? 'contrast-banner--warn' : 'contrast-banner--ok'}`}
        data-testid="wcag-contrast-banner"
      >
        <div className="contrast-banner-title">
          {theme.labels.studioContrastLabel}:{' '}
          {hasLowContrast ? theme.labels.studioContrastLowWarning : theme.labels.studioContrastPass}
        </div>
        <div className="contrast-metrics">
          <span>
            text / bg: <strong>{bgContrast.formattedRatio}</strong>
          </span>
          <span>
            text / panel: <strong>{panelContrast.formattedRatio}</strong>
          </span>
        </div>
      </div>

      {/* Identity */}
      <div className="studio-two-col">
        <label className="settings-field">
          <span className="settings-field-label">THEME ID</span>
          <input
            className="settings-input"
            type="text"
            value={theme.id}
            disabled={isPreset}
            onChange={(e) => commitTheme({ ...theme, id: e.target.value })}
          />
        </label>
        <label className="settings-field">
          <span className="settings-field-label">THEME NAME</span>
          <input
            className="settings-input"
            type="text"
            value={theme.name}
            onChange={(e) => commitTheme({ ...theme, name: e.target.value })}
          />
        </label>
      </div>

      {/* Colors */}
      <div className="settings-field">
        <span className="settings-field-label">COLORS</span>
        <div className="studio-colors-grid">
          {COLOR_FIELDS.map(({ key, label }) => (
            <label key={key} className="color-token-cell">
              <span className="color-token-name">{label}</span>
              <div className="color-token-inputs">
                <input
                  type="color"
                  value={theme.colors[key].slice(0, 7)}
                  onChange={(e) => handleColorChange(key, e.target.value.toUpperCase())}
                />
                <input
                  type="text"
                  className="settings-input color-hex-input"
                  value={theme.colors[key]}
                  onChange={(e) => handleColorChange(key, e.target.value)}
                />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Fonts & Styles */}
      <div className="studio-two-col">
        <label className="settings-field">
          <span className="settings-field-label">DISPLAY FONT (GOOGLE FONTS)</span>
          <input
            className="settings-input"
            list="google-fonts-list"
            value={theme.fonts.display}
            onChange={(e) =>
              commitTheme({ ...theme, fonts: { ...theme.fonts, display: e.target.value } })
            }
          />
        </label>
        <label className="settings-field">
          <span className="settings-field-label">BODY FONT (GOOGLE FONTS)</span>
          <input
            className="settings-input"
            list="google-fonts-list"
            value={theme.fonts.body}
            onChange={(e) =>
              commitTheme({ ...theme, fonts: { ...theme.fonts, body: e.target.value } })
            }
          />
        </label>
      </div>
      <datalist id="google-fonts-list">
        {GOOGLE_FONT_SUGGESTIONS.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>

      <div className="studio-two-col">
        <label className="settings-field">
          <span className="settings-field-label">CLOCK STYLE</span>
          <select
            className="settings-input"
            value={theme.clockStyle}
            onChange={(e) =>
              commitTheme({ ...theme, clockStyle: ClockStyleSchema.parse(e.target.value) })
            }
          >
            {ClockStyleSchema.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="settings-field">
          <span className="settings-field-label">PROGRESS STYLE</span>
          <select
            className="settings-input"
            value={theme.progressStyle}
            onChange={(e) =>
              commitTheme({ ...theme, progressStyle: ProgressStyleSchema.parse(e.target.value) })
            }
          >
            {ProgressStyleSchema.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Background */}
      <div className="settings-field">
        <span className="settings-field-label">BACKGROUND & SCENERY</span>
        <div className="studio-two-col">
          <label className="settings-field">
            <span className="settings-field-label">TYPE</span>
            <select
              className="settings-input"
              value={theme.background.type}
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  background: {
                    ...theme.background,
                    type: BackgroundTypeSchema.parse(e.target.value),
                  },
                })
              }
            >
              {BackgroundTypeSchema.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <div className="settings-field">
            <span className="settings-field-label">TIME VARIANTS</span>
            <div className="studio-chip-row">
              {BackgroundVariantSchema.options.map((variant) => {
                const active = theme.background.variants.includes(variant);
                return (
                  <label key={variant} className="studio-chip-check">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...theme.background.variants, variant]
                          : theme.background.variants.filter((v) => v !== variant);
                        if (next.length === 0) return;
                        commitTheme({
                          ...theme,
                          background: { ...theme.background, variants: next },
                        });
                      }}
                    />
                    <span>{variant}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="studio-chip-row">
          {SceneryItemSchema.options.map((item) => {
            const active = theme.background.scenery.includes(item);
            return (
              <label key={item} className="studio-chip-check">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...theme.background.scenery, item]
                      : theme.background.scenery.filter((s) => s !== item);
                    commitTheme({
                      ...theme,
                      background: { ...theme.background, scenery: next },
                    });
                  }}
                />
                <span>{item}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Effects */}
      <div className="settings-field">
        <span className="settings-field-label">EFFECTS</span>
        <div className="studio-two-col">
          <label className="settings-toggle-row">
            <span>pixelated</span>
            <input
              type="checkbox"
              checked={theme.effects.pixelated}
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  effects: { ...theme.effects, pixelated: e.target.checked },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span className="settings-field-label">textShadow</span>
            <input
              className="settings-input"
              type="text"
              value={
                typeof theme.effects.textShadow === 'string'
                  ? theme.effects.textShadow
                  : theme.effects.textShadow
                    ? '3px 3px 0'
                    : 'none'
              }
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  effects: { ...theme.effects, textShadow: e.target.value || 'none' },
                })
              }
            />
          </label>
        </div>
        <div className="studio-two-col">
          <label className="settings-field">
            <span className="settings-field-label">urgencyAnimation</span>
            <select
              className="settings-input"
              value={theme.effects.urgencyAnimation}
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  effects: {
                    ...theme.effects,
                    urgencyAnimation: UrgencyAnimationSchema.parse(e.target.value),
                  },
                })
              }
            >
              {UrgencyAnimationSchema.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="settings-field">
            <span className="settings-field-label">colonAnimation</span>
            <select
              className="settings-input"
              value={theme.effects.colonAnimation}
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  effects: {
                    ...theme.effects,
                    colonAnimation: ColonAnimationSchema.parse(e.target.value),
                  },
                })
              }
            >
              {ColonAnimationSchema.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Brand & Logo Palette Extraction */}
      <div className="settings-field">
        <span className="settings-field-label">BRAND & LOGO PALETTE EXTRACTION</span>
        <div className="settings-btn-row settings-btn-row--wrap">
          <label className="settings-action-btn settings-action-btn--accent settings-file-label">
            {theme.labels.studioLogoExtractLabel}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoUploadAndExtract}
              hidden
            />
          </label>
        </div>
        {extractedSwatches.length > 0 && (
          <div className="swatch-row">
            {extractedSwatches.map((hex) => (
              <span
                key={hex}
                className="swatch-chip"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
        )}

        <div className="studio-two-col">
          <label className="settings-field">
            <span className="settings-field-label">EVENT LOGO URL</span>
            <input
              className="settings-input"
              type="text"
              value={theme.brand.eventLogo}
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  brand: { ...theme.brand, eventLogo: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span className="settings-field-label">TAGLINE</span>
            <input
              className="settings-input"
              type="text"
              value={theme.brand.tagline}
              onChange={(e) =>
                commitTheme({
                  ...theme,
                  brand: { ...theme.brand, tagline: e.target.value },
                })
              }
            />
          </label>
        </div>

        {theme.brand.organizers.map((org, idx) => (
          <div key={idx} className="organizer-editor-row">
            <input
              className="settings-input"
              type="text"
              value={org.name}
              onChange={(e) => {
                const nextOrgs = [...theme.brand.organizers];
                nextOrgs[idx] = { ...org, name: e.target.value };
                commitTheme({ ...theme, brand: { ...theme.brand, organizers: nextOrgs } });
              }}
            />
            <input
              className="settings-input"
              type="text"
              value={org.logo}
              onChange={(e) => {
                const nextOrgs = [...theme.brand.organizers];
                nextOrgs[idx] = { ...org, logo: e.target.value };
                commitTheme({ ...theme, brand: { ...theme.brand, organizers: nextOrgs } });
              }}
            />
            <select
              className="settings-input"
              value={org.shape}
              onChange={(e) => {
                const nextOrgs = [...theme.brand.organizers];
                nextOrgs[idx] = { ...org, shape: OrganizerShapeSchema.parse(e.target.value) };
                commitTheme({ ...theme, brand: { ...theme.brand, organizers: nextOrgs } });
              }}
            >
              {OrganizerShapeSchema.options.map((shape) => (
                <option key={shape} value={shape}>
                  {shape}
                </option>
              ))}
            </select>
            <label className="settings-action-btn settings-file-label">
              UPLOAD
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleOrganizerLogoUpload(idx, e)}
                hidden
              />
            </label>
          </div>
        ))}
      </div>

      {/* Sounds */}
      <div className="settings-field">
        <span className="settings-field-label">SOUNDS</span>
        <div className="studio-sounds-grid">
          {(['hourChime', 'announcement', 'final10', 'end'] as const).map((soundKey) => {
            const preset = theme.sounds[soundKey];
            const soundName =
              typeof preset === 'string' ? preset : preset.enabled ? 'synth-enabled' : 'none';
            return (
              <div key={soundKey} className="sound-row">
                <div className="sound-meta">
                  <span className="color-token-name">{soundKey}</span>
                  <input
                    className="settings-input color-hex-input"
                    type="text"
                    value={soundName}
                    onChange={(e) =>
                      commitTheme({
                        ...theme,
                        sounds: {
                          ...theme.sounds,
                          [soundKey]: e.target.value || 'none',
                        },
                      })
                    }
                  />
                </div>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => playThemeSound(preset, 0.35, true)}
                >
                  {theme.labels.studioTestSoundLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { describe, expect, it } from 'vitest';
import { DEFAULT_PRESET_THEME } from '../theme/themeCatalog';
import {
  applyExtractedPaletteToColors,
  extractPaletteFromPixels,
} from './paletteExtractor';

describe('paletteExtractor', () => {
  it('extracts dominant vibrant colors from RGBA pixels and updates theme colors', () => {
    // 4 lime pixels, 2 gold pixels, 1 transparent pixel
    const pixels = new Uint8ClampedArray([
      140, 230, 26, 255,
      140, 230, 26, 255,
      140, 230, 26, 255,
      140, 230, 26, 255,
      247, 201, 72, 255,
      247, 201, 72, 255,
      255, 0, 0, 0,
    ]);

    const palette = extractPaletteFromPixels(pixels);
    expect(palette.swatches.length).toBeGreaterThanOrEqual(2);
    expect(palette.primary).toBe('#8CE61A');
    expect(palette.accent).toBe('#F7C948');

    const updated = applyExtractedPaletteToColors(DEFAULT_PRESET_THEME.colors, palette);
    expect(updated.primary).toBe('#8CE61A');
    expect(updated.accent).toBe('#F7C948');
  });
});

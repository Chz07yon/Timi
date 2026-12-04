import type { ThemeColors } from '../types/theme';
import { getContrastRatio } from './contrast';

export interface ExtractedPalette {
  primary: string;
  primaryDark: string;
  accent: string;
  bg: string;
  panel: string;
  panelDark: string;
  text: string;
  sky: string;
  swatches: string[];
}

function toHex(r: number, g: number, b: number): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((c) => c.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  return { h: (h / 6) * 360, s, l };
}

function darkenHex(r: number, g: number, b: number, factor: number): string {
  return toHex(r * factor, g * factor, b * factor);
}

interface ColorBucket {
  rSum: number;
  gSum: number;
  bSum: number;
  count: number;
}

/**
 * Extracts dominant palette swatches and theme-ready colors from an RGBA pixel buffer.
 */
export function extractPaletteFromPixels(rgbaData: Uint8ClampedArray): ExtractedPalette {
  const buckets = new Map<string, ColorBucket>();

  for (let i = 0; i < rgbaData.length; i += 4) {
    const r = rgbaData[i];
    const g = rgbaData[i + 1];
    const b = rgbaData[i + 2];
    const a = rgbaData[i + 3];

    if (a < 128) continue;

    // Quantize to 32-step buckets (8 levels per channel)
    const rq = r >> 5;
    const gq = g >> 5;
    const bq = b >> 5;
    const key = `${rq}-${gq}-${bq}`;

    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  const candidates = Array.from(buckets.values())
    .map((bucket) => {
      const r = bucket.rSum / bucket.count;
      const g = bucket.gSum / bucket.count;
      const b = bucket.bSum / bucket.count;
      const hsl = rgbToHsl(r, g, b);
      const vibrancyScore = bucket.count * (0.25 + hsl.s * 2.4) * (1 - Math.abs(hsl.l - 0.52));
      return { r, g, b, hsl, count: bucket.count, hex: toHex(r, g, b), vibrancyScore };
    })
    .sort((a, b) => b.vibrancyScore - a.vibrancyScore);

  const distinct: typeof candidates = [];
  for (const item of candidates) {
    const tooClose = distinct.some((chosen) => {
      const dr = chosen.r - item.r;
      const dg = chosen.g - item.g;
      const db = chosen.b - item.b;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 55;
    });
    if (!tooClose) {
      distinct.push(item);
    }
    if (distinct.length >= 6) break;
  }

  const primaryCandidate = distinct[0] ?? { r: 140, g: 230, b: 26, hex: '#8CE61A' };
  const accentCandidate = distinct[1] ?? { r: 247, g: 201, b: 72, hex: '#F7C948' };
  const skyCandidate = distinct[2] ?? { r: 41, g: 168, b: 223, hex: '#29A8DF' };

  // Build high-contrast dark background & panel derived from primary hue
  const bg = darkenHex(primaryCandidate.r * 0.4 + 12, primaryCandidate.g * 0.4 + 16, primaryCandidate.b * 0.4 + 22, 0.22);
  const panel = darkenHex(primaryCandidate.r * 0.35 + 24, primaryCandidate.g * 0.35 + 28, primaryCandidate.b * 0.35 + 34, 0.32);
  const panelDark = darkenHex(primaryCandidate.r * 0.25 + 10, primaryCandidate.g * 0.25 + 12, primaryCandidate.b * 0.25 + 16, 0.24);
  const text = getContrastRatio('#F8FAFC', bg) >= 4.5 ? '#F8FAFC' : '#091015';

  return {
    primary: primaryCandidate.hex,
    primaryDark: darkenHex(primaryCandidate.r, primaryCandidate.g, primaryCandidate.b, 0.62),
    accent: accentCandidate.hex,
    bg,
    panel,
    panelDark,
    text,
    sky: skyCandidate.hex,
    swatches: distinct.map((d) => d.hex),
  };
}

export function applyExtractedPaletteToColors(
  current: ThemeColors,
  palette: ExtractedPalette,
): ThemeColors {
  return {
    ...current,
    primary: palette.primary,
    primaryDark: palette.primaryDark,
    accent: palette.accent,
    bg: palette.bg,
    panel: palette.panel,
    panelDark: palette.panelDark,
    text: palette.text,
    sky: palette.sky,
  };
}

export async function extractPaletteFromImageFile(file: File): Promise<{
  dataUrl: string;
  palette: ExtractedPalette;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to decode logo image.'));
    el.src = dataUrl;
  });

  const maxDim = 96;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  return {
    dataUrl,
    palette: extractPaletteFromPixels(imageData.data),
  };
}

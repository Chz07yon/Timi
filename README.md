# Sustain-IQ Clock

A big-screen, 24-hour hackathon clock and event display built for **Sustain-IQ** (*"Mine ideas, craft the future."*). Designed to be readable from 20+ meters on venue projectors (`1366×768` to `4K`), completely themeable via Zod-validated JSON files, and offline-capable once loaded.

---

## Features

- **Accurate 24-Hour Clock (`new Date()`)**:
  - Zero-padded `HH:MM:SS` aligned to exact second boundaries with automatic re-sync on `visibilitychange`, `focus`, and `pageshow`.
  - Defaults to `Asia/Kolkata` with any valid IANA timezone override in `/settings`.
- **Two Dedicated Routes**:
  - `/display` (and `/`): Fullscreen projector view with Screen Wake Lock, 3-second idle cursor hiding, zero scrollbars, and `clamp()`/`vw` scaling from `1366×768` to `3840×2160`.
  - `/settings`: Operator console with live 16:9 mini-preview, display toggles, event countdown controls, announcement queue, QR code block, Panic button, and Theme Studio.
- **Cross-Tab Live Sync (`SyncAdapter`)**:
  - Uses `BroadcastChannel` behind a clean `SyncAdapter` interface (`src/sync/SyncAdapter.ts`) so WebSocket or Supabase Realtime can be plugged in later. `/display` continues ticking from `new Date()` even if sync drops.
- **Optional Single-Event 24h Countdown (No Phases)**:
  - Absolute `eventStart` / `eventEnd` timestamps persisted in `localStorage` with `+10 min` / `-10 min` buttons.
  - Multi-tier escalation: `< 1h` (gold accent + slow pulse), `< 10m` (warning + faster pulse), `< 1m` (urgent red + `tnt-shake`), final 10s (oversized per-second fuse countdown), and zero (`"Hackathon Complete! <Event Name>"` takeover).
- **Announcements & Queue**:
  - FIFO ticker queue rendered as an `"Advancement Unlocked!"` toast with configurable duration.
  - Full-screen game title-screen takeover mode.
- **Offline QR Code Block & Audio**:
  - Generates link or Wi-Fi QR codes locally via SVG (`qrcode`), with zero external requests.
  - Procedural Web Audio API chimes/alerts (`levelup.ogg`, `click.ogg`, `hiss.ogg`, `boom.ogg`) with first-load `"Enable sound"` unlock and graceful fallback.

---

## Setup & Development

### Prerequisites
- Node.js `>= 20` and `npm`

### Commands
```bash
# Install dependencies
npm install

# Start local dev server (http://localhost:5173)
npm run dev

# Run unit tests (Vitest)
npm test

# Type-check and build for production
npm run build

# Preview production build locally
npm run preview
```

### Vercel Deployment
The repository includes `vercel.json` with SPA rewrites so `/display` and `/settings` resolve directly on Vercel:
- Framework Preset: **Vite**
- Build Command: `npm run build`
- Output Directory: `dist`

---

## Keyboard Shortcuts (`/settings`)

| Key | Action |
| --- | --- |
| `F` | Toggle fullscreen |
| `A` | Focus the announcement input |
| `M` | Mute / unmute sound effects |
| `S` | Toggle seconds on the clock |

*(Shortcuts are ignored while typing inside text inputs, textareas, or selects.)*

---

## Creating a New Theme

Every visual decision in the app is driven by a JSON theme validated with **Zod** (`src/theme/themeSchema.ts`) and mapped onto `:root` CSS variables (`src/theme/themeLoader.ts`).

You can create a theme in two ways:
1. **In the UI (`/settings` → Theme Studio)**: Duplicate an existing preset (`"Sustain-IQ Blocky"` or `"Corporate Clean"`), edit colors/fonts/styles/scenery/logos live, check the **WCAG Contrast** ratio (`>= 4.5:1` recommended), extract a palette from an uploaded logo, and click **Export JSON**.
2. **By authoring a `.json` file** and importing it in Theme Studio (or adding it to `public/themes/` and `src/theme/themeCatalog.ts`).

### Theme JSON Reference

```json
{
  "id": "my-hackathon-2027",
  "name": "My Hackathon Theme",
  "colors": {
    "bg": "#0B1220",
    "panel": "#141E30",
    "panelDark": "#09101C",
    "primary": "#38BDF8",
    "primaryDark": "#0284C7",
    "accent": "#F59E0B",
    "sky": "#1E3A5F",
    "dirt": "#334155",
    "stone": "#475569",
    "warning": "#FBBF24",
    "urgent": "#F87171",
    "text": "#F8FAFC",
    "textShadow": "#020617"
  },
  "fonts": {
    "display": "Space Grotesk",
    "body": "JetBrains Mono"
  },
  "clockStyle": "hotbar",
  "progressStyle": "xp-bar",
  "background": {
    "type": "parallax-pixel",
    "variants": ["day", "dusk", "night"],
    "scenery": [
      "floating-island",
      "grass-hills",
      "oak-trees",
      "blocky-clouds",
      "cave-ores",
      "torches",
      "square-sun-moon",
      "stars"
    ]
  },
  "effects": {
    "pixelated": true,
    "textShadow": "3px 3px 0",
    "urgencyAnimation": "tnt-shake",
    "colonAnimation": "blink"
  },
  "brand": {
    "eventLogo": "/assets/sustain-iq-logo.png",
    "tagline": "Mine ideas, craft the future.",
    "organizers": [
      { "name": "Innovators & Visionaries Club", "logo": "/assets/ivc-logo.png", "shape": "round" },
      { "name": "Department of Civil Engineering", "logo": "/assets/civil-dept-logo.png", "shape": "round" }
    ]
  },
  "sounds": {
    "hourChime": "levelup.ogg",
    "announcement": "click.ogg",
    "final10": "hiss.ogg",
    "end": "boom.ogg"
  }
}
```

### Supported Options
- `clockStyle`: `"digital"` | `"flip"` | `"minimal"` | `"hotbar"`
- `progressStyle`: `"bar"` | `"xp-bar"`
- `background.type`: `"parallax-pixel"` | `"voxel-world"` | `"gradient"` | `"grid"` | `"solid"`
- `background.variants`: any non-empty subset of `["day", "dusk", "night"]`
- `background.scenery`: `"floating-island"`, `"grass-hills"`, `"oak-trees"`, `"blocky-clouds"`, `"cave-ores"`, `"torches"`, `"square-sun-moon"`, `"stars"`, `"wind-turbines"`, `"solar-panels"`, `"crane"`, `"bridge"`, `"particles"`
- `effects.urgencyAnimation`: `"none"` | `"pulse"` | `"shake"` | `"bounce"` | `"tnt-shake"`
- `effects.colonAnimation`: `"blink"` | `"pulse"` | `"solid"`
- `brand.organizers[].shape`: `"round"` | `"circle"` | `"square"` | `"rounded"`
- `sounds.*`: Built-in synthesized identifiers (`"levelup.ogg"`, `"click.ogg"`, `"hiss.ogg"`, `"boom.ogg"`, `"none"`) or `{ "enabled": true, "notes": [...] }`.
- **Offline Fonts**: `Press Start 2P`, `Silkscreen`, `VT323`, `Space Grotesk`, and `JetBrains Mono` are bundled locally. Other Google Font names load dynamically when online.

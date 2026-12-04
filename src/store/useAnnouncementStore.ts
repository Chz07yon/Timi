import { create } from 'zustand';
import type {
  AnnouncementBundle,
  AnnouncementIcon,
  AnnouncementKind,
  AnnouncementMode,
  AnnouncementState,
} from '../sync/SyncAdapter';

export const ANNOUNCEMENT_STORAGE_KEY = 'sustain-iq-announcement-v3';

export const EMPTY_ANNOUNCEMENT_BUNDLE: AnnouncementBundle = {
  tickerQueue: [],
  takeover: null,
};

export interface SendAnnouncementOptions {
  kind?: AnnouncementKind;
  icon?: AnnouncementIcon;
  title?: string;
  autoCloseMs?: number | null;
}

const DEFAULT_ICON_BY_KIND: Record<AnnouncementKind, AnnouncementIcon> = {
  advancement: 'emerald',
  warning: 'alert',
  note: 'scroll',
  announcement: 'megaphone',
  update: 'gear',
};

interface AnnouncementStoreState extends AnnouncementBundle {
  sendAnnouncement: (
    text: string,
    mode: Exclude<AnnouncementMode, 'none'>,
    options?: SendAnnouncementOptions,
  ) => AnnouncementState | null;
  shiftTickerById: (expectedId: string) => boolean;
  clearTakeoverById: (expectedId: string) => boolean;
  clearAnnouncement: () => void;
  applyRemoteAnnouncements: (bundle: AnnouncementBundle) => void;
}

function normalizeItem(raw: Partial<AnnouncementState>): AnnouncementState | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.text !== 'string') {
    return null;
  }
  const kind: AnnouncementKind =
    raw.kind === 'advancement' ||
    raw.kind === 'warning' ||
    raw.kind === 'note' ||
    raw.kind === 'announcement' ||
    raw.kind === 'update'
      ? raw.kind
      : 'announcement';
  const icon: AnnouncementIcon =
    raw.icon === 'emerald' ||
    raw.icon === 'trophy' ||
    raw.icon === 'alert' ||
    raw.icon === 'megaphone' ||
    raw.icon === 'scroll' ||
    raw.icon === 'gear' ||
    raw.icon === 'bell' ||
    raw.icon === 'bolt'
      ? raw.icon
      : DEFAULT_ICON_BY_KIND[kind];
  const mode: AnnouncementMode =
    raw.mode === 'ticker' || raw.mode === 'takeover' || raw.mode === 'none'
      ? raw.mode
      : 'ticker';

  return {
    id: raw.id,
    text: raw.text,
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : undefined,
    kind,
    icon,
    mode,
    autoCloseMs:
      typeof raw.autoCloseMs === 'number' && Number.isFinite(raw.autoCloseMs) && raw.autoCloseMs > 0
        ? raw.autoCloseMs
        : null,
    sentAtMs: typeof raw.sentAtMs === 'number' ? raw.sentAtMs : 0,
  };
}

function loadStoredBundle(): AnnouncementBundle {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return EMPTY_ANNOUNCEMENT_BUNDLE;
  }
  try {
    const raw = localStorage.getItem(ANNOUNCEMENT_STORAGE_KEY);
    if (!raw) return EMPTY_ANNOUNCEMENT_BUNDLE;
    const parsed = JSON.parse(raw) as Partial<AnnouncementBundle>;
    const tickerQueue = Array.isArray(parsed.tickerQueue)
      ? parsed.tickerQueue
          .map((item) => normalizeItem(item))
          .filter((item): item is AnnouncementState => item !== null)
      : [];
    const takeover = parsed.takeover ? normalizeItem(parsed.takeover) : null;
    return { tickerQueue, takeover };
  } catch {
    return EMPTY_ANNOUNCEMENT_BUNDLE;
  }
}

function saveBundle(bundle: AnnouncementBundle): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage errors.
  }
}

const initialBundle = loadStoredBundle();

export const useAnnouncementStore = create<AnnouncementStoreState>((set, get) => ({
  tickerQueue: initialBundle.tickerQueue,
  takeover: initialBundle.takeover,

  sendAnnouncement: (
    text: string,
    mode: Exclude<AnnouncementMode, 'none'>,
    options?: SendAnnouncementOptions,
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return null;

    const kind: AnnouncementKind = options?.kind ?? (mode === 'ticker' ? 'advancement' : 'announcement');
    const icon: AnnouncementIcon = options?.icon ?? DEFAULT_ICON_BY_KIND[kind];
    const title = options?.title?.trim() || undefined;
    const autoCloseMs =
      options?.autoCloseMs !== undefined
        ? options.autoCloseMs
        : mode === 'takeover'
          ? 8000
          : null;

    const now = Date.now();
    const item: AnnouncementState = {
      id: `ann-${now}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      title,
      kind,
      icon,
      mode,
      autoCloseMs,
      sentAtMs: now,
    };

    const current = get();
    if (mode === 'ticker') {
      const nextBundle: AnnouncementBundle = {
        tickerQueue: [...current.tickerQueue, item],
        takeover: current.takeover,
      };
      saveBundle(nextBundle);
      set(nextBundle);
    } else {
      const nextBundle: AnnouncementBundle = {
        tickerQueue: current.tickerQueue,
        takeover: item,
      };
      saveBundle(nextBundle);
      set(nextBundle);
    }
    return item;
  },

  shiftTickerById: (expectedId: string) => {
    const current = get();
    if (current.tickerQueue.length === 0 || current.tickerQueue[0].id !== expectedId) {
      return false;
    }
    const nextBundle: AnnouncementBundle = {
      tickerQueue: current.tickerQueue.slice(1),
      takeover: current.takeover,
    };
    saveBundle(nextBundle);
    set(nextBundle);
    return true;
  },

  clearTakeoverById: (expectedId: string) => {
    const current = get();
    if (!current.takeover || current.takeover.id !== expectedId) {
      return false;
    }
    const nextBundle: AnnouncementBundle = {
      tickerQueue: current.tickerQueue,
      takeover: null,
    };
    saveBundle(nextBundle);
    set(nextBundle);
    return true;
  },

  clearAnnouncement: () => {
    saveBundle(EMPTY_ANNOUNCEMENT_BUNDLE);
    set(EMPTY_ANNOUNCEMENT_BUNDLE);
  },

  applyRemoteAnnouncements: (bundle: AnnouncementBundle) => {
    const tickerQueue = Array.isArray(bundle.tickerQueue)
      ? bundle.tickerQueue
          .map((item) => normalizeItem(item))
          .filter((item): item is AnnouncementState => item !== null)
      : [];
    const takeover = bundle.takeover ? normalizeItem(bundle.takeover) : null;
    const safeBundle: AnnouncementBundle = { tickerQueue, takeover };
    saveBundle(safeBundle);
    set(safeBundle);
  },
}));

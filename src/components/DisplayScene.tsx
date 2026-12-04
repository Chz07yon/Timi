import { useEffect, useRef, useState } from 'react';
import { useAnnouncementStore } from '../store/useAnnouncementStore';
import { useClockStore } from '../store/useClockStore';
import { useMobStore } from '../store/useMobStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import type { AnnouncementKind } from '../sync/SyncAdapter';
import { getSyncCoordinator } from '../sync/syncManager';
import type { UrgencyLevel } from '../types/theme';
import { computeCountdownSnapshot, getClockParts, getEffectiveNowMs } from '../utils/clockMath';
import { shouldHideSponsorSection } from '../utils/mobTimeline';
import { buildSpotlightSchedule, type SpotlightPhase } from '../utils/spotlightTimeline';
import {
  isAudioSupported,
  isAudioUnlocked,
  playThemeSound,
  unlockAudio,
} from '../utils/soundPlayer';
import { ClockDisplay } from './ClockDisplay';
import { MobParadeLayer } from './MobParadeLayer';
import { PixelAnnouncementIcon } from './PixelAnnouncementIcon';
import { QrCodeBlock } from './QrCodeBlock';
import { VoxelBackdrop } from './VoxelBackdrop';

interface DisplaySceneProps {
  previewMode?: boolean;
}

export function DisplayScene({ previewMode = false }: DisplaySceneProps) {
  const theme = useThemeStore((s) => s.theme);
  const showDate = useSettingsStore((s) => s.showDate);
  const showEventName = useSettingsStore((s) => s.showEventName);
  const eventNameOverride = useSettingsStore((s) => s.eventNameOverride);
  const showCountdown = useSettingsStore((s) => s.showCountdown);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const tickerDurationSeconds = useSettingsStore((s) => s.tickerDurationSeconds);
  const timeZone = useSettingsStore((s) => s.timeZone);
  const panicMode = useSettingsStore((s) => s.panicMode);
  const showQrCode = useSettingsStore((s) => s.showQrCode);
  const mobsEnabled = useSettingsStore((s) => s.mobsEnabled);

  const mobs = useMobStore((s) => s.mobs);

  const tickerQueue = useAnnouncementStore((s) => s.tickerQueue);
  const takeover = useAnnouncementStore((s) => s.takeover);
  const shiftTickerById = useAnnouncementStore((s) => s.shiftTickerById);
  const clearTakeoverById = useAnnouncementStore((s) => s.clearTakeoverById);

  const nowMs = useClockStore((s) => s.nowMs);
  const eventStartMs = useClockStore((s) => s.eventStartMs);
  const eventEndMs = useClockStore((s) => s.eventEndMs);
  const isPaused = useClockStore((s) => s.isPaused);
  const pausedAtMs = useClockStore((s) => s.pausedAtMs);

  const [audioReady, setAudioReady] = useState<boolean>(() => isAudioUnlocked());
  const [unlockDismissed, setUnlockDismissed] = useState<boolean>(false);
  const [spotlightPhase, setSpotlightPhase] = useState<SpotlightPhase>('fade-bg-in');
  const [organizerView, setOrganizerView] = useState<'logos' | 'text'>('logos');

  const prevUrgencyRef = useRef<UrgencyLevel | null>(null);
  const lastChimeHourRef = useRef<string | null>(null);
  const lastPlayedAnnIdRef = useRef<string>('');

  const activeTicker = tickerQueue[0] ?? null;
  const parts = getClockParts(new Date(nowMs), timeZone);
  const resolvedEventName = eventNameOverride.trim() || theme.labels.eventTitle;
  const effectiveNowMs = getEffectiveNowMs(nowMs, isPaused, pausedAtMs);

  const countdownSnapshot = showCountdown
    ? computeCountdownSnapshot(
        effectiveNowMs,
        eventStartMs,
        eventEndMs,
        theme.labels.warningThresholdSeconds,
        theme.labels.criticalThresholdSeconds,
      )
    : null;

  const getKindLabel = (kind: AnnouncementKind): string => {
    switch (kind) {
      case 'advancement':
        return theme.labels.annKindAdvancementLabel;
      case 'warning':
        return theme.labels.annKindWarningLabel;
      case 'note':
        return theme.labels.annKindNoteLabel;
      case 'update':
        return theme.labels.annKindUpdateLabel;
      case 'announcement':
      default:
        return theme.labels.annKindAnnouncementLabel;
    }
  };

  // Countdown & top-of-hour sound triggers (only active on /display when sound is enabled)
  useEffect(() => {
    if (previewMode || !soundEnabled) return;

    if (countdownSnapshot) {
      if (
        prevUrgencyRef.current !== null &&
        prevUrgencyRef.current !== countdownSnapshot.urgency
      ) {
        if (countdownSnapshot.urgency === 'fuse') {
          playThemeSound(theme.sounds.final10, 0.35, true);
        } else if (countdownSnapshot.urgency === 'complete') {
          playThemeSound(theme.sounds.end, 0.4, true);
        }
      }
      prevUrgencyRef.current = countdownSnapshot.urgency;
    } else {
      prevUrgencyRef.current = null;
    }

    if (parts.minute === 0 && parts.second === 0) {
      const key = `${parts.formattedDate}-${parts.hours}`;
      if (lastChimeHourRef.current !== key) {
        lastChimeHourRef.current = key;
        playThemeSound(theme.sounds.hourChime, 0.28, true);
      }
    }
  }, [
    previewMode,
    soundEnabled,
    countdownSnapshot,
    parts.formattedDate,
    parts.hours,
    parts.minute,
    parts.second,
    theme.sounds,
  ]);

  // Play announcement sound on every active ticker item or center spotlight
  useEffect(() => {
    if (previewMode || !soundEnabled) return;
    const currentId = takeover?.id ?? activeTicker?.id ?? '';
    if (currentId && currentId !== lastPlayedAnnIdRef.current) {
      lastPlayedAnnIdRef.current = currentId;
      playThemeSound(theme.sounds.announcement, 0.32, true);
    }
  }, [previewMode, soundEnabled, takeover, activeTicker, theme.sounds.announcement]);

  // Advance FIFO ticker queue after configurable duration
  useEffect(() => {
    if (previewMode || !activeTicker) return;
    const delayMs = Math.max(2000, tickerDurationSeconds * 1000);
    const idToShift = activeTicker.id;

    const timer = window.setTimeout(() => {
      if (shiftTickerById(idToShift)) {
        getSyncCoordinator().publishAnnouncement();
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [previewMode, activeTicker, tickerDurationSeconds, shiftTickerById]);

  // Sequential 5-stage spotlight choreography:
  // 1s fade to black -> 1s fade-in card -> hold (default 8s) -> 1s fade-out card -> 1s fade-out black
  useEffect(() => {
    if (!takeover) {
      setSpotlightPhase('fade-bg-in');
      return;
    }

    if (previewMode) {
      setSpotlightPhase('holding');
      return;
    }

    const schedule = buildSpotlightSchedule(takeover.autoCloseMs);
    const id = takeover.id;
    const timers: number[] = [];

    setSpotlightPhase('fade-bg-in');
    timers.push(window.setTimeout(() => setSpotlightPhase('fade-card-in'), schedule.fadeCardInAtMs));
    timers.push(window.setTimeout(() => setSpotlightPhase('holding'), schedule.holdingAtMs));

    if (
      schedule.fadeCardOutAtMs !== null &&
      schedule.fadeBgOutAtMs !== null &&
      schedule.completeAtMs !== null
    ) {
      timers.push(
        window.setTimeout(() => setSpotlightPhase('fade-card-out'), schedule.fadeCardOutAtMs!),
      );
      timers.push(
        window.setTimeout(() => setSpotlightPhase('fade-bg-out'), schedule.fadeBgOutAtMs!),
      );
      timers.push(
        window.setTimeout(() => {
          if (clearTakeoverById(id)) {
            getSyncCoordinator().publishAnnouncement();
          }
        }, schedule.completeAtMs),
      );
    }

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [previewMode, takeover, clearTakeoverById]);

  const handleEnableSound = async () => {
    const ok = await unlockAudio();
    setAudioReady(ok);
    setUnlockDismissed(true);
    if (ok) {
      playThemeSound(theme.sounds.announcement, 0.25, true);
    }
  };

  const handleMuteFromPrompt = () => {
    setSoundEnabled(false);
    setUnlockDismissed(true);
    getSyncCoordinator().publishSettings();
  };

  const showUnlockPrompt =
    !previewMode && soundEnabled && !audioReady && !unlockDismissed && isAudioSupported();

  const rootClass = previewMode
    ? 'display-scene display-scene--preview'
    : 'display-scene display-scene--live';

  const showZeroTakeover = countdownSnapshot?.state === 'after';
  const sponsorHidden = shouldHideSponsorSection(mobs, mobsEnabled, panicMode);

  // Alternate bottom organizer lockup between logos-only and text-only with fade
  useEffect(() => {
    if (sponsorHidden || panicMode || theme.brand.organizers.length === 0) {
      return;
    }
    const holdMs = Math.max(5000, theme.labels.organizerSwitchSeconds * 1000);
    const timer = window.setInterval(() => {
      setOrganizerView((prev) => (prev === 'logos' ? 'text' : 'logos'));
    }, holdMs);
    return () => window.clearInterval(timer);
  }, [sponsorHidden, panicMode, theme.brand.organizers.length, theme.labels.organizerSwitchSeconds]);

  return (
    <div className={rootClass}>
      <VoxelBackdrop />
      <MobParadeLayer previewMode={previewMode} />

      <div className="display-stack">
        {/* 1. Sustain-IQ logo, centered, large, with gentle idle float */}
        <div className="display-logo-hero">
          <img
            src={theme.brand.eventLogo}
            alt={resolvedEventName}
            className="brand-logo brand-logo--main brand-logo--float"
          />
        </div>

        {/* 2. Hotbar clock/timer: each digit in its own square beveled slot */}
        <ClockDisplay />

        {/* 3. Tagline in a dark banner under the clock */}
        {theme.brand.tagline && (
          <div className="tagline-banner" data-testid="tagline-banner">
            <span className="tagline-banner-bar" aria-hidden="true" />
            <span className="tagline-banner-text">{theme.brand.tagline}</span>
            <span className="tagline-banner-bar" aria-hidden="true" />
          </div>
        )}

        {/* 4. Date and event name on a gray inventory-style panel */}
        {(showEventName || showDate) && (
          <div className="inventory-info-panel" data-testid="inventory-info-panel">
            {showEventName && (
              <span className="inventory-event-name" data-testid="event-name-line">
                {resolvedEventName}
              </span>
            )}
            {showEventName && showDate && (
              <span className="inventory-divider" aria-hidden="true">
                |
              </span>
            )}
            {showDate && (
              <span className="inventory-date-line" data-testid="clock-date-line">
                {parts.formattedDate}
              </span>
            )}
          </div>
        )}

        {/* 5. Organizer lockup at the bottom: fades between logos-only and text-only, and fades out 3s prior to props */}
        {theme.brand.organizers.length > 0 && (
          <footer
            className={`organizer-lockup ${sponsorHidden ? 'organizer-lockup--hidden' : ''}`}
            data-sponsor-hidden={String(sponsorHidden)}
            data-organizer-view={organizerView}
            data-testid="organizer-lockup"
          >
            <span className="organizer-label">{theme.labels.organizedByLabel}</span>
            <div className="organizer-switcher">
              <div
                className={`organizer-pane organizer-pane--logos ${
                  organizerView === 'logos' ? 'organizer-pane--active' : 'organizer-pane--inactive'
                }`}
                aria-hidden={organizerView !== 'logos'}
              >
                {theme.brand.organizers.map((org, idx) => (
                  <div key={`logo-${org.name}-${idx}`} className="organizer-frame-wrap">
                    <div className={`organizer-frame organizer-frame--${org.shape}`}>
                      <img
                        src={org.logo}
                        alt={org.name}
                        className={`brand-logo brand-logo--org brand-shape--${org.shape}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div
                className={`organizer-pane organizer-pane--text ${
                  organizerView === 'text' ? 'organizer-pane--active' : 'organizer-pane--inactive'
                }`}
                aria-hidden={organizerView !== 'text'}
              >
                {theme.brand.organizers.map((org, idx) => (
                  <span key={`name-${org.name}-${idx}`} className="organizer-name-chip">
                    {idx > 0 && (
                      <span className="organizer-name-sep" aria-hidden="true">
                        •
                      </span>
                    )}
                    <span className="organizer-name">{org.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </footer>
        )}
      </div>

      {/* Final 10 seconds oversized fuse countdown */}
      {countdownSnapshot?.urgency === 'fuse' && countdownSnapshot.fuseSecond !== null && (
        <div
          className="fuse-countdown-overlay"
          aria-live="assertive"
          data-testid="fuse-countdown-overlay"
        >
          <div key={countdownSnapshot.fuseSecond} className="fuse-number-pop">
            {countdownSnapshot.fuseSecond}
          </div>
        </div>
      )}

      {/* QR Code Block (submission link or Wi-Fi) */}
      {showQrCode && !panicMode && <QrCodeBlock />}

      {/* First-load Enable Sound prompt for browser autoplay restrictions */}
      {showUnlockPrompt && !panicMode && (
        <div className="sound-unlock-banner" data-testid="sound-unlock-banner">
          <button
            type="button"
            className="sound-unlock-btn sound-unlock-btn--primary"
            onClick={handleEnableSound}
          >
            {theme.labels.enableSoundButtonLabel}
          </button>
          <button
            type="button"
            className="sound-unlock-btn"
            onClick={handleMuteFromPrompt}
          >
            {theme.labels.dismissSoundPromptLabel}
          </button>
        </div>
      )}

      {/* Corner Achievement / Alert Toast for queued ticker announcements */}
      {activeTicker && !takeover && !showZeroTakeover && !panicMode && (
        <aside
          key={activeTicker.id}
          className={`advancement-toast ann-kind--${activeTicker.kind}`}
          role="status"
          data-testid="announcement-ticker"
        >
          <div className="advancement-icon-slot" aria-hidden="true">
            <PixelAnnouncementIcon icon={activeTicker.icon} />
          </div>
          <div className="advancement-body">
            <div className="advancement-title">
              {activeTicker.title || getKindLabel(activeTicker.kind)}
            </div>
            <div className="advancement-text">{activeTicker.text}</div>
          </div>
        </aside>
      )}

      {/* Black-screen fade + Centered Achievement Card combo for operator announcements */}
      {takeover && !panicMode && (
        <aside
          key={takeover.id}
          className={`spotlight-backdrop ann-kind--${takeover.kind}`}
          data-phase={spotlightPhase}
          role="alertdialog"
          aria-live="assertive"
          data-testid="announcement-takeover"
        >
          <div className="spotlight-achievement-card">
            <div className="spotlight-icon-slot" aria-hidden="true">
              <PixelAnnouncementIcon icon={takeover.icon} className="spotlight-icon-svg" />
            </div>
            <div className="spotlight-content">
              <div className="spotlight-kind-badge">
                {takeover.title || getKindLabel(takeover.kind)}
              </div>
              <div className="spotlight-message">{takeover.text}</div>
            </div>
          </div>
        </aside>
      )}

      {/* Countdown Complete full-screen title takeover at zero */}
      {showZeroTakeover && !takeover && !panicMode && (
        <aside
          className="announcement-takeover"
          role="alertdialog"
          aria-live="assertive"
          data-testid="countdown-complete-takeover"
        >
          <div className="title-screen-card">
            <div className="title-screen-rule" aria-hidden="true" />
            <div className="title-screen-subtitle">{resolvedEventName}</div>
            <div className="title-screen-message">
              {`${theme.labels.countdownCompleteLabel} ${resolvedEventName}`}
            </div>
            <div className="title-screen-rule" aria-hidden="true" />
          </div>
        </aside>
      )}

      {/* Panic Screen: Freezes display on "Please stand by" */}
      {panicMode && (
        <aside
          className="announcement-takeover panic-overlay"
          role="alertdialog"
          aria-live="assertive"
          data-testid="panic-standby-screen"
        >
          <div className="title-screen-card panic-card">
            <div className="title-screen-rule" aria-hidden="true" />
            <div className="title-screen-subtitle">{theme.labels.panicSubtitle}</div>
            <div className="title-screen-message">{theme.labels.panicTitle}</div>
            <div className="title-screen-rule" aria-hidden="true" />
          </div>
        </aside>
      )}
    </div>
  );
}

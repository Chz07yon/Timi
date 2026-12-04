import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DisplayScene } from '../components/DisplayScene';
import { PixelAnnouncementIcon } from '../components/PixelAnnouncementIcon';
import { ThemeStudio } from '../components/ThemeStudio';
import { useAnnouncementStore } from '../store/useAnnouncementStore';
import { useClockStore } from '../store/useClockStore';
import { useMobStore } from '../store/useMobStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import type {
  AnnouncementIcon,
  AnnouncementKind,
  MainDisplayMode,
  QrMode,
  WifiSecurity,
} from '../sync/SyncAdapter';
import type { FunnyMomentKind, MobDirection, MobKind, MobPace } from '../types/mobs';
import { getSyncCoordinator } from '../sync/syncManager';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../utils/dateInput';

interface SettingsPageProps {
  onOpenDisplay: () => void;
}

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export function SettingsPage({ onOpenDisplay }: SettingsPageProps) {
  const theme = useThemeStore((s) => s.theme);

  const displayMode = useSettingsStore((s) => s.displayMode);
  const showSeconds = useSettingsStore((s) => s.showSeconds);
  const blinkColon = useSettingsStore((s) => s.blinkColon);
  const showDate = useSettingsStore((s) => s.showDate);
  const showEventName = useSettingsStore((s) => s.showEventName);
  const showCountdown = useSettingsStore((s) => s.showCountdown);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const tickerDurationSeconds = useSettingsStore((s) => s.tickerDurationSeconds);
  const eventNameOverride = useSettingsStore((s) => s.eventNameOverride);
  const timeZone = useSettingsStore((s) => s.timeZone);
  const panicMode = useSettingsStore((s) => s.panicMode);
  const showQrCode = useSettingsStore((s) => s.showQrCode);
  const qrMode = useSettingsStore((s) => s.qrMode);
  const qrLabel = useSettingsStore((s) => s.qrLabel);
  const qrUrl = useSettingsStore((s) => s.qrUrl);
  const qrWifiSsid = useSettingsStore((s) => s.qrWifiSsid);
  const qrWifiPassword = useSettingsStore((s) => s.qrWifiPassword);
  const qrWifiSecurity = useSettingsStore((s) => s.qrWifiSecurity);
  const mobsEnabled = useSettingsStore((s) => s.mobsEnabled);
  const mobsAutoSpawn = useSettingsStore((s) => s.mobsAutoSpawn);
  const mobsIntervalSeconds = useSettingsStore((s) => s.mobsIntervalSeconds);
  const mobsFunnyChancePercent = useSettingsStore((s) => s.mobsFunnyChancePercent);

  const setDisplayMode = useSettingsStore((s) => s.setDisplayMode);
  const setShowSeconds = useSettingsStore((s) => s.setShowSeconds);
  const setBlinkColon = useSettingsStore((s) => s.setBlinkColon);
  const setShowDate = useSettingsStore((s) => s.setShowDate);
  const setShowEventName = useSettingsStore((s) => s.setShowEventName);
  const setShowCountdown = useSettingsStore((s) => s.setShowCountdown);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const setTickerDurationSeconds = useSettingsStore((s) => s.setTickerDurationSeconds);
  const setEventNameOverride = useSettingsStore((s) => s.setEventNameOverride);
  const setTimeZone = useSettingsStore((s) => s.setTimeZone);
  const resetTimeZone = useSettingsStore((s) => s.resetTimeZone);
  const setPanicMode = useSettingsStore((s) => s.setPanicMode);
  const setShowQrCode = useSettingsStore((s) => s.setShowQrCode);
  const setQrMode = useSettingsStore((s) => s.setQrMode);
  const setQrLabel = useSettingsStore((s) => s.setQrLabel);
  const setQrUrl = useSettingsStore((s) => s.setQrUrl);
  const setQrWifiSsid = useSettingsStore((s) => s.setQrWifiSsid);
  const setQrWifiPassword = useSettingsStore((s) => s.setQrWifiPassword);
  const setQrWifiSecurity = useSettingsStore((s) => s.setQrWifiSecurity);
  const setMobsEnabled = useSettingsStore((s) => s.setMobsEnabled);
  const setMobsAutoSpawn = useSettingsStore((s) => s.setMobsAutoSpawn);
  const setMobsIntervalSeconds = useSettingsStore((s) => s.setMobsIntervalSeconds);
  const setMobsFunnyChancePercent = useSettingsStore((s) => s.setMobsFunnyChancePercent);

  const spawnMob = useMobStore((s) => s.spawnMob);
  const clearMobs = useMobStore((s) => s.clearMobs);

  const eventStartMs = useClockStore((s) => s.eventStartMs);
  const eventEndMs = useClockStore((s) => s.eventEndMs);
  const isPaused = useClockStore((s) => s.isPaused);
  const startOrResume = useClockStore((s) => s.startOrResume);
  const pause = useClockStore((s) => s.pause);
  const resetTimer = useClockStore((s) => s.resetTimer);
  const setCustomDurationMs = useClockStore((s) => s.setCustomDurationMs);
  const setEventStartMs = useClockStore((s) => s.setEventStartMs);
  const setEventEndMs = useClockStore((s) => s.setEventEndMs);
  const adjustEventEndMinutes = useClockStore((s) => s.adjustEventEndMinutes);
  const resetEvent24hFromNow = useClockStore((s) => s.resetEvent24hFromNow);

  const tickerQueue = useAnnouncementStore((s) => s.tickerQueue);
  const takeover = useAnnouncementStore((s) => s.takeover);
  const sendAnnouncement = useAnnouncementStore((s) => s.sendAnnouncement);
  const clearAnnouncement = useAnnouncementStore((s) => s.clearAnnouncement);

  const [tzDraft, setTzDraft] = useState(timeZone);
  const [tzError, setTzError] = useState(false);
  const [adjustMinutesDraft, setAdjustMinutesDraft] = useState<number>(10);
  const [durationHoursDraft, setDurationHoursDraft] = useState<number>(24);
  const [durationMinutesDraft, setDurationMinutesDraft] = useState<number>(0);
  const [durationSecondsDraft, setDurationSecondsDraft] = useState<number>(0);
  const [announcementDraft, setAnnouncementDraft] = useState(takeover?.text ?? tickerQueue[0]?.text ?? '');
  const [annKind, setAnnKind] = useState<AnnouncementKind>(takeover?.kind ?? 'advancement');
  const [annIcon, setAnnIcon] = useState<AnnouncementIcon>(takeover?.icon ?? 'emerald');
  const [annTitle, setAnnTitle] = useState<string>(takeover?.title ?? '');
  const [annFadeSeconds, setAnnFadeSeconds] = useState<number>(8);
  const [mobKindDraft, setMobKindDraft] = useState<MobKind | 'random'>('random');
  const [mobDirDraft, setMobDirDraft] = useState<MobDirection | 'random'>('random');
  const [mobPaceDraft, setMobPaceDraft] = useState<MobPace | 'random'>('random');
  const [mobFunnyDraft, setMobFunnyDraft] = useState<FunnyMomentKind | 'random'>('random');
  const [previewScale, setPreviewScale] = useState(0.38);

  const previewHostRef = useRef<HTMLDivElement | null>(null);
  const announcementInputRef = useRef<HTMLTextAreaElement | null>(null);
  const sync = getSyncCoordinator();

  useEffect(() => {
    setTzDraft(timeZone);
  }, [timeZone]);

  // Keyboard shortcuts on /settings: F = fullscreen, A = announcement, M = mute, S = toggle seconds
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'f') {
        event.preventDefault();
        if (document.fullscreenElement) {
          void document.exitFullscreen?.().catch(() => {});
        } else {
          void document.documentElement.requestFullscreen?.().catch(() => {});
        }
      } else if (key === 'a') {
        event.preventDefault();
        announcementInputRef.current?.focus();
      } else if (key === 'm') {
        event.preventDefault();
        const current = useSettingsStore.getState().soundEnabled;
        useSettingsStore.getState().setSoundEnabled(!current);
        sync.publishSettings();
      } else if (key === 's') {
        event.preventDefault();
        const current = useSettingsStore.getState().showSeconds;
        useSettingsStore.getState().setShowSeconds(!current);
        sync.publishSettings();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sync]);

  useEffect(() => {
    const host = previewHostRef.current;
    if (!host || typeof ResizeObserver === 'undefined') return;

    const updateScale = () => {
      const width = host.clientWidth;
      if (width > 0) {
        setPreviewScale(width / 1366);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const updateAndSyncSetting = (applyFn: () => void) => {
    applyFn();
    sync.publishSettings();
  };

  const handleTimezoneSubmit = (event: FormEvent) => {
    event.preventDefault();
    const ok = setTimeZone(tzDraft);
    setTzError(!ok);
    if (ok) {
      sync.publishSettings();
    }
  };

  const handleEventStartChange = (value: string) => {
    const ms = fromDateTimeLocalValue(value);
    if (ms !== null) {
      setEventStartMs(ms);
      sync.publishEvent();
    }
  };

  const handleEventEndChange = (value: string) => {
    const ms = fromDateTimeLocalValue(value);
    if (ms !== null) {
      setEventEndMs(ms);
      sync.publishEvent();
    }
  };

  const handleAdjustEnd = (deltaMinutes: number) => {
    adjustEventEndMinutes(deltaMinutes);
    sync.publishEvent();
  };

  const handleReset24h = () => {
    resetEvent24hFromNow(theme.labels.countdownDurationHours);
    sync.publishEvent();
  };

  const handleApplyDuration = () => {
    const h = Math.max(0, Math.floor(durationHoursDraft || 0));
    const m = Math.max(0, Math.floor(durationMinutesDraft || 0));
    const s = Math.max(0, Math.floor(durationSecondsDraft || 0));
    const totalMs = (h * 3600 + m * 60 + s) * 1000;
    if (totalMs >= 1000) {
      setCustomDurationMs(totalMs, false);
      sync.publishEvent();
    }
  };

  const handleSendAnnouncement = (mode: 'ticker' | 'takeover') => {
    const autoCloseMs =
      mode === 'takeover' && annFadeSeconds > 0 ? Math.round(annFadeSeconds * 1000) : null;
    if (
      sendAnnouncement(announcementDraft, mode, {
        kind: annKind,
        icon: annIcon,
        title: annTitle,
        autoCloseMs,
      })
    ) {
      sync.publishAnnouncement();
    }
  };

  const handleClearAnnouncement = () => {
    clearAnnouncement();
    sync.publishAnnouncement();
  };

  return (
    <main className="settings-page">
      <header className="settings-topbar">
        <div>
          <h1 className="settings-page-title">{theme.labels.controlsTitle}</h1>
          <p className="settings-page-subtitle">
            {sync.isConnected() ? theme.labels.syncConnectedLabel : theme.labels.syncFallbackLabel}
            {' • '}
            {theme.labels.shortcutsHintLabel}
          </p>
        </div>

        <div className="settings-topbar-actions">
          <button
            type="button"
            className={`settings-action-btn ${panicMode ? 'settings-action-btn--primary' : 'settings-action-btn--panic'}`}
            onClick={() => updateAndSyncSetting(() => setPanicMode(!panicMode))}
            data-testid="panic-toggle-btn"
          >
            {panicMode ? theme.labels.panicResumeLabel : theme.labels.panicButtonLabel}
          </button>
          <a
            href="/display"
            target="_blank"
            rel="noreferrer"
            className="settings-action-btn settings-action-btn--primary"
          >
            {theme.labels.openDisplayLabel} ↗
          </a>
          <button type="button" className="settings-action-btn" onClick={onOpenDisplay}>
            {theme.labels.openDisplayLabel}
          </button>
        </div>
      </header>

      <div className="settings-grid">
        <section className="settings-column">
          <div className="settings-card">
            <h2 className="settings-section-title">{theme.labels.clockLabel}</h2>
            <label className="settings-field">
              <span className="settings-field-label">{theme.labels.displayModeLabel}</span>
              <select
                className="settings-input"
                value={displayMode}
                onChange={(e) =>
                  updateAndSyncSetting(() =>
                    setDisplayMode(e.target.value as MainDisplayMode),
                  )
                }
              >
                <option value="countdown">{theme.labels.displayModeCountdownLabel}</option>
                <option value="clock">{theme.labels.displayModeClockLabel}</option>
              </select>
            </label>
            <div className="settings-toggles-grid">
              <label className="settings-toggle-row">
                <span>{theme.labels.showSecondsLabel}</span>
                <input
                  type="checkbox"
                  checked={showSeconds}
                  onChange={(e) => updateAndSyncSetting(() => setShowSeconds(e.target.checked))}
                />
              </label>

              <label className="settings-toggle-row">
                <span>{theme.labels.blinkColonLabel}</span>
                <input
                  type="checkbox"
                  checked={blinkColon}
                  onChange={(e) => updateAndSyncSetting(() => setBlinkColon(e.target.checked))}
                />
              </label>

              <label className="settings-toggle-row">
                <span>{theme.labels.showDateLabel}</span>
                <input
                  type="checkbox"
                  checked={showDate}
                  onChange={(e) => updateAndSyncSetting(() => setShowDate(e.target.checked))}
                />
              </label>

              <label className="settings-toggle-row">
                <span>{theme.labels.showEventNameLabel}</span>
                <input
                  type="checkbox"
                  checked={showEventName}
                  onChange={(e) => updateAndSyncSetting(() => setShowEventName(e.target.checked))}
                />
              </label>

              <label className="settings-toggle-row">
                <span>{theme.labels.showCountdownLabel}</span>
                <input
                  type="checkbox"
                  checked={showCountdown}
                  onChange={(e) => updateAndSyncSetting(() => setShowCountdown(e.target.checked))}
                />
              </label>

              <label className="settings-toggle-row">
                <span>{theme.labels.soundToggleLabel}</span>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => updateAndSyncSetting(() => setSoundEnabled(e.target.checked))}
                />
              </label>
            </div>
          </div>

          <div className="settings-card">
            <div className="settings-field">
              <label className="settings-field-label" htmlFor="event-name-input">
                {theme.labels.eventNameInputLabel}
              </label>
              <div className="settings-btn-row">
                <input
                  id="event-name-input"
                  className="settings-input"
                  type="text"
                  value={eventNameOverride}
                  placeholder={theme.labels.eventNamePlaceholder}
                  onChange={(e) => updateAndSyncSetting(() => setEventNameOverride(e.target.value))}
                />
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => updateAndSyncSetting(() => setEventNameOverride(''))}
                >
                  {theme.labels.resetEventNameLabel}
                </button>
              </div>
            </div>

            <form className="settings-field" onSubmit={handleTimezoneSubmit}>
              <label className="settings-field-label" htmlFor="iana-timezone-input">
                {theme.labels.timezoneLabel}
              </label>
              <input
                id="iana-timezone-input"
                className="settings-input"
                type="text"
                list="iana-timezone-suggestions"
                value={tzDraft}
                placeholder={theme.labels.timezonePlaceholder}
                onChange={(e) => {
                  setTzDraft(e.target.value);
                  if (tzError) setTzError(false);
                }}
              />
              <datalist id="iana-timezone-suggestions">
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz} />
                ))}
              </datalist>
              {tzError && <div className="settings-error">{theme.labels.timezoneInvalidLabel}</div>}
              <div className="settings-btn-row">
                <button type="submit" className="settings-action-btn">
                  {theme.labels.timezoneApplyLabel}
                </button>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => {
                    resetTimeZone(theme.labels.defaultTimeZone);
                    setTzError(false);
                    sync.publishSettings();
                  }}
                >
                  {theme.labels.timezoneResetLabel}
                </button>
              </div>
            </form>
          </div>

          <div className="settings-card">
            <h2 className="settings-section-title">{theme.labels.countdownLabel}</h2>

            {/* Start / Pause / Reset */}
            <div className="settings-btn-row settings-btn-row--wrap">
              <button
                type="button"
                className="settings-action-btn settings-action-btn--primary"
                onClick={() => {
                  startOrResume();
                  sync.publishEvent();
                }}
                disabled={!isPaused && Date.now() < eventEndMs}
                data-testid="timer-start-btn"
              >
                {isPaused ? theme.labels.timerResumeLabel : theme.labels.timerStartLabel}
              </button>
              <button
                type="button"
                className="settings-action-btn settings-action-btn--accent"
                onClick={() => {
                  pause();
                  sync.publishEvent();
                }}
                disabled={isPaused}
                data-testid="timer-pause-btn"
              >
                {theme.labels.timerPauseLabel}
              </button>
              <button
                type="button"
                className="settings-action-btn"
                onClick={() => {
                  resetTimer();
                  sync.publishEvent();
                }}
                data-testid="timer-reset-btn"
              >
                {theme.labels.timerResetLabel}
              </button>
              <button type="button" className="settings-action-btn" onClick={handleReset24h}>
                {theme.labels.reset24hLabel}
              </button>
            </div>

            {/* Custom Add / Subtract Minutes */}
            <div className="settings-field">
              <span className="settings-field-label">{theme.labels.timerAdjustMinutesLabel}</span>
              <div className="settings-btn-row settings-btn-row--wrap">
                <input
                  type="number"
                  min={1}
                  max={1440}
                  className="settings-input timer-adjust-input"
                  value={adjustMinutesDraft}
                  onChange={(e) => setAdjustMinutesDraft(Math.max(1, Number(e.target.value) || 1))}
                  data-testid="timer-adjust-minutes-input"
                />
                <button
                  type="button"
                  className="settings-action-btn settings-action-btn--primary"
                  onClick={() => handleAdjustEnd(adjustMinutesDraft)}
                  data-testid="timer-add-custom-btn"
                >
                  {theme.labels.timerAddAmountLabel} {adjustMinutesDraft}M
                </button>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => handleAdjustEnd(-adjustMinutesDraft)}
                  data-testid="timer-sub-custom-btn"
                >
                  {theme.labels.timerSubAmountLabel} {adjustMinutesDraft}M
                </button>
              </div>
              <div className="settings-btn-row settings-btn-row--wrap">
                {[1, 5, 10, 30, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    className="settings-action-btn"
                    onClick={() => handleAdjustEnd(mins)}
                  >
                    +{mins >= 60 ? `${mins / 60}H` : `${mins}M`}
                  </button>
                ))}
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => handleAdjustEnd(-10)}
                >
                  {theme.labels.sub10MinLabel}
                </button>
              </div>
            </div>

            {/* Set Exact Timer Duration (H : M : S) */}
            <div className="settings-field">
              <span className="settings-field-label">{theme.labels.timerSetDurationLabel}</span>
              <div className="timer-hms-row">
                <input
                  type="number"
                  min={0}
                  max={99}
                  aria-label="Hours"
                  className="settings-input"
                  value={durationHoursDraft}
                  onChange={(e) => setDurationHoursDraft(Math.max(0, Number(e.target.value) || 0))}
                />
                <span className="timer-hms-sep">:</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  aria-label="Minutes"
                  className="settings-input"
                  value={durationMinutesDraft}
                  onChange={(e) => setDurationMinutesDraft(Math.min(59, Math.max(0, Number(e.target.value) || 0)))}
                />
                <span className="timer-hms-sep">:</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  aria-label="Seconds"
                  className="settings-input"
                  value={durationSecondsDraft}
                  onChange={(e) => setDurationSecondsDraft(Math.min(59, Math.max(0, Number(e.target.value) || 0)))}
                />
                <button
                  type="button"
                  className="settings-action-btn settings-action-btn--primary"
                  onClick={handleApplyDuration}
                  data-testid="timer-apply-duration-btn"
                >
                  {theme.labels.timerApplyDurationLabel}
                </button>
              </div>
            </div>

            {/* Exact Event Start / End timestamps */}
            <div className="settings-datetime-grid">
              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.eventStartLabel}</span>
                <input
                  type="datetime-local"
                  className="settings-input"
                  value={toDateTimeLocalValue(eventStartMs)}
                  onChange={(e) => handleEventStartChange(e.target.value)}
                />
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.eventEndLabel}</span>
                <input
                  type="datetime-local"
                  className="settings-input"
                  value={toDateTimeLocalValue(eventEndMs)}
                  onChange={(e) => handleEventEndChange(e.target.value)}
                />
              </label>
            </div>
          </div>

          <ThemeStudio />
        </section>

        <section className="settings-column settings-column--sticky">
          <div className="settings-card">
            <h2 className="settings-section-title">{theme.labels.previewTitle}</h2>
            <div className="preview-aspect-box" ref={previewHostRef} data-testid="live-mini-preview">
              <div
                className="preview-virtual-stage"
                style={{ transform: `scale(${previewScale})` }}
              >
                <DisplayScene previewMode />
              </div>
            </div>
          </div>

          <div className="settings-card">
            <h2 className="settings-section-title">{theme.labels.announcementLabel}</h2>
            <div className="studio-two-col">
              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.annKindFieldLabel}</span>
                <select
                  className="settings-input"
                  value={annKind}
                  onChange={(e) => {
                    const nextKind = e.target.value as AnnouncementKind;
                    setAnnKind(nextKind);
                    const defaultIcons: Record<AnnouncementKind, AnnouncementIcon> = {
                      advancement: 'emerald',
                      warning: 'alert',
                      note: 'scroll',
                      announcement: 'megaphone',
                      update: 'gear',
                    };
                    setAnnIcon(defaultIcons[nextKind]);
                  }}
                >
                  <option value="advancement">{theme.labels.annKindAdvancementLabel}</option>
                  <option value="warning">{theme.labels.annKindWarningLabel}</option>
                  <option value="note">{theme.labels.annKindNoteLabel}</option>
                  <option value="announcement">{theme.labels.annKindAnnouncementLabel}</option>
                  <option value="update">{theme.labels.annKindUpdateLabel}</option>
                </select>
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.annAutoFadeLabel}</span>
                <input
                  type="number"
                  min={0}
                  max={120}
                  className="settings-input"
                  value={annFadeSeconds}
                  onChange={(e) => setAnnFadeSeconds(Math.max(0, Number(e.target.value) || 0))}
                />
              </label>
            </div>

            <label className="settings-field">
              <span className="settings-field-label">{theme.labels.annTitleFieldLabel}</span>
              <input
                type="text"
                className="settings-input"
                value={annTitle}
                placeholder={theme.labels.annTitlePlaceholder}
                onChange={(e) => setAnnTitle(e.target.value)}
              />
            </label>

            <div className="settings-field">
              <span className="settings-field-label">{theme.labels.annIconFieldLabel}</span>
              <div className="icon-picker-grid">
                {(
                  [
                    'emerald',
                    'trophy',
                    'alert',
                    'megaphone',
                    'scroll',
                    'gear',
                    'bell',
                    'bolt',
                  ] as const
                ).map((iconKey) => (
                  <button
                    key={iconKey}
                    type="button"
                    className={`icon-picker-btn ${annIcon === iconKey ? 'icon-picker-btn--active' : ''}`}
                    onClick={() => setAnnIcon(iconKey)}
                    title={iconKey}
                    aria-label={iconKey}
                  >
                    <PixelAnnouncementIcon icon={iconKey} className="icon-picker-svg" />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              ref={announcementInputRef}
              className="settings-input settings-textarea"
              rows={3}
              value={announcementDraft}
              placeholder={theme.labels.announcementPlaceholder}
              onChange={(e) => setAnnouncementDraft(e.target.value)}
            />
            <label className="settings-field">
              <span className="settings-field-label">{theme.labels.tickerDurationLabel}</span>
              <input
                type="number"
                min={2}
                max={120}
                className="settings-input"
                value={tickerDurationSeconds}
                onChange={(e) =>
                  updateAndSyncSetting(() => setTickerDurationSeconds(Number(e.target.value)))
                }
              />
            </label>
            <div className="settings-btn-row settings-btn-row--wrap">
              <button
                type="button"
                className="settings-action-btn settings-action-btn--accent"
                onClick={() => handleSendAnnouncement('takeover')}
                data-testid="send-spotlight-btn"
              >
                {theme.labels.sendTakeoverLabel}
              </button>
              <button
                type="button"
                className="settings-action-btn settings-action-btn--primary"
                onClick={() => handleSendAnnouncement('ticker')}
              >
                {theme.labels.sendTickerLabel}
              </button>
              <button
                type="button"
                className="settings-action-btn"
                onClick={handleClearAnnouncement}
              >
                {theme.labels.clearAnnouncementLabel}
              </button>
            </div>
            {tickerQueue.length > 0 && (
              <div className="settings-queue-summary" data-testid="ticker-queue-summary">
                {theme.labels.queuedTickersLabel}: {tickerQueue.length}
              </div>
            )}
          </div>

          <div className="settings-card">
            <h2 className="settings-section-title">{theme.labels.qrSectionTitle}</h2>
            <label className="settings-toggle-row">
              <span>{theme.labels.showQrLabel}</span>
              <input
                type="checkbox"
                checked={showQrCode}
                onChange={(e) => updateAndSyncSetting(() => setShowQrCode(e.target.checked))}
              />
            </label>

            <div className="studio-two-col">
              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.qrModeLabel}</span>
                <select
                  className="settings-input"
                  value={qrMode}
                  onChange={(e) =>
                    updateAndSyncSetting(() => setQrMode(e.target.value as QrMode))
                  }
                >
                  <option value="link">{theme.labels.qrLinkModeLabel}</option>
                  <option value="wifi">{theme.labels.qrWifiModeLabel}</option>
                </select>
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.qrLabelInputLabel}</span>
                <input
                  type="text"
                  className="settings-input"
                  value={qrLabel}
                  onChange={(e) => updateAndSyncSetting(() => setQrLabel(e.target.value))}
                />
              </label>
            </div>

            {qrMode === 'link' ? (
              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.qrUrlLabel}</span>
                <input
                  type="url"
                  className="settings-input"
                  value={qrUrl}
                  onChange={(e) => updateAndSyncSetting(() => setQrUrl(e.target.value))}
                />
              </label>
            ) : (
              <div className="studio-two-col">
                <label className="settings-field">
                  <span className="settings-field-label">{theme.labels.qrSsidLabel}</span>
                  <input
                    type="text"
                    className="settings-input"
                    value={qrWifiSsid}
                    onChange={(e) =>
                      updateAndSyncSetting(() => setQrWifiSsid(e.target.value))
                    }
                  />
                </label>
                <label className="settings-field">
                  <span className="settings-field-label">{theme.labels.qrPasswordLabel}</span>
                  <input
                    type="text"
                    className="settings-input"
                    value={qrWifiPassword}
                    onChange={(e) =>
                      updateAndSyncSetting(() => setQrWifiPassword(e.target.value))
                    }
                  />
                </label>
                <label className="settings-field">
                  <span className="settings-field-label">{theme.labels.qrSecurityLabel}</span>
                  <select
                    className="settings-input"
                    value={qrWifiSecurity}
                    onChange={(e) =>
                      updateAndSyncSetting(() =>
                        setQrWifiSecurity(e.target.value as WifiSecurity),
                      )
                    }
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          <div className="settings-card">
            <h2 className="settings-section-title">{theme.labels.mobsSectionTitle}</h2>
            <div className="settings-toggles-grid">
              <label className="settings-toggle-row">
                <span>{theme.labels.mobsEnabledLabel}</span>
                <input
                  type="checkbox"
                  checked={mobsEnabled}
                  onChange={(e) => updateAndSyncSetting(() => setMobsEnabled(e.target.checked))}
                />
              </label>

              <label className="settings-toggle-row">
                <span>{theme.labels.mobsAutoSpawnLabel}</span>
                <input
                  type="checkbox"
                  checked={mobsAutoSpawn}
                  onChange={(e) => updateAndSyncSetting(() => setMobsAutoSpawn(e.target.checked))}
                />
              </label>
            </div>

            <div className="studio-two-col">
              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.mobsIntervalLabel}</span>
                <input
                  type="number"
                  min={4}
                  max={600}
                  className="settings-input"
                  value={mobsIntervalSeconds}
                  onChange={(e) =>
                    updateAndSyncSetting(() => setMobsIntervalSeconds(Number(e.target.value)))
                  }
                />
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.mobsFunnyChanceLabel}</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="settings-input"
                  value={mobsFunnyChancePercent}
                  onChange={(e) =>
                    updateAndSyncSetting(() => setMobsFunnyChancePercent(Number(e.target.value)))
                  }
                />
              </label>
            </div>

            <div className="studio-two-col">
              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.mobsCharacterLabel}</span>
                <select
                  className="settings-input"
                  value={mobKindDraft}
                  onChange={(e) => setMobKindDraft(e.target.value as MobKind | 'random')}
                >
                  <option value="random">Random</option>
                  <option value="voxel-builder">Blocky Builder</option>
                  <option value="voxel-merchant">Blocky Trader</option>
                  <option value="voxel-bot">Eco Guardian</option>
                  <option value="voxel-scout">Clockwork Scout</option>
                  <option value="voxel-bee">Voxel Bee</option>
                  <option value="voxel-chicken">Pixel Bird</option>
                  <option value="voxel-sheep">Blocky Sheep</option>
                  <option value="voxel-slime">Bouncy Cube</option>
                </select>
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.mobsDirectionLabel}</span>
                <select
                  className="settings-input"
                  value={mobDirDraft}
                  onChange={(e) => setMobDirDraft(e.target.value as MobDirection | 'random')}
                >
                  <option value="random">Random</option>
                  <option value="ltr">Left → Right</option>
                  <option value="rtl">Right → Left</option>
                </select>
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.mobsPaceLabel}</span>
                <select
                  className="settings-input"
                  value={mobPaceDraft}
                  onChange={(e) => setMobPaceDraft(e.target.value as MobPace | 'random')}
                >
                  <option value="random">Random</option>
                  <option value="walk">Walk</option>
                  <option value="run">Run</option>
                </select>
              </label>

              <label className="settings-field">
                <span className="settings-field-label">{theme.labels.mobsFunnyMomentLabel}</span>
                <select
                  className="settings-input"
                  value={mobFunnyDraft}
                  onChange={(e) => setMobFunnyDraft(e.target.value as FunnyMomentKind | 'random')}
                >
                  <option value="random">Random</option>
                  <option value="none">None (Normal)</option>
                  <option value="trip">Trip Over Bug</option>
                  <option value="caffeine-rush">Caffeine Rush</option>
                  <option value="trade-offer">Trade Offer</option>
                  <option value="chased">Chased!</option>
                  <option value="confetti-jump">It Compiled!</option>
                  <option value="nap">Quick Nap</option>
                </select>
              </label>
            </div>

            <div className="settings-btn-row settings-btn-row--wrap">
              <button
                type="button"
                className="settings-action-btn settings-action-btn--primary"
                onClick={() => {
                  const spawned = spawnMob(
                    {
                      kind: mobKindDraft,
                      direction: mobDirDraft,
                      pace: mobPaceDraft,
                      funnyMoment: mobFunnyDraft,
                    },
                    mobsFunnyChancePercent,
                  );
                  sync.publishSpawnMob(spawned);
                }}
                data-testid="mob-manual-spawn-btn"
              >
                {theme.labels.mobsSpawnBtnLabel}
              </button>
              <button
                type="button"
                className="settings-action-btn settings-action-btn--accent"
                onClick={() => {
                  const spawned = spawnMob(
                    {
                      kind: mobKindDraft,
                      direction: mobDirDraft,
                      pace: mobPaceDraft,
                      funnyMoment: mobFunnyDraft === 'none' ? 'random' : mobFunnyDraft,
                    },
                    100,
                  );
                  sync.publishSpawnMob(spawned);
                }}
                data-testid="mob-funny-spawn-btn"
              >
                {theme.labels.mobsFunnyBtnLabel}
              </button>
              <button
                type="button"
                className="settings-action-btn"
                onClick={() => {
                  clearMobs();
                  sync.publishClearMobs();
                }}
              >
                {theme.labels.mobsClearBtnLabel}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

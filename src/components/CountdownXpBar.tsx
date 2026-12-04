import { useClockStore } from '../store/useClockStore';
import { useThemeStore } from '../store/useThemeStore';
import { computeCountdownSnapshot, getEffectiveNowMs } from '../utils/clockMath';

export function CountdownXpBar() {
  const nowMs = useClockStore((s) => s.nowMs);
  const eventStartMs = useClockStore((s) => s.eventStartMs);
  const eventEndMs = useClockStore((s) => s.eventEndMs);
  const isPaused = useClockStore((s) => s.isPaused);
  const pausedAtMs = useClockStore((s) => s.pausedAtMs);
  const theme = useThemeStore((s) => s.theme);

  const effectiveNowMs = getEffectiveNowMs(nowMs, isPaused, pausedAtMs);
  const snapshot = computeCountdownSnapshot(
    effectiveNowMs,
    eventStartMs,
    eventEndMs,
    theme.labels.warningThresholdSeconds,
    theme.labels.criticalThresholdSeconds,
  );

  const progressPercent = Math.round(snapshot.progressRatio * 1000) / 10;

  let statusText: string;
  if (snapshot.state === 'before') {
    statusText = `${theme.labels.countdownStartsInPrefix} ${snapshot.formattedRemaining}`;
  } else if (snapshot.state === 'during') {
    statusText = `${theme.labels.countdownEndsInPrefix} ${snapshot.formattedRemaining}`;
  } else {
    statusText = theme.labels.countdownCompleteLabel;
  }

  if (isPaused) {
    statusText = `${theme.labels.timerPausedPrefix} • ${statusText}`;
  }

  let urgencyMotionClass = '';
  if (!isPaused) {
    if (snapshot.urgency === 'elevated') {
      urgencyMotionClass = 'xp-card--slow-pulse';
    } else if (snapshot.urgency === 'warning') {
      urgencyMotionClass = 'xp-card--fast-pulse';
    } else if (snapshot.urgency === 'critical' || snapshot.urgency === 'fuse') {
      urgencyMotionClass = `xp-card--anim-${theme.effects.urgencyAnimation === 'none' ? 'tnt-shake' : theme.effects.urgencyAnimation}`;
    }
  }

  return (
    <section
      className={`xp-card xp-card--${theme.progressStyle} xp-card--urgency-${snapshot.urgency} ${urgencyMotionClass}`}
      data-urgency={snapshot.urgency}
      data-paused={String(isPaused)}
      data-progress-style={theme.progressStyle}
      data-testid="countdown-xp-bar"
      aria-label={theme.labels.countdownLabel}
    >
      <div className="xp-header">
        <span className="xp-title-left">{theme.labels.countdownProgressTitle}</span>
        <span className="xp-status-right" data-testid="countdown-status-text">
          {statusText}
        </span>
      </div>

      <div
        className={`xp-track xp-track--${theme.progressStyle}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progressPercent)}
      >
        <div className="xp-fill" style={{ width: `${progressPercent}%` }} />
        {theme.progressStyle === 'xp-bar' && (
          <div className="xp-segments" aria-hidden="true">
            {Array.from({ length: 24 }, (_, index) => (
              <span key={index} className="xp-segment-notch" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

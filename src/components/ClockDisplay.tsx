import { useClockStore } from '../store/useClockStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import { computeCountdownSnapshot, getClockParts, getEffectiveNowMs } from '../utils/clockMath';

export function ClockDisplay() {
  const nowMs = useClockStore((s) => s.nowMs);
  const eventStartMs = useClockStore((s) => s.eventStartMs);
  const eventEndMs = useClockStore((s) => s.eventEndMs);
  const isPaused = useClockStore((s) => s.isPaused);
  const pausedAtMs = useClockStore((s) => s.pausedAtMs);
  const theme = useThemeStore((s) => s.theme);

  const displayMode = useSettingsStore((s) => s.displayMode);
  const showSeconds = useSettingsStore((s) => s.showSeconds);
  const blinkColon = useSettingsStore((s) => s.blinkColon);
  const timeZone = useSettingsStore((s) => s.timeZone);

  const clockParts = getClockParts(new Date(nowMs), timeZone);
  const effectiveNowMs = getEffectiveNowMs(nowMs, isPaused, pausedAtMs);
  const countdown = computeCountdownSnapshot(
    effectiveNowMs,
    eventStartMs,
    eventEndMs,
    theme.labels.warningThresholdSeconds,
    theme.labels.criticalThresholdSeconds,
  );

  const [timerHours, timerMinutes, timerSeconds] = countdown.formattedRemaining.split(':');
  const hours = displayMode === 'countdown' ? timerHours : clockParts.hours;
  const minutes = displayMode === 'countdown' ? timerMinutes : clockParts.minutes;
  const seconds = displayMode === 'countdown' ? timerSeconds : clockParts.seconds;
  const tickSecond = displayMode === 'countdown' ? countdown.remainingSeconds : clockParts.second;

  const colonAnim = blinkColon ? theme.effects.colonAnimation : 'solid';
  const colonDimmed = colonAnim === 'blink' && tickSecond % 2 === 1;
  const colonClass = [
    'clock-colon',
    colonAnim === 'pulse' ? 'clock-colon--pulse' : '',
    colonDimmed ? 'clock-colon--dim' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (theme.clockStyle === 'hotbar') {
    const groups = showSeconds ? [hours, minutes, seconds] : [hours, minutes];

    return (
      <section className="clock-hotbar-wrapper" aria-label={theme.labels.clockLabel}>
        <div
          className="clock-digits-row clock-digits-row--hotbar"
          role="timer"
          aria-live="off"
          data-testid="clock-time-display"
        >
          {groups.map((pair, groupIdx) => (
            <div key={`grp-${groupIdx}`} className="hotbar-pair-group">
              <span className="hotbar-slot">{pair[0]}</span>
              <span className="hotbar-slot">{pair[1]}</span>
              {groupIdx < groups.length - 1 && (
                <span className={`hotbar-colon ${colonClass}`} aria-hidden="true">
                  :
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (theme.clockStyle === 'flip') {
    return (
      <section className="clock-plaque clock-plaque--flip" aria-label={theme.labels.clockLabel}>
        <div
          className="clock-digits-row clock-digits-row--flip"
          role="timer"
          aria-live="off"
          data-testid="clock-time-display"
        >
          <span className="flip-card">{hours}</span>
          <span className={colonClass} aria-hidden="true">
            :
          </span>
          <span className="flip-card">{minutes}</span>
          {showSeconds && (
            <>
              <span className={colonClass} aria-hidden="true">
                :
              </span>
              <span className="flip-card">{seconds}</span>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`clock-plaque clock-plaque--${theme.clockStyle}`}
      aria-label={theme.labels.clockLabel}
    >
      <div
        className={`clock-digits-row clock-digits-row--${theme.clockStyle}`}
        role="timer"
        aria-live="off"
        data-testid="clock-time-display"
      >
        <span className="clock-digit-group">{hours}</span>
        <span className={colonClass} aria-hidden="true">
          :
        </span>
        <span className="clock-digit-group">{minutes}</span>
        {showSeconds && (
          <>
            <span className={colonClass} aria-hidden="true">
              :
            </span>
            <span className="clock-digit-group">{seconds}</span>
          </>
        )}
      </div>
    </section>
  );
}

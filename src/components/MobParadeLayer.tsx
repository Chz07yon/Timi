import { useEffect, useState, type CSSProperties } from 'react';
import { useMobStore } from '../store/useMobStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { getMobLifecyclePhase } from '../utils/mobTimeline';
import { PixelMobSprite } from './PixelMobSprite';
import { PixelPropSprite } from './PixelPropSprite';

interface MobParadeLayerProps {
  previewMode?: boolean;
}

export function MobParadeLayer({ previewMode = false }: MobParadeLayerProps) {
  const mobsEnabled = useSettingsStore((s) => s.mobsEnabled);
  const mobsAutoSpawn = useSettingsStore((s) => s.mobsAutoSpawn);
  const mobsIntervalSeconds = useSettingsStore((s) => s.mobsIntervalSeconds);
  const mobsFunnyChancePercent = useSettingsStore((s) => s.mobsFunnyChancePercent);
  const panicMode = useSettingsStore((s) => s.panicMode);

  const mobs = useMobStore((s) => s.mobs);
  const spawnMob = useMobStore((s) => s.spawnMob);
  const removeMob = useMobStore((s) => s.removeMob);

  const [renderClockMs, setRenderClockMs] = useState<number>(() => Date.now());

  // Automatic random character parade (sponsor card fades out 3s prior automatically)
  useEffect(() => {
    if (previewMode || !mobsEnabled || !mobsAutoSpawn || panicMode) {
      return;
    }

    const intervalMs = Math.max(8000, mobsIntervalSeconds * 1000);
    const firstDelayMs = Math.max(8000, Math.round(intervalMs / 2));
    let loopTimer: number | null = null;

    const initialTimer = window.setTimeout(() => {
      spawnMob({}, mobsFunnyChancePercent);
      loopTimer = window.setInterval(() => {
        spawnMob({}, mobsFunnyChancePercent);
      }, intervalMs);
    }, firstDelayMs);

    return () => {
      window.clearTimeout(initialTimer);
      if (loopTimer !== null) {
        window.clearInterval(loopTimer);
      }
    };
  }, [
    previewMode,
    mobsEnabled,
    mobsAutoSpawn,
    mobsIntervalSeconds,
    mobsFunnyChancePercent,
    panicMode,
    spawnMob,
  ]);

  // Schedule exact wakeups for the 3s sponsor-fade lead delay and post-traversal cleanup
  useEffect(() => {
    if (mobs.length === 0) return;

    const now = Date.now();
    setRenderClockMs(now);

    const timers: number[] = [];

    for (const mob of mobs) {
      if (now < mob.appearAtMs) {
        const waitMs = mob.appearAtMs - now;
        timers.push(
          window.setTimeout(() => {
            setRenderClockMs(Date.now());
          }, waitMs),
        );
      }

      if (!previewMode) {
        const endAt = mob.appearAtMs + mob.durationMs;
        const removeDelay = Math.max(100, endAt - now + 250);
        timers.push(
          window.setTimeout(() => {
            removeMob(mob.id);
          }, removeDelay),
        );
      }
    }

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [previewMode, mobs, removeMob]);

  if (!mobsEnabled || panicMode) {
    return null;
  }

  const activeMobs = mobs.filter(
    (mob) => getMobLifecyclePhase(mob, renderClockMs) === 'active',
  );

  if (activeMobs.length === 0) {
    return null;
  }

  return (
    <div className="mob-parade-layer" aria-hidden="true" data-testid="mob-parade-layer">
      {activeMobs.map((mob) => {
        const style = {
          '--mob-duration': `${mob.durationMs}ms`,
          '--mob-lane-offset': `${mob.laneOffsetPx}px`,
        } as CSSProperties;

        return (
          <div
            key={mob.id}
            style={style}
            className={`mob-walker mob-walker--${mob.direction} mob-walker--${mob.pace} mob-moment--${mob.funnyMoment}`}
            data-mob-kind={mob.kind}
            data-mob-direction={mob.direction}
            data-mob-moment={mob.funnyMoment}
          >
            {mob.speechText && (
              <div className="mob-speech-bubble">{mob.speechText}</div>
            )}

            <div className="mob-actor-group">
              <div className={`mob-sprite-flip mob-sprite-flip--${mob.direction}`}>
                <div className="mob-moment-body">
                  <PixelMobSprite kind={mob.kind} pace={mob.pace} />
                </div>
              </div>

              {mob.funnyMoment !== 'none' && (
                <div className="mob-prop-companion">
                  <PixelPropSprite moment={mob.funnyMoment} />
                </div>
              )}

              {mob.funnyMoment === 'chased' && mob.chaserKind && (
                <div className={`mob-chaser-unit mob-sprite-flip--${mob.direction}`}>
                  <PixelMobSprite kind={mob.chaserKind} pace="run" />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

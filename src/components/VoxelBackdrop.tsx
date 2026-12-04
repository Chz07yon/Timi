import { useClockStore } from '../store/useClockStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import type { SceneryItem } from '../types/theme';
import { getClockParts } from '../utils/clockMath';
import { getCelestialPositions, resolveSkyVariant } from '../utils/skyMath';

export function VoxelBackdrop() {
  const theme = useThemeStore((s) => s.theme);
  const nowMs = useClockStore((s) => s.nowMs);
  const timeZone = useSettingsStore((s) => s.timeZone);

  const parts = getClockParts(new Date(nowMs), timeZone);
  const activeVariant = resolveSkyVariant(parts.hour24, theme.background.variants);
  const celestial = getCelestialPositions(parts.hour24, parts.minute, parts.second, activeVariant);

  const scenerySet = new Set<SceneryItem>(theme.background.scenery);
  const isPixelWorld =
    theme.background.type === 'parallax-pixel' || theme.background.type === 'voxel-world';

  const hasClouds = scenerySet.has('blocky-clouds') || scenerySet.has('clouds');
  const hasSunMoon = scenerySet.has('square-sun-moon') || scenerySet.has('sun-moon');
  const hasTrees = scenerySet.has('oak-trees') || scenerySet.has('trees');

  return (
    <div
      className={`voxel-backdrop voxel-backdrop--${theme.background.type} voxel-backdrop--${activeVariant}`}
      data-bg-type={theme.background.type}
      data-bg-variant={activeVariant}
      aria-hidden="true"
    >
      {/* 2-second compositor-only cross-fade sky layers */}
      {(theme.background.type === 'parallax-pixel' ||
        theme.background.type === 'voxel-world' ||
        theme.background.type === 'gradient') && (
        <>
          <div
            className="sky-layer sky-layer--day"
            style={{ opacity: activeVariant === 'day' ? 1 : 0 }}
          />
          <div
            className="sky-layer sky-layer--dusk"
            style={{ opacity: activeVariant === 'dusk' ? 1 : 0 }}
          />
          <div
            className="sky-layer sky-layer--night"
            style={{ opacity: activeVariant === 'night' ? 1 : 0 }}
          />
        </>
      )}

      {/* Stars (visible at dusk & night) */}
      {scenerySet.has('stars') && (
        <div
          className="scenery-stars pixel-art-layer"
          style={{ opacity: celestial.starOpacity }}
        >
          <span className="pixel-star pixel-star--1" />
          <span className="pixel-star pixel-star--2" />
          <span className="pixel-star pixel-star--3" />
          <span className="pixel-star pixel-star--4" />
          <span className="pixel-star pixel-star--5" />
          <span className="pixel-star pixel-star--6" />
          <span className="pixel-star pixel-star--7" />
          <span className="pixel-star pixel-star--8" />
          <span className="pixel-star pixel-star--9" />
          <span className="pixel-star pixel-star--10" />
        </div>
      )}

      {/* Square pixel sun & moon traveling along real-time sky arc */}
      {hasSunMoon && (
        <>
          {celestial.sun.visible && (
            <svg
              className="celestial-body celestial-sun pixel-art-layer"
              viewBox="0 0 16 16"
              shapeRendering="crispEdges"
              style={{
                left: `${celestial.sun.xPercent}%`,
                top: `${celestial.sun.yPercent}%`,
                opacity: celestial.sun.opacity,
              }}
            >
              <rect x="2" y="2" width="12" height="12" fill="var(--theme-warning)" />
              <rect x="4" y="4" width="8" height="8" fill="var(--theme-accent)" />
              <rect x="5" y="5" width="4" height="4" fill="var(--theme-text)" />
            </svg>
          )}

          {celestial.moon.visible && (
            <svg
              className="celestial-body celestial-moon pixel-art-layer"
              viewBox="0 0 16 16"
              shapeRendering="crispEdges"
              style={{
                left: `${celestial.moon.xPercent}%`,
                top: `${celestial.moon.yPercent}%`,
                opacity: celestial.moon.opacity,
              }}
            >
              <rect x="2" y="2" width="12" height="12" fill="var(--theme-text)" />
              <rect x="4" y="4" width="3" height="3" fill="var(--theme-stone)" />
              <rect x="9" y="8" width="3" height="2" fill="var(--theme-stone)" />
              <rect x="5" y="10" width="2" height="2" fill="var(--theme-stone)" />
            </svg>
          )}
        </>
      )}

      {/* Blocky square clouds drifting slowly */}
      {hasClouds && (
        <div className="scenery-clouds pixel-art-layer">
          <div className="pixel-cloud pixel-cloud--1" />
          <div className="pixel-cloud pixel-cloud--2" />
          <div className="pixel-cloud pixel-cloud--3" />
          <div className="pixel-cloud pixel-cloud--4" />
        </div>
      )}

      {/* Optional ambient XP particles */}
      {scenerySet.has('particles') && (
        <div className="scenery-particles pixel-art-layer">
          <span className="xp-particle xp-particle--1" />
          <span className="xp-particle xp-particle--2" />
          <span className="xp-particle xp-particle--3" />
          <span className="xp-particle xp-particle--4" />
          <span className="xp-particle xp-particle--5" />
          <span className="xp-particle xp-particle--6" />
        </div>
      )}

      {isPixelWorld && (
        <div className="voxel-horizon pixel-art-layer">
          {/* Far parallax hills */}
          {scenerySet.has('grass-hills') && (
            <svg
              className="voxel-hills"
              viewBox="0 0 320 64"
              preserveAspectRatio="none"
              shapeRendering="crispEdges"
            >
              <rect x="0" y="34" width="88" height="30" fill="var(--theme-primary-dark)" />
              <rect x="14" y="24" width="60" height="10" fill="var(--theme-primary-dark)" />
              <rect x="14" y="24" width="60" height="4" fill="var(--theme-primary)" />
              <rect x="0" y="34" width="14" height="4" fill="var(--theme-primary)" />
              <rect x="74" y="34" width="14" height="4" fill="var(--theme-primary)" />

              <rect x="116" y="40" width="110" height="24" fill="var(--theme-primary-dark)" />
              <rect x="138" y="30" width="68" height="10" fill="var(--theme-primary-dark)" />
              <rect x="138" y="30" width="68" height="4" fill="var(--theme-primary)" />

              <rect x="236" y="28" width="84" height="36" fill="var(--theme-primary-dark)" />
              <rect x="254" y="18" width="48" height="10" fill="var(--theme-primary-dark)" />
              <rect x="254" y="18" width="48" height="4" fill="var(--theme-primary)" />
            </svg>
          )}

          {/* Floating grass island with dirt underside */}
          {scenerySet.has('floating-island') && (
            <svg
              className="voxel-prop voxel-floating-island"
              viewBox="0 0 128 76"
              shapeRendering="crispEdges"
            >
              {/* Small voxel tree on island */}
              <rect x="28" y="0" width="24" height="12" fill="var(--theme-primary-dark)" />
              <rect x="32" y="2" width="16" height="8" fill="var(--theme-primary)" />
              <rect x="37" y="12" width="6" height="6" fill="var(--theme-dirt)" />
              {/* Grass top layer */}
              <rect x="10" y="18" width="108" height="10" fill="var(--theme-primary)" />
              <rect x="10" y="26" width="108" height="3" fill="var(--theme-primary-dark)" />
              {/* Hanging pixel vines */}
              <rect x="16" y="28" width="4" height="16" fill="var(--theme-primary)" />
              <rect x="108" y="28" width="4" height="14" fill="var(--theme-primary)" />
              <rect x="92" y="28" width="4" height="10" fill="var(--theme-primary-dark)" />
              {/* Stepped dirt & stone underside */}
              <rect x="20" y="29" width="88" height="12" fill="var(--theme-dirt)" />
              <rect x="32" y="41" width="64" height="10" fill="var(--theme-dirt)" />
              <rect x="44" y="51" width="40" height="8" fill="var(--theme-stone)" />
              <rect x="54" y="59" width="20" height="6" fill="var(--theme-stone)" />
            </svg>
          )}

          {scenerySet.has('bridge') && (
            <svg className="voxel-prop voxel-bridge" viewBox="0 0 220 90" shapeRendering="crispEdges">
              <rect x="0" y="62" width="220" height="10" fill="var(--theme-stone)" />
              <rect x="44" y="18" width="12" height="72" fill="var(--theme-stone)" />
              <rect x="164" y="18" width="12" height="72" fill="var(--theme-stone)" />
              <rect x="40" y="14" width="20" height="6" fill="var(--theme-panel)" />
              <rect x="160" y="14" width="20" height="6" fill="var(--theme-panel)" />
            </svg>
          )}

          {/* Mid grass blocks with oak trees */}
          {hasTrees && (
            <>
              <div className="voxel-trees-left">
                <div className="voxel-tree">
                  <div className="voxel-tree-crown" />
                  <div className="voxel-tree-trunk" />
                </div>
                <div className="voxel-tree voxel-tree--sm">
                  <div className="voxel-tree-crown" />
                  <div className="voxel-tree-trunk" />
                </div>
              </div>
              <div className="voxel-trees-right">
                <div className="voxel-tree voxel-tree--sm">
                  <div className="voxel-tree-crown" />
                  <div className="voxel-tree-trunk" />
                </div>
                <div className="voxel-tree">
                  <div className="voxel-tree-crown" />
                  <div className="voxel-tree-trunk" />
                </div>
              </div>
            </>
          )}

          {/* Torches at left and right edges flickering at dusk and night */}
          {scenerySet.has('torches') && (
            <div
              className="voxel-torches"
              style={{ opacity: celestial.torchOpacity }}
            >
              <div className="voxel-torch voxel-torch--left">
                <span className="torch-flame" />
                <span className="torch-stick" />
              </div>
              <div className="voxel-torch voxel-torch--right">
                <span className="torch-flame" />
                <span className="torch-stick" />
              </div>
            </div>
          )}

          {scenerySet.has('crane') && (
            <svg className="voxel-prop voxel-crane" viewBox="0 0 120 120" shapeRendering="crispEdges">
              <rect x="26" y="20" width="10" height="100" fill="var(--theme-accent)" />
              <rect x="10" y="20" width="96" height="8" fill="var(--theme-accent)" />
              <rect x="90" y="28" width="3" height="32" fill="var(--theme-text)" />
              <rect x="84" y="58" width="15" height="12" fill="var(--theme-dirt)" />
            </svg>
          )}

          {scenerySet.has('solar-panels') && (
            <svg className="voxel-prop voxel-solar" viewBox="0 0 90 48" shapeRendering="crispEdges">
              <rect x="10" y="16" width="70" height="22" fill="var(--theme-sky)" />
              <rect x="10" y="16" width="70" height="3" fill="var(--theme-text)" />
              <rect x="41" y="38" width="8" height="10" fill="var(--theme-stone)" />
            </svg>
          )}

          {scenerySet.has('wind-turbines') && (
            <div className="voxel-turbines">
              <div className="voxel-turbine">
                <div className="voxel-turbine-mast" />
                <div className="voxel-turbine-rotor">
                  <span className="voxel-blade voxel-blade--1" />
                  <span className="voxel-blade voxel-blade--2" />
                  <span className="voxel-blade voxel-blade--3" />
                </div>
              </div>
            </div>
          )}

          {/* Underground strip: grass top, dirt layer, stone with coal, gold & diamond-style ores */}
          <div className="voxel-ground-strip">
            <div className="voxel-grass-layer" />
            <div className="voxel-dirt-layer" />
            {scenerySet.has('cave-ores') && (
              <svg
                className="voxel-cave-ores-svg"
                viewBox="0 0 320 28"
                preserveAspectRatio="none"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="0" width="320" height="28" fill="var(--theme-stone)" />
                {/* Subtle stone block mortar variation */}
                <rect x="0" y="14" width="64" height="14" fill="var(--theme-panel-dark)" opacity="0.45" />
                <rect x="96" y="0" width="64" height="14" fill="var(--theme-panel-dark)" opacity="0.4" />
                <rect x="192" y="14" width="64" height="14" fill="var(--theme-panel-dark)" opacity="0.45" />

                {/* Coal ore clusters */}
                <rect x="18" y="6" width="6" height="4" fill="var(--theme-text-shadow)" />
                <rect x="22" y="10" width="4" height="4" fill="var(--theme-text-shadow)" />
                <rect x="150" y="16" width="6" height="4" fill="var(--theme-text-shadow)" />
                <rect x="154" y="20" width="4" height="4" fill="var(--theme-text-shadow)" />
                <rect x="268" y="6" width="6" height="5" fill="var(--theme-text-shadow)" />

                {/* Gold ore clusters */}
                <rect x="68" y="12" width="5" height="4" fill="var(--theme-accent)" />
                <rect x="74" y="16" width="4" height="4" fill="var(--theme-accent)" />
                <rect x="210" y="6" width="5" height="4" fill="var(--theme-accent)" />
                <rect x="216" y="10" width="4" height="4" fill="var(--theme-accent)" />

                {/* Diamond-style cyan ore clusters */}
                <rect x="114" y="8" width="5" height="4" fill="var(--theme-sky)" />
                <rect x="118" y="13" width="5" height="4" fill="var(--theme-sky)" />
                <rect x="242" y="15" width="5" height="4" fill="var(--theme-sky)" />
                <rect x="247" y="18" width="4" height="4" fill="var(--theme-sky)" />
                <rect x="294" y="14" width="5" height="4" fill="var(--theme-sky)" />
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

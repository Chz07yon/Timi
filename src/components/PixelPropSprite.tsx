import type { FunnyMomentKind } from '../types/mobs';

interface PixelPropSpriteProps {
  moment: FunnyMomentKind;
}

/**
 * Original pixel-art props paired with funny moments (zero Mojang/Microsoft assets).
 */
export function PixelPropSprite({ moment }: PixelPropSpriteProps) {
  switch (moment) {
    case 'trip':
      // Cobblestone / glitch block they tripped on
      return (
        <svg viewBox="0 0 14 14" className="pixel-art-layer mob-prop-svg" shapeRendering="crispEdges">
          <rect x="2" y="4" width="10" height="8" fill="var(--theme-stone)" />
          <rect x="3" y="5" width="4" height="3" fill="var(--theme-panel)" />
          <rect x="7" y="8" width="4" height="3" fill="var(--theme-panel-dark)" />
          <rect x="4" y="2" width="3" height="2" fill="var(--theme-urgent)" />
        </svg>
      );

    case 'caffeine-rush':
      // Steaming pixel coffee/energy potion mug
      return (
        <svg viewBox="0 0 14 14" className="pixel-art-layer mob-prop-svg" shapeRendering="crispEdges">
          <rect x="4" y="1" width="2" height="2" fill="var(--theme-text)" />
          <rect x="8" y="2" width="2" height="2" fill="var(--theme-text)" />
          <rect x="3" y="5" width="7" height="7" fill="var(--theme-sky)" />
          <rect x="10" y="6" width="2" height="4" fill="var(--theme-text)" />
          <rect x="4" y="6" width="5" height="2" fill="var(--theme-dirt)" />
        </svg>
      );

    case 'trade-offer':
      // Pixel crafting bench + emerald gem
      return (
        <svg viewBox="0 0 16 14" className="pixel-art-layer mob-prop-svg" shapeRendering="crispEdges">
          <rect x="1" y="5" width="9" height="8" fill="var(--theme-dirt)" />
          <rect x="1" y="5" width="9" height="2" fill="var(--theme-accent)" />
          <rect x="3" y="8" width="2" height="3" fill="var(--theme-panel-dark)" />
          <rect x="11" y="3" width="4" height="5" fill="var(--theme-primary)" />
          <rect x="12" y="4" width="2" height="2" fill="var(--theme-text)" />
        </svg>
      );

    case 'chased':
      // Red hazard TNT-style "DEADLINE" crate
      return (
        <svg viewBox="0 0 14 14" className="pixel-art-layer mob-prop-svg" shapeRendering="crispEdges">
          <rect x="2" y="3" width="10" height="9" fill="var(--theme-urgent)" />
          <rect x="2" y="6" width="10" height="3" fill="var(--theme-text)" />
          <rect x="4" y="7" width="6" height="1" fill="var(--theme-panel-dark)" />
        </svg>
      );

    case 'confetti-jump':
      // Gold trophy + floating pixel sparkles
      return (
        <svg viewBox="0 0 14 14" className="pixel-art-layer mob-prop-svg" shapeRendering="crispEdges">
          <rect x="2" y="2" width="2" height="2" fill="var(--theme-primary)" />
          <rect x="10" y="1" width="2" height="2" fill="var(--theme-sky)" />
          <rect x="4" y="4" width="6" height="5" fill="var(--theme-accent)" />
          <rect x="6" y="9" width="2" height="2" fill="var(--theme-warning)" />
          <rect x="4" y="11" width="6" height="2" fill="var(--theme-warning)" />
        </svg>
      );

    case 'nap':
      // Glowing pixel campfire / lantern
      return (
        <svg viewBox="0 0 14 14" className="pixel-art-layer mob-prop-svg" shapeRendering="crispEdges">
          <rect x="5" y="3" width="4" height="4" fill="var(--theme-accent)" />
          <rect x="6" y="5" width="2" height="3" fill="var(--theme-warning)" />
          <rect x="2" y="9" width="10" height="3" fill="var(--theme-dirt)" />
        </svg>
      );

    case 'none':
    default:
      return null;
  }
}

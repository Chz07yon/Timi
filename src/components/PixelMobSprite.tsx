import type { MobKind } from '../types/mobs';

interface PixelMobSpriteProps {
  kind: MobKind;
  pace: 'walk' | 'run';
}

/**
 * 100% original multi-shaded geometric voxel characters & critters (zero Mojang/Microsoft assets).
 * Facing right by default (flipped via CSS when moving right-to-left).
 */
export function PixelMobSprite({ kind, pace }: PixelMobSpriteProps) {
  const animClass = `mob-svg mob-svg--${pace} mob-svg--${kind}`;

  switch (kind) {
    case 'voxel-merchant':
      // Blocky Voxel Trader with wide brimmed sun-hat, emerald tunic & folded robe sleeves
      return (
        <svg viewBox="0 0 18 24" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="4" y="0" width="10" height="3" fill="var(--theme-accent)" />
          <rect x="2" y="3" width="14" height="2" fill="var(--theme-warning)" />
          {/* Face */}
          <rect x="5" y="5" width="8" height="6" fill="var(--theme-dirt)" />
          <rect x="9" y="7" width="2" height="2" fill="var(--theme-text)" />
          <rect x="10" y="7" width="1" height="2" fill="var(--theme-primary)" />
          <rect x="11" y="8" width="2" height="3" fill="var(--theme-warning)" />
          {/* Robe & satchel */}
          <rect x="4" y="11" width="10" height="8" fill="var(--theme-sky)" />
          <rect x="5" y="12" width="6" height="4" fill="var(--theme-panel)" />
          <rect x="7" y="13" width="3" height="2" fill="var(--theme-primary)" />
          {/* Boots */}
          <rect x="5" y="19" width="3" height="5" className="mob-leg-a" fill="var(--theme-panel-dark)" />
          <rect x="10" y="19" width="3" height="5" className="mob-leg-b" fill="var(--theme-stone)" />
        </svg>
      );

    case 'voxel-bot':
      // Tall Eco-Guardian Golem with moss shoulder & glowing eyes
      return (
        <svg viewBox="0 0 20 26" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="6" y="1" width="8" height="7" fill="var(--theme-stone)" />
          <rect x="6" y="1" width="8" height="2" fill="var(--theme-primary)" />
          <rect x="8" y="4" width="2" height="2" fill="var(--theme-accent)" />
          <rect x="12" y="4" width="2" height="2" fill="var(--theme-accent)" />
          <rect x="10" y="5" width="2" height="3" fill="var(--theme-panel)" />
          {/* Broad torso + arm */}
          <rect x="3" y="8" width="14" height="9" fill="var(--theme-panel)" />
          <rect x="4" y="9" width="5" height="3" fill="var(--theme-primary-dark)" />
          <rect x="14" y="9" width="3" height="10" className="mob-leg-b" fill="var(--theme-stone)" />
          {/* Heavy legs */}
          <rect x="5" y="17" width="4" height="9" className="mob-leg-a" fill="var(--theme-stone)" />
          <rect x="11" y="17" width="4" height="9" className="mob-leg-b" fill="var(--theme-panel-dark)" />
        </svg>
      );

    case 'voxel-scout':
      // Clockwork Bone-White Scout with glowing visor & pixel bow
      return (
        <svg viewBox="0 0 18 24" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="5" y="1" width="8" height="7" fill="var(--theme-text)" />
          <rect x="8" y="4" width="2" height="2" fill="var(--theme-panel-dark)" />
          <rect x="11" y="4" width="2" height="2" fill="var(--theme-panel-dark)" />
          <rect x="6" y="8" width="6" height="8" fill="var(--theme-stone)" />
          <rect x="7" y="9" width="4" height="1" fill="var(--theme-text)" />
          <rect x="7" y="11" width="4" height="1" fill="var(--theme-text)" />
          {/* Pixel bow held forward */}
          <rect x="13" y="7" width="2" height="9" fill="var(--theme-dirt)" />
          <rect x="12" y="8" width="1" height="7" fill="var(--theme-text)" opacity="0.7" />
          {/* Legs */}
          <rect x="6" y="16" width="2" height="8" className="mob-leg-a" fill="var(--theme-text)" />
          <rect x="10" y="16" width="2" height="8" className="mob-leg-b" fill="var(--theme-panel)" />
        </svg>
      );

    case 'voxel-bee':
      // Plump striped voxel bumblebee with fluttering pixel wings
      return (
        <svg viewBox="0 0 18 16" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="5" y="1" width="5" height="3" className="mob-wing" fill="var(--theme-text)" opacity="0.85" />
          <rect x="9" y="2" width="4" height="2" className="mob-wing" fill="var(--theme-sky)" opacity="0.8" />
          <rect x="3" y="4" width="12" height="8" fill="var(--theme-accent)" />
          <rect x="5" y="4" width="2" height="8" fill="var(--theme-panel-dark)" />
          <rect x="9" y="4" width="2" height="8" fill="var(--theme-panel-dark)" />
          <rect x="13" y="6" width="2" height="2" fill="var(--theme-sky)" />
          <rect x="2" y="7" width="1" height="2" fill="var(--theme-panel-dark)" />
        </svg>
      );

    case 'voxel-chicken':
      // Original Blocky Farm Bird
      return (
        <svg viewBox="0 0 16 16" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="8" y="2" width="4" height="5" fill="var(--theme-text)" />
          <rect x="9" y="1" width="2" height="1" fill="var(--theme-urgent)" />
          <rect x="12" y="4" width="3" height="2" fill="var(--theme-accent)" />
          <rect x="11" y="6" width="2" height="2" fill="var(--theme-urgent)" />
          <rect x="10" y="3" width="1" height="1" fill="var(--theme-panel-dark)" />
          <rect x="3" y="6" width="8" height="6" fill="var(--theme-text)" />
          <rect x="4" y="7" width="5" height="3" className="mob-wing" fill="var(--theme-panel)" />
          <rect x="5" y="12" width="2" height="4" className="mob-leg-a" fill="var(--theme-warning)" />
          <rect x="8" y="12" width="2" height="4" className="mob-leg-b" fill="var(--theme-warning)" />
        </svg>
      );

    case 'voxel-sheep':
      // Original Blocky Wool Critter
      return (
        <svg viewBox="0 0 18 16" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="2" y="4" width="11" height="7" fill="var(--theme-text)" />
          <rect x="3" y="3" width="9" height="1" fill="var(--theme-text)" />
          <rect x="11" y="4" width="5" height="5" fill="var(--theme-panel)" />
          <rect x="14" y="5" width="1" height="1" fill="var(--theme-panel-dark)" />
          <rect x="3" y="11" width="2" height="5" className="mob-leg-a" fill="var(--theme-dirt)" />
          <rect x="10" y="11" width="2" height="5" className="mob-leg-b" fill="var(--theme-dirt)" />
        </svg>
      );

    case 'voxel-slime':
      // Original Translucent Lime Jelly Cube with inner core
      return (
        <svg viewBox="0 0 16 16" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="2" y="4" width="12" height="10" fill="var(--theme-primary)" opacity="0.82" />
          <rect x="4" y="6" width="8" height="6" fill="var(--theme-primary-dark)" />
          <rect x="6" y="7" width="2" height="2" fill="var(--theme-panel-dark)" />
          <rect x="10" y="7" width="2" height="2" fill="var(--theme-panel-dark)" />
          <rect x="8" y="10" width="2" height="1" fill="var(--theme-panel-dark)" />
        </svg>
      );

    case 'voxel-builder':
    default:
      // Original Blocky Hackathon Builder with teal/lime outfit & pixel pickaxe
      return (
        <svg viewBox="0 0 18 24" className={`pixel-art-layer ${animClass}`} shapeRendering="crispEdges">
          <rect x="4" y="1" width="8" height="2" fill="var(--theme-dirt)" />
          <rect x="4" y="3" width="8" height="5" fill="var(--theme-accent)" />
          <rect x="9" y="5" width="2" height="2" fill="var(--theme-sky)" />
          <rect x="4" y="8" width="8" height="8" fill="var(--theme-primary)" />
          <rect x="5" y="9" width="5" height="4" fill="var(--theme-primary-dark)" />
          {/* Pixel pickaxe held forward */}
          <rect x="12" y="9" width="4" height="2" fill="var(--theme-sky)" />
          <rect x="13" y="11" width="2" height="5" fill="var(--theme-dirt)" />
          {/* Legs */}
          <rect x="4" y="16" width="3" height="8" className="mob-leg-a" fill="var(--theme-sky)" />
          <rect x="9" y="16" width="3" height="8" className="mob-leg-b" fill="var(--theme-panel-dark)" />
        </svg>
      );
  }
}

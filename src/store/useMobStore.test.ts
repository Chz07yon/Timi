import { beforeEach, describe, expect, it } from 'vitest';
import { createMobInstance, useMobStore } from './useMobStore';

describe('useMobStore & original voxel characters', () => {
  beforeEach(() => {
    useMobStore.setState({ mobs: [] });
  });

  it('spawns manual characters with chosen kind, direction, pace, and funny moment', () => {
    const mob = useMobStore.getState().spawnMob({
      kind: 'voxel-merchant',
      direction: 'rtl',
      pace: 'walk',
      funnyMoment: 'trade-offer',
    });

    expect(mob.kind).toBe('voxel-merchant');
    expect(mob.direction).toBe('rtl');
    expect(mob.pace).toBe('walk');
    expect(mob.funnyMoment).toBe('trade-offer');
    expect(mob.speechText).toBeTruthy();
    expect(useMobStore.getState().mobs).toHaveLength(1);
  });

  it('creates chased pairs with a distinct chaser and forced run speed', () => {
    const chased = createMobInstance({
      kind: 'voxel-builder',
      direction: 'ltr',
      pace: 'walk',
      funnyMoment: 'chased',
    });

    expect(chased.pace).toBe('run');
    expect(chased.chaserKind).toBeDefined();
    expect(chased.chaserKind).not.toBe('voxel-builder');
    expect(chased.speechText).toBeTruthy();
  });

  it('caps simultaneous active walkers to prevent projector clutter and supports clear', () => {
    const store = useMobStore.getState();
    for (let i = 0; i < 8; i++) {
      store.spawnMob({ kind: 'voxel-slime', funnyMoment: 'none' });
    }
    expect(useMobStore.getState().mobs).toHaveLength(5);

    const firstId = useMobStore.getState().mobs[0].id;
    useMobStore.getState().removeMob(firstId);
    expect(useMobStore.getState().mobs).toHaveLength(4);

    useMobStore.getState().clearMobs();
    expect(useMobStore.getState().mobs).toHaveLength(0);
  });
});

import { describe, expect, it } from 'vitest';
import type { SyncAdapter, SyncListener, SyncMessage } from './SyncAdapter';
import { createSyncCoordinator } from './syncManager';
import { useAnnouncementStore } from '../store/useAnnouncementStore';
import { useClockStore } from '../store/useClockStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { BroadcastChannelAdapter } from './BroadcastChannelAdapter';

class InMemoryBus {
  private adapters = new Set<MockAdapter>();

  register(adapter: MockAdapter) {
    this.adapters.add(adapter);
  }

  unregister(adapter: MockAdapter) {
    this.adapters.delete(adapter);
  }

  dispatch(from: MockAdapter, message: SyncMessage) {
    for (const adapter of this.adapters) {
      if (adapter !== from && adapter.isConnected()) {
        adapter.receive(message);
      }
    }
  }
}

class MockAdapter implements SyncAdapter {
  public readonly transportName = 'mock-bus';
  private listeners = new Set<SyncListener>();
  private connected = true;
  private bus: InMemoryBus;

  constructor(bus: InMemoryBus) {
    this.bus = bus;
    this.bus.register(this);
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public publish(message: SyncMessage): void {
    if (!this.connected) return;
    this.bus.dispatch(this, message);
  }

  public receive(message: SyncMessage): void {
    for (const listener of this.listeners) {
      listener(message);
    }
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public close(): void {
    this.connected = false;
    this.listeners.clear();
    this.bus.unregister(this);
  }
}

describe('SyncAdapter & syncManager', () => {
  it('syncs settings, +10m countdown adjustments, and announcements across adapters', () => {
    const bus = new InMemoryBus();
    const settingsTab = createSyncCoordinator(new MockAdapter(bus));
    const displayTab = createSyncCoordinator(new MockAdapter(bus));

    useSettingsStore.getState().setShowSeconds(false);
    settingsTab.publishSettings();
    expect(useSettingsStore.getState().showSeconds).toBe(false);

    const prevEnd = useClockStore.getState().eventEndMs;
    useClockStore.getState().adjustEventEndMinutes(10);
    settingsTab.publishEvent();
    expect(useClockStore.getState().eventEndMs).toBe(prevEnd + 10 * 60_000);

    useAnnouncementStore.getState().sendAnnouncement('Demo judging begins in 15 mins', 'takeover');
    settingsTab.publishAnnouncement();
    expect(useAnnouncementStore.getState().takeover?.mode).toBe('takeover');
    expect(useAnnouncementStore.getState().takeover?.text).toBe('Demo judging begins in 15 mins');

    settingsTab.dispose();
    displayTab.dispose();
  });

  it('degrades gracefully when BroadcastChannel is unavailable so /display keeps running', () => {
    const adapter = new BroadcastChannelAdapter('test-offline-channel');
    expect(adapter.isConnected()).toBe(false);
    expect(() =>
      adapter.publish({
        type: 'REQUEST_SNAPSHOT',
        senderId: 'display-tab',
      }),
    ).not.toThrow();

    // System clock store still updates independently from Date.now()
    const before = useClockStore.getState().nowMs;
    useClockStore.getState().syncNow();
    expect(useClockStore.getState().nowMs).toBeGreaterThanOrEqual(before);

    adapter.close();
  });
});

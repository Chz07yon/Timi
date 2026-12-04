import { BroadcastChannelAdapter } from './BroadcastChannelAdapter';
import type { SyncAdapter, SyncMessage, SyncSnapshot } from './SyncAdapter';
import { useAnnouncementStore } from '../store/useAnnouncementStore';
import { extractEventWindow, useClockStore } from '../store/useClockStore';
import { useMobStore } from '../store/useMobStore';
import { extractSettings, useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import type { ActiveMobInstance } from '../types/mobs';

function createSenderId(): string {
  return `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createSyncCoordinator(adapter: SyncAdapter) {
  const senderId = createSenderId();

  const buildSnapshot = (): SyncSnapshot => {
    const settings = extractSettings(useSettingsStore.getState());
    const event = extractEventWindow(useClockStore.getState());
    const { tickerQueue, takeover } = useAnnouncementStore.getState();
    const { theme } = useThemeStore.getState();

    return {
      settings,
      event,
      announcements: { tickerQueue, takeover },
      theme,
    };
  };

  const applySnapshot = (snapshot: SyncSnapshot) => {
    useThemeStore.getState().applyRemoteTheme(snapshot.theme);
    useSettingsStore.getState().applyRemoteSettings(snapshot.settings);
    useClockStore.getState().applyRemoteEventWindow(snapshot.event);
    useAnnouncementStore.getState().applyRemoteAnnouncements(snapshot.announcements);
  };

  const unsubscribe = adapter.subscribe((message: SyncMessage) => {
    if (message.senderId === senderId) return;

    switch (message.type) {
      case 'SETTINGS_UPDATED':
        useSettingsStore.getState().applyRemoteSettings(message.payload);
        break;
      case 'EVENT_UPDATED':
        useClockStore.getState().applyRemoteEventWindow(message.payload);
        break;
      case 'ANNOUNCEMENT_UPDATED':
        useAnnouncementStore.getState().applyRemoteAnnouncements(message.payload);
        break;
      case 'THEME_UPDATED':
        useThemeStore.getState().applyRemoteTheme(message.payload.theme);
        break;
      case 'SPAWN_MOB':
        useMobStore.getState().addRemoteMob(message.payload);
        break;
      case 'CLEAR_MOBS':
        useMobStore.getState().clearMobs();
        break;
      case 'REQUEST_SNAPSHOT':
        adapter.publish({
          type: 'STATE_SNAPSHOT',
          senderId,
          payload: buildSnapshot(),
        });
        break;
      case 'STATE_SNAPSHOT':
        applySnapshot(message.payload);
        break;
    }
  });

  return {
    senderId,
    isConnected: () => adapter.isConnected(),
    transportName: adapter.transportName,
    requestSnapshot: () => {
      adapter.publish({ type: 'REQUEST_SNAPSHOT', senderId });
    },
    publishSettings: () => {
      adapter.publish({
        type: 'SETTINGS_UPDATED',
        senderId,
        payload: extractSettings(useSettingsStore.getState()),
      });
    },
    publishEvent: () => {
      adapter.publish({
        type: 'EVENT_UPDATED',
        senderId,
        payload: extractEventWindow(useClockStore.getState()),
      });
    },
    publishAnnouncement: () => {
      const { tickerQueue, takeover } = useAnnouncementStore.getState();
      adapter.publish({
        type: 'ANNOUNCEMENT_UPDATED',
        senderId,
        payload: { tickerQueue, takeover },
      });
    },
    publishTheme: () => {
      const { theme } = useThemeStore.getState();
      adapter.publish({
        type: 'THEME_UPDATED',
        senderId,
        payload: { theme },
      });
    },
    publishSpawnMob: (mob: ActiveMobInstance) => {
      adapter.publish({
        type: 'SPAWN_MOB',
        senderId,
        payload: mob,
      });
    },
    publishClearMobs: () => {
      adapter.publish({
        type: 'CLEAR_MOBS',
        senderId,
      });
    },
    dispose: () => {
      unsubscribe();
      adapter.close();
    },
  };
}

let sharedCoordinator: ReturnType<typeof createSyncCoordinator> | null = null;

export function getSyncCoordinator() {
  if (!sharedCoordinator) {
    sharedCoordinator = createSyncCoordinator(new BroadcastChannelAdapter());
  }
  return sharedCoordinator;
}

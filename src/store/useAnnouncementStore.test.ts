import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_ANNOUNCEMENT_BUNDLE, useAnnouncementStore } from './useAnnouncementStore';
import { getDefaultEventWindow, useClockStore } from './useClockStore';

describe('useAnnouncementStore kinds, icons, fade takeover & queue', () => {
  beforeEach(() => {
    useAnnouncementStore.setState(EMPTY_ANNOUNCEMENT_BUNDLE);
    const t0 = 1_700_000_000_000;
    useClockStore.setState({
      nowMs: t0,
      ...getDefaultEventWindow(t0, 24),
    });
  });

  it('queues multiple ticker announcements with kind/icon and advances in FIFO order', () => {
    const store = useAnnouncementStore.getState();
    const first = store.sendAnnouncement('Lunch served at Atrium', 'ticker', {
      kind: 'update',
      icon: 'gear',
      title: 'Food Update',
    });
    const second = store.sendAnnouncement('Check your API keys', 'ticker', {
      kind: 'warning',
      icon: 'alert',
    });

    expect(first).not.toBeNull();
    expect(first?.kind).toBe('update');
    expect(first?.icon).toBe('gear');
    expect(first?.title).toBe('Food Update');
    expect(second?.kind).toBe('warning');

    expect(useAnnouncementStore.getState().tickerQueue).toHaveLength(2);
    expect(useAnnouncementStore.getState().shiftTickerById('wrong-id')).toBe(false);
    expect(useAnnouncementStore.getState().shiftTickerById(first!.id)).toBe(true);
    expect(useAnnouncementStore.getState().tickerQueue[0].text).toBe('Check your API keys');

    useAnnouncementStore.getState().clearAnnouncement();
    expect(useAnnouncementStore.getState().tickerQueue).toHaveLength(0);
    expect(useAnnouncementStore.getState().takeover).toBeNull();
  });

  it('supports centered fade takeover with custom kind/icon without pausing the timer', () => {
    const initialEnd = useClockStore.getState().eventEndMs;
    expect(useClockStore.getState().isPaused).toBe(false);

    const spotlight = useAnnouncementStore.getState().sendAnnouncement(
      'Submissions lock in 30 minutes!',
      'takeover',
      {
        kind: 'warning',
        icon: 'bolt',
        title: 'FINAL REMINDER',
        autoCloseMs: 8000,
      },
    );

    expect(spotlight).not.toBeNull();
    expect(spotlight?.kind).toBe('warning');
    expect(spotlight?.icon).toBe('bolt');
    expect(spotlight?.title).toBe('FINAL REMINDER');
    expect(spotlight?.autoCloseMs).toBe(8000);

    // Timer must remain unpaused and unchanged while announcement is active
    expect(useClockStore.getState().isPaused).toBe(false);
    expect(useClockStore.getState().eventEndMs).toBe(initialEnd);

    expect(useAnnouncementStore.getState().clearTakeoverById('wrong-id')).toBe(false);
    expect(useAnnouncementStore.getState().clearTakeoverById(spotlight!.id)).toBe(true);
    expect(useAnnouncementStore.getState().takeover).toBeNull();
  });
});

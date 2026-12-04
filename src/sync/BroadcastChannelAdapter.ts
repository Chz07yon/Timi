import type { SyncAdapter, SyncListener, SyncMessage } from './SyncAdapter';

export const DEFAULT_SYNC_CHANNEL = 'sustain-iq-clock-sync-v1';

export class BroadcastChannelAdapter implements SyncAdapter {
  public readonly transportName = 'broadcast-channel';
  private channel: BroadcastChannel | null = null;
  private listeners = new Set<SyncListener>();
  private closed = false;

  constructor(channelName: string = DEFAULT_SYNC_CHANNEL) {
    if (typeof window !== 'undefined' && typeof window.BroadcastChannel === 'function') {
      try {
        this.channel = new window.BroadcastChannel(channelName);
        this.channel.onmessage = (event: MessageEvent<SyncMessage>) => {
          if (!event.data || typeof event.data !== 'object' || !('type' in event.data)) {
            return;
          }
          for (const listener of this.listeners) {
            listener(event.data);
          }
        };
      } catch {
        this.channel = null;
      }
    }
  }

  public isConnected(): boolean {
    return this.channel !== null && !this.closed;
  }

  public publish(message: SyncMessage): void {
    if (!this.channel || this.closed) {
      return;
    }
    try {
      this.channel.postMessage(message);
    } catch {
      // Gracefully ignore postMessage errors if channel closed; /display continues from system clock.
    }
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public close(): void {
    if (this.closed) return;
    this.closed = true;
    this.listeners.clear();
    if (this.channel) {
      try {
        this.channel.close();
      } catch {
        // Ignore close errors.
      }
      this.channel = null;
    }
  }
}

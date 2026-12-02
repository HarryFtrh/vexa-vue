import { onBeforeUnmount, onMounted, ref } from 'vue';

export interface SessionGuardOptions {
  /** Idle duration in milliseconds before locking screen (default 15 minutes). */
  idleTimeoutMs?: number;
  /** BroadcastChannel name for cross-tab logout/revoke sync. */
  channelName?: string;
  /** Called when another tab broadcasts a logout or session revoke event. */
  onRemoteLogout?: () => void;
  /** Called when the local session locks due to inactivity. */
  onIdleLock?: () => void;
}

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'] as const;

/**
 * ERP/PBF Session Guard:
 * 1. Auto-locks the UI after `idleTimeoutMs` of inactivity (CDOB / Finance compliance).
 * 2. Syncs logout / revoke-session events across all open browser tabs via BroadcastChannel.
 */
export function useSessionGuard(options: SessionGuardOptions = {}) {
  const idleTimeoutMs = options.idleTimeoutMs ?? 15 * 60 * 1000;
  const channelName = options.channelName ?? 'vexa-erp-session';
  const isLocked = ref(false);
  const lastActivityAt = ref(Date.now());

  let timer: ReturnType<typeof setTimeout> | null = null;
  let channel: BroadcastChannel | null = null;

  const resetTimer = () => {
    lastActivityAt.value = Date.now();
    if (timer) clearTimeout(timer);
    if (isLocked.value) return;
    timer = setTimeout(() => {
      isLocked.value = true;
      options.onIdleLock?.();
    }, idleTimeoutMs);
  };

  const lockNow = () => {
    if (timer) clearTimeout(timer);
    isLocked.value = true;
    channel?.postMessage({ type: 'LOCK' });
  };

  const unlock = () => {
    isLocked.value = false;
    resetTimer();
  };

  const broadcastLogout = () => {
    channel?.postMessage({ type: 'LOGOUT' });
  };

  onMounted(() => {
    if (typeof window === 'undefined') return;
    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(channelName);
      channel.onmessage = (event) => {
        if (event.data?.type === 'LOGOUT') {
          options.onRemoteLogout?.();
        } else if (event.data?.type === 'LOCK') {
          isLocked.value = true;
        }
      };
    }
  });

  onBeforeUnmount(() => {
    if (timer) clearTimeout(timer);
    if (typeof window !== 'undefined') {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, resetTimer));
    }
    channel?.close();
    channel = null;
  });

  return {
    isLocked,
    lastActivityAt,
    lockNow,
    unlock,
    broadcastLogout
  };
}

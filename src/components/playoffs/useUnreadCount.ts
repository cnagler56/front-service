'use client';

import { useEffect, useState } from 'react';
import { playoffsApi } from './playoffsApi';

/** Fired on window when notifications are read, so the header count updates straight away. */
export const NOTIFICATIONS_CHANGED = 'teamexchange-notifications-changed';

/** The player's unread notifications, checked every 30 seconds while the tab is visible. */
export function useUnreadCount(signedIn: boolean): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    const refresh = () => {
      playoffsApi.unreadNotifications()
        .then(r => setCount(r.unread))
        .catch(() => { /* signed out or offline: keep the last count */ });
    };
    refresh();
    const id = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 30_000);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(id);
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [signedIn]);

  return signedIn ? count : 0;
}

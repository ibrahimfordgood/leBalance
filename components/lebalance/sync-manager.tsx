'use client';

import * as React from 'react';
import { useTransactionStore } from '@/stores/transaction-store';

// Mounted once at the root. Triggers a background cloud sync on load (once
// local data has finished hydrating from storage) and whenever the device
// regains connectivity. Renders nothing.
export function SyncManager() {
  React.useEffect(() => {
    const sync = () => {
      void useTransactionStore.getState().syncNow();
    };

    let unsubscribeHydration: (() => void) | undefined;
    if (useTransactionStore.persist.hasHydrated()) {
      sync();
    } else {
      unsubscribeHydration = useTransactionStore.persist.onFinishHydration(sync);
    }

    const markOffline = () => useTransactionStore.setState({ syncStatus: 'offline' });

    window.addEventListener('online', sync);
    window.addEventListener('offline', markOffline);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', markOffline);
      unsubscribeHydration?.();
    };
  }, []);

  return null;
}

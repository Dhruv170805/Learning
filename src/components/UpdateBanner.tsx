'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BUILD_NUMBER } from '@/lib/version';

export async function forceRefreshApp(): Promise<void> {
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const reg of regs) {
        reg.waiting?.postMessage({ type: 'SKIP_WAITING' });
        await reg.update().catch(() => {});
      }
    }
  } catch {
    // fall through to reload
  }
  window.location.reload();
}

export function UpdateBanner() {
  const [newLabel, setNewLabel] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const checkVersion = useCallback(async () => {
    try {
      const res = await fetch('/api/version', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { buildNumber?: string; label?: string };
      if (data.buildNumber && data.buildNumber !== BUILD_NUMBER && data.buildNumber !== 'dev') {
        setNewLabel(data.label ?? 'New version');
      }
    } catch {
      // ignore offline checks
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      checkVersion();
    }, 2500);
    const interval = setInterval(checkVersion, 10 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkVersion();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [checkVersion]);

  if (!newLabel) return null;

  return (
    <div className="print:hidden mx-auto mt-4 w-full max-w-6xl pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-primary-soft)] px-4 py-2.5 text-xs backdrop-blur-md">
        <span className="font-medium text-[var(--text-primary)]">
          New update available ({newLabel}). Refresh to load the latest version.
        </span>
        <button
          type="button"
          disabled={refreshing}
          onClick={() => {
            setRefreshing(true);
            forceRefreshApp();
          }}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-medium text-[var(--accent-contrast)] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Now'}</span>
        </button>
      </div>
    </div>
  );
}

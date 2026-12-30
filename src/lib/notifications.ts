'use client';

export interface NotificationResult {
  ok: boolean;
  reason?: string;
}

export function isIosBrowserNotInstalled(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  return isIos && !isStandalone;
}

export async function requestNativeNotificationPermission(): Promise<NotificationResult> {
  if (typeof window === 'undefined') return { ok: false, reason: 'Unavailable on server.' };
  if (isIosBrowserNotInstalled()) {
    return {
      ok: false,
      reason: 'On iPhone/iPad, tap Share → Add to Home Screen first to enable OS notifications.',
    };
  }
  if (!('Notification' in window)) {
    return { ok: false, reason: 'Notifications are not supported in this browser.' };
  }
  if (Notification.permission === 'granted') {
    return { ok: true };
  }
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    return { ok: true };
  }
  return { ok: false, reason: 'Notification permission was denied in OS/browser settings.' };
}

/**
 * Fires an OS-native notification via the Service Worker (required for iOS PWA & Android Chrome),
 * falling back to the standard Notification API on desktop browsers without an active SW.
 */
export async function sendNativeNotification(
  title: string,
  body: string,
  url: string = '/speak'
): Promise<NotificationResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { ok: false, reason: 'Notifications are not supported in this browser.' };
  }
  if (Notification.permission !== 'granted') {
    return { ok: false, reason: 'Enable OS alerts first.' };
  }

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: '17cadence-reminder',
        data: { url },
      });
      return { ok: true };
    }
  } catch {
    // Fall through to standard Notification constructor
  }

  try {
    new Notification(title, {
      body,
      icon: '/icons/icon-192.png',
    });
    return { ok: true };
  } catch {
    return { ok: false, reason: 'Could not display OS notification.' };
  }
}

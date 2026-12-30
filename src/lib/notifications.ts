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

function randomTimeInRange(startHour: number, endHour: number): string {
  const totalSlots = (endHour - startHour) * 12; // 5-minute steps
  const pick = Math.floor(Math.random() * totalSlots);
  const totalMinutes = startHour * 60 + pick * 5;
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Generates randomized reminder times aligned to the daily trilingual block plan:
 * English (Morning 07:00–10:30), French (Midday 12:00–15:30), German (Evening 18:00–21:30).
 */
export function generatePlanRandomTimes(): { en: string; fr: string; de: string } {
  return {
    en: randomTimeInRange(7, 10),
    fr: randomTimeInRange(12, 15),
    de: randomTimeInRange(18, 21),
  };
}

export function buildProgressReminderBody(params: {
  blockLabel: string;
  mins: number;
  targetMinutes: number;
  checksDone: number;
  streakDays: number;
}): string {
  const { blockLabel, mins, targetMinutes, checksDone, streakDays } = params;
  const remaining = Math.max(0, targetMinutes - mins);
  const progressPart =
    remaining === 0
      ? `Goal met (${mins}/${targetMinutes} min)`
      : `${mins}/${targetMinutes} min (${remaining} min left)`;
  const drillsPart = `${checksDone}/4 drills`;
  const streakPart = streakDays > 0 ? `${streakDays}d streak` : 'Start streak today';
  return `${blockLabel} • ${progressPart} • ${drillsPart} • ${streakPart}`;
}

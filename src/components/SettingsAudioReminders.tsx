'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getVoicePrefs,
  loadVoices,
  saveVoicePrefs,
  type VoicePrefsMap,
} from '@/lib/speech';
import {
  requestNativeNotificationPermission,
  sendNativeNotification,
} from '@/lib/notifications';
import { getLocalDateString } from '@/lib/languages';
import { VOICE_GREETINGS } from '@/lib/greetings';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { useUiLang } from '@/lib/i18n';
import { RemindersCard } from '@/components/home/RemindersCard';
import { VoiceSettingsPanel } from '@/components/VoiceSettingsPanel';
import type { Language, RemindersConfig } from '@/lib/schemas';

export function SettingsAudioReminders({ compact = false }: { compact?: boolean }) {
  const { t } = useUiLang();
  const { learningLanguages } = useLearningLanguages();
  const [reminders, setReminders] = useState<RemindersConfig | null>(null);
  const [savedNotice, setSavedNotice] = useState('');
  const [voicePrefs, setVoicePrefs] = useState<VoicePrefsMap>(() => getVoicePrefs());
  const [voicesTick, setVoicesTick] = useState(0);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        loadVoices();
        setVoicesTick((tick) => tick + 1);
      };
    }

    fetch('/api/state', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.reminders) setReminders(data.reminders as RemindersConfig);
      })
      .catch(() => {});
  }, []);

  const saveReminders = async (next: RemindersConfig) => {
    setReminders(next);
    const res = await fetch('/api/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reminders: next }),
    }).catch(() => null);
    if (res?.ok) {
      setSavedNotice('Reminders saved.');
      setTimeout(() => setSavedNotice(''), 2500);
    }
  };

  const handleShuffleReminders = async () => {
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'shuffle' }),
      });
      if (!res.ok) {
        setSavedNotice('Could not shuffle plan times.');
        return;
      }
      const data = await res.json();
      const next = data.reminders as RemindersConfig;
      setReminders(next);
      setSavedNotice(`Shuffled: EN ${next.en} • FR ${next.fr} • DE ${next.de}`);
      setTimeout(() => setSavedNotice(''), 4000);
    } catch {
      setSavedNotice('Network error while shuffling plan.');
    }
  };

  const handlePreviewAlert = async () => {
    try {
      const date = getLocalDateString();
      const res = await fetch(`/api/reminders?date=${encodeURIComponent(date)}`);
      if (!res.ok) return;
      const data = await res.json();
      const payload = data.payload as { title: string; body: string; url: string };
      const sent = await sendNativeNotification(payload.title, payload.body, payload.url);
      setSavedNotice(sent.ok ? `Sent: ${payload.body}` : (sent.reason ?? 'Could not send alert.'));
      setTimeout(() => setSavedNotice(''), 4000);
    } catch {
      setSavedNotice('Network error while sending alert preview.');
    }
  };

  const handleToggleAlerts = async () => {
    if (!reminders) return;
    if (!reminders.notificationsEnabled) {
      const result = await requestNativeNotificationPermission();
      if (!result.ok) {
        setSavedNotice(result.reason ?? 'Permission denied');
        return;
      }
      await saveReminders({ ...reminders, notificationsEnabled: true });
      await sendNativeNotification(
        '17Cadence Alerts Enabled',
        'OS notifications are ready for Windows, macOS, Android, and iOS Home Screen.',
        '/'
      );
      return;
    }
    await saveReminders({ ...reminders, notificationsEnabled: false });
  };

  const updateVoicePref = (
    code: Language,
    patch: Partial<{ voiceURI: string; rate: number; pitch: number }>
  ) => {
    const next: VoicePrefsMap = {
      ...voicePrefs,
      [code]: { ...voicePrefs[code], ...patch },
    };
    setVoicePrefs(next);
    saveVoicePrefs(next);
  };

  return (
    <div className={compact ? 'space-y-6' : 'grid gap-6 lg:grid-cols-2'}>
      <RemindersCard
        reminders={reminders}
        languages={learningLanguages}
        title={t.home.reminders}
        subtitle={t.home.remindersSub}
        savedNotice={savedNotice}
        alertsOnLabel={t.home.alertsOn}
        enableAlertsLabel={t.home.enableAlerts}
        onShuffle={handleShuffleReminders}
        onPreview={handlePreviewAlert}
        onToggleAlerts={handleToggleAlerts}
        onSaveReminders={saveReminders}
        onGoalChange={(val) => {
          if (!reminders) return;
          saveReminders({ ...reminders, dailyTargetMinutes: val });
        }}
      />

      <VoiceSettingsPanel
        mounted={mounted}
        voicesTick={voicesTick}
        voicePrefs={voicePrefs}
        languages={learningLanguages}
        greetings={VOICE_GREETINGS}
        title={t.home.voiceOptions}
        subtitle={t.home.voiceSub}
        onUpdatePref={updateVoicePref}
      />
    </div>
  );
}

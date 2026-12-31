'use client';

import React, { useEffect, useState } from 'react';
import { Shuffle, Smartphone, X } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import { TimePicker } from '@/components/ui/TimePicker';
import { NumberStepper } from '@/components/ui/NumberStepper';
import type { Language, RemindersConfig } from '@/lib/schemas';

export function RemindersCard({
  reminders,
  languages,
  title,
  subtitle,
  savedNotice,
  alertsOnLabel,
  enableAlertsLabel,
  onShuffle,
  onPreview,
  onToggleAlerts,
  onSaveReminders,
  onGoalChange,
}: {
  reminders: RemindersConfig | null;
  languages: Language[];
  title: string;
  subtitle: string;
  savedNotice: string;
  alertsOnLabel: string;
  enableAlertsLabel: string;
  onShuffle: () => void;
  onPreview: () => void;
  onToggleAlerts: () => void;
  onSaveReminders: (next: RemindersConfig) => void;
  onGoalChange: (val: number) => void;
}) {
  const [showPwaTip, setShowPwaTip] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dismissed = localStorage.getItem('cadence-pwa-tip-dismissed') === '1';
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (dismissed || isStandalone) return;

    const ua = navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    const android = /android/.test(ua);
    if (!ios && !android) return;

    const t = setTimeout(() => {
      setIsIos(ios);
      setShowPwaTip(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const dismissPwaTip = () => {
    localStorage.setItem('cadence-pwa-tip-dismissed', '1');
    setShowPwaTip(false);
  };

  if (!reminders) {
    return (
      <div
        aria-hidden="true"
        className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {savedNotice || subtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Shuffle Plan</span>
          </button>
          {reminders.notificationsEnabled && (
            <button
              type="button"
              onClick={onPreview}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            >
              Preview Alert
            </button>
          )}
          <button
            type="button"
            onClick={onToggleAlerts}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
          >
            {reminders.notificationsEnabled ? alertsOnLabel : enableAlertsLabel}
          </button>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        {languages.map((code) => (
          <div key={code} className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
            <span>{LANGUAGES[code].name}</span>
            <TimePicker
              ariaLabel={`${LANGUAGES[code].name} reminder time`}
              value={reminders[code]}
              onChange={(val) => onSaveReminders({ ...reminders, [code]: val })}
            />
          </div>
        ))}
        <div className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
          <span>Goal (min)</span>
          <NumberStepper
            ariaLabel="daily goal minutes"
            value={reminders.dailyTargetMinutes}
            min={5}
            max={180}
            step={5}
            onChange={onGoalChange}
          />
        </div>
      </div>

      {showPwaTip && (
        <button
          type="button"
          onClick={dismissPwaTip}
          aria-label="Dismiss phone install tip"
          className="flex w-full items-start justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left text-xs text-[var(--text-secondary)] md:hidden"
        >
          <span className="flex items-start gap-2.5">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
            <span>
              <strong className="font-medium text-[var(--text-primary)]">Install App:</strong>{' '}
              {isIos ? (
                <>
                  Tap Share → <strong>Add to Home Screen</strong> for full-screen &amp; alerts.
                </>
              ) : (
                <>
                  Tap Menu → <strong>Install app</strong> for full-screen &amp; alerts.
                </>
              )}
            </span>
          </span>
          <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
        </button>
      )}
    </div>
  );
}

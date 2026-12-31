'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, RefreshCw } from 'lucide-react';
import { SmartPlanCard } from '@/components/SmartPlanCard';
import { ProfileSettingsForm } from '@/components/ProfileSettingsForm';
import { forceRefreshApp } from '@/components/UpdateBanner';
import { DeleteAccountControl } from '@/components/DeleteAccountControl';
import { SettingsAudioReminders } from '@/components/SettingsAudioReminders';
import { InterfaceLanguageControl } from '@/components/InterfaceLanguageControl';

export default function SettingsPage() {
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <section className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
          Studio Settings
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Manage your profile, learning languages, and daily or weekly study plan.
        </p>
      </section>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl">
        <ProfileSettingsForm />
      </div>

      <SmartPlanCard defaultOpen />

      <SettingsAudioReminders />

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)]">
        <InterfaceLanguageControl />
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)]">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Account Session</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Sign out of 17Cadence on this device.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => forceRefreshApp()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50"
          >
            <RefreshCw className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>Refresh App</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-rose-500/25 bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] space-y-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-rose-600 dark:text-rose-400">Danger Zone</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Permanently remove your study data and sign out of this device.
          </p>
        </div>
        <DeleteAccountControl />
      </section>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, LogOut, RefreshCw } from 'lucide-react';
import { SmartPlanCard } from '@/components/SmartPlanCard';
import { ProfileSettingsForm } from '@/components/ProfileSettingsForm';
import { forceRefreshApp } from '@/components/UpdateBanner';
import { DeleteAccountControl } from '@/components/DeleteAccountControl';
import { SettingsAudioReminders } from '@/components/SettingsAudioReminders';
import { InterfaceLanguageControl } from '@/components/InterfaceLanguageControl';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';

export function SettingsDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    onClose();
    router.push('/login');
    router.refresh();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Studio settings"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 touch-none bg-black/45 backdrop-blur-sm"
      />
      <aside className="cadence-slide-right relative z-10 flex h-[100dvh] max-h-[100dvh] w-full max-w-lg flex-col overscroll-contain border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-[var(--shadow-elevated)]">
        <div className="flex shrink-0 touch-none items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <div>
            <h2 className="font-editorial text-2xl font-normal leading-tight">Studio Settings</h2>
            {email && <p className="text-xs text-[var(--text-secondary)]">{email}</p>}
          </div>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Profile &amp; Languages</h3>
            <ProfileSettingsForm compact onEmailLoaded={setEmail} />
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6">
            <SmartPlanCard defaultOpen compact />
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6">
            <SettingsAudioReminders compact />
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6">
            <InterfaceLanguageControl compact />
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => forceRefreshApp()}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50"
            >
              <RefreshCw className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Check &amp; Refresh App Version</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
            <DeleteAccountControl onDeleted={onClose} />
          </div>
        </div>
      </aside>
    </div>
  );
}

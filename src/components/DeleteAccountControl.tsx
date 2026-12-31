'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, AlertCircle } from 'lucide-react';

export function DeleteAccountControl({ onDeleted }: { onDeleted?: () => void }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (confirmText !== 'DELETE' || deleting) return;
    setDeleting(true);
    setError('');

    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE' }),
      });

      if (!res.ok) {
        setError('Could not delete your account. Please try again.');
        return;
      }

      try {
        localStorage.removeItem('cadence-learner-name');
        localStorage.removeItem('cadence-voice-prefs');
        sessionStorage.removeItem('cadence-home-snapshot');
      } catch {
        // ignore storage errors
      }

      onDeleted?.();
      router.push('/login');
      router.refresh();
    } catch {
      setError('Network error while deleting account.');
    } finally {
      setDeleting(false);
    }
  };

  if (!confirmOpen) {
    return (
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-transparent px-4 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>Delete Account &amp; All Data</span>
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-rose-500/35 bg-rose-500/10 p-4">
      <div className="space-y-1 text-xs">
        <p className="font-semibold text-rose-700 dark:text-rose-300">
          This permanently deletes all your logs, cards, journals, and plans.
        </p>
        <p className="text-[var(--text-secondary)]">
          Type <strong className="font-mono-num text-[var(--text-primary)]">DELETE</strong> to confirm.
        </p>
      </div>

      <input
        type="text"
        value={confirmText}
        onChange={(e) => setConfirmText(e.target.value)}
        placeholder="Type DELETE"
        autoComplete="off"
        className="min-h-[40px] w-full rounded-lg border border-rose-500/35 bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
      />

      {error && (
        <div className="flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setConfirmOpen(false);
            setConfirmText('');
            setError('');
          }}
          className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)]"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={confirmText !== 'DELETE' || deleting}
          onClick={handleDelete}
          className="min-h-[40px] rounded-lg bg-rose-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-45"
        >
          {deleting ? 'Deleting...' : 'Confirm Delete'}
        </button>
      </div>
    </div>
  );
}

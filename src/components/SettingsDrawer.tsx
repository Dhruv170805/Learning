'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, CheckCircle2, AlertCircle, LogOut, User } from 'lucide-react';
import { DatePicker } from '@/components/ui/DatePicker';
import { SmartPlanCard } from '@/components/SmartPlanCard';
import { createClient } from '@/lib/supabase/client';
import { useLearningLanguages } from '@/lib/learningLanguages';
import type { Language } from '@/lib/schemas';

const LANGUAGE_CHOICES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
];

export function SettingsDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { setLearningLanguagesLocal } = useLearningLanguages();
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [selectedLangs, setSelectedLangs] = useState<Language[]>(['en', 'fr', 'de']);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(({ data }) => {
        const user = data?.user;
        if (!user) return;
        setEmail(user.email ?? '');
        const meta = user.user_metadata ?? {};
        if (typeof meta.full_name === 'string') setFullName(meta.full_name);
        if (typeof meta.dob === 'string') setDob(meta.dob);
        if (Array.isArray(meta.learning_languages)) {
          const valid = meta.learning_languages.filter(
            (c): c is Language => c === 'en' || c === 'fr' || c === 'de'
          );
          if (valid.length > 0) setSelectedLangs(valid);
        }
      })
      .catch(() => {});

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleLanguage = (code: Language) => {
    setSelectedLangs((prev) => {
      if (prev.includes(code)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== code);
      }
      return [...prev, code];
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanName = fullName.trim();
    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          full_name: cleanName,
          dob: dob || null,
          learning_languages: selectedLangs,
        },
      });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      setLearningLanguagesLocal(selectedLangs);
      localStorage.setItem('cadence-learner-name', cleanName);
      setMessage('Saved! Changes applied across your studio.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update settings.');
    } finally {
      setSaving(false);
    }
  };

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
        className="fixed inset-0 bg-black/45 backdrop-blur-sm"
      />
      <aside className="cadence-slide-right relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-[var(--shadow-elevated)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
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

        <div className="flex-1 overflow-y-auto px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6">
          <SmartPlanCard defaultOpen />

          <form onSubmit={handleSave} className="space-y-4 border-t border-[var(--border-subtle)] pt-6">
            <h3 className="text-sm font-semibold">Profile &amp; Languages</h3>

            <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Full Name</span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Date of Birth (Optional)</span>
              <DatePicker
                ariaLabel="Date of birth"
                value={dob}
                onChange={setDob}
                placeholder="Select date"
              />
            </div>

            <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Languages You Are Learning</span>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGE_CHOICES.map((choice) => {
                  const active = selectedLangs.includes(choice.code);
                  return (
                    <button
                      key={choice.code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleLanguage(choice.code)}
                      className={`min-h-[40px] rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] w-full rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="border-t border-[var(--border-subtle)] pt-6">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

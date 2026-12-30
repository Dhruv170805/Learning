'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle, LogOut, User } from 'lucide-react';
import { DatePicker } from '@/components/ui/DatePicker';
import { SmartPlanCard } from '@/components/SmartPlanCard';
import { createClient } from '@/lib/supabase/client';
import { useLearningLanguages } from '@/lib/learningLanguages';
import type { Language } from '@/lib/schemas';

const LANGUAGE_CHOICES: Array<{ code: Language; label: string; desc: string }> = [
  { code: 'en', label: 'English', desc: 'Speaking, IELTS & daily reading' },
  { code: 'fr', label: 'Français', desc: 'Articles, liaison & flow' },
  { code: 'de', label: 'Deutsch', desc: 'Gender, cases & clear rhythm' },
];

export default function SettingsPage() {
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
  }, []);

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
      setMessage('Profile & learning languages updated.');
      setTimeout(() => setMessage(''), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update settings.');
    } finally {
      setSaving(false);
    }
  };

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

      <SmartPlanCard defaultOpen />

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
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
        </div>

        {email && (
          <div className="text-xs text-[var(--text-secondary)]">
            Signed in as <strong className="font-medium text-[var(--text-primary)]">{email}</strong>
          </div>
        )}

        <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <span>Languages You Are Learning</span>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {LANGUAGE_CHOICES.map((choice) => {
              const active = selectedLangs.includes(choice.code);
              return (
                <button
                  key={choice.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLanguage(choice.code)}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] opacity-75 hover:opacity-100'
                  }`}
                >
                  <span
                    className={`text-sm font-semibold ${
                      active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {choice.label}
                  </span>
                  <span className="text-[11px] font-normal text-[var(--text-secondary)]">
                    {choice.desc}
                  </span>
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

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)]">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Account Session</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Sign out of 17Cadence on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </section>
    </div>
  );
}

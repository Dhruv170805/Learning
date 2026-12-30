'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, User } from 'lucide-react';
import { DatePicker } from '@/components/ui/DatePicker';
import { createClient } from '@/lib/supabase/client';
import { useLearningLanguages } from '@/lib/learningLanguages';
import type { Language } from '@/lib/schemas';

const LANGUAGE_CHOICES: Array<{ code: Language; label: string; desc: string }> = [
  { code: 'en', label: 'English', desc: 'Speaking, IELTS & reading' },
  { code: 'fr', label: 'Français', desc: 'Articles, liaison & flow' },
  { code: 'de', label: 'Deutsch', desc: 'Gender, cases & rhythm' },
];

export function ProfileSettingsForm({
  compact = false,
  onEmailLoaded,
}: {
  compact?: boolean;
  onEmailLoaded?: (email: string) => void;
}) {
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
        const userEmail = user.email ?? '';
        setEmail(userEmail);
        onEmailLoaded?.(userEmail);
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
  }, [onEmailLoaded]);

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

  return (
    <form onSubmit={handleSave} className={compact ? 'space-y-4' : 'space-y-6'}>
      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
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

      {!compact && email && (
        <div className="text-xs text-[var(--text-secondary)]">
          Signed in as <strong className="font-medium text-[var(--text-primary)]">{email}</strong>
        </div>
      )}

      <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
        <span>Languages You Are Learning</span>
        <div className={`grid ${compact ? 'grid-cols-3 gap-2' : 'gap-2.5 sm:grid-cols-3'}`}>
          {LANGUAGE_CHOICES.map((choice) => {
            const active = selectedLangs.includes(choice.code);
            return (
              <button
                key={choice.code}
                type="button"
                aria-pressed={active}
                onClick={() => toggleLanguage(choice.code)}
                className={
                  compact
                    ? `min-h-[40px] rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`
                    : `flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] opacity-75 hover:opacity-100'
                      }`
                }
              >
                <span
                  className={
                    compact
                      ? ''
                      : `text-sm font-semibold ${
                          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
                        }`
                  }
                >
                  {choice.label}
                </span>
                {!compact && (
                  <span className="text-[11px] font-normal text-[var(--text-secondary)]">
                    {choice.desc}
                  </span>
                )}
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

      <div className={compact ? '' : 'flex justify-end'}>
        <button
          type="submit"
          disabled={saving}
          className={`min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-60 ${
            compact ? 'w-full' : ''
          }`}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

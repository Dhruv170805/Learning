'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, User, Eye, EyeOff, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { DatePicker } from '@/components/ui/DatePicker';
import { Checkbox } from '@/components/ui/Checkbox';
import { VERSION_LABEL } from '@/lib/version';
import { createClient } from '@/lib/supabase/client';
import type { Language } from '@/lib/schemas';

const REMEMBER_EMAIL_KEY = 'cadence-remember-email';

const LANGUAGE_CHOICES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<Language[]>(['en', 'fr', 'de']);
  const [studyCadence, setStudyCadence] = useState<'daily' | 'weekly'>('daily');
  const [studyMinutes, setStudyMinutes] = useState(30);
  const [email, setEmail] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_EMAIL_KEY);
    if (!saved) return;
    const t = setTimeout(() => {
      setEmail(saved);
      setRememberMe(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const switchMode = (next: 'signin' | 'signup' | 'forgot') => {
    setMode(next);
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const supabase = createClient();
      const cleanEmail = email.trim();

      if (mode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        if (resetError) {
          setError(resetError.message);
          return;
        }
        setMessage('Password reset link sent. Check your email inbox.');
        return;
      }

      if (mode === 'signup') {
        const cleanName = fullName.trim();
        if (!cleanName) {
          setError('Please enter your name.');
          return;
        }
        if (selectedLanguages.length === 0) {
          setError('Select at least one language to learn.');
          return;
        }
        const { error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: cleanName,
              learning_languages: selectedLanguages,
              study_cadence: studyCadence,
              study_daily_minutes: studyMinutes,
              ...(dob ? { dob } : {}),
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        setMessage('Account created. Check your email to confirm, or sign in if confirmation is disabled.');
        setMode('signin');
        return;
      }

      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] gap-6 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] backdrop-blur-xl space-y-6 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mb-4 flex justify-center">
            <BrandLogo size={48} />
          </div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
            17Cadence
          </div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
            {mode === 'signin'
              ? 'Welcome back'
              : mode === 'signup'
                ? 'Create your studio'
                : 'Reset password'}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {mode === 'signin'
              ? 'Pick up your English, French, and German practice anywhere.'
              : mode === 'signup'
                ? 'Your private trilingual workspace—encrypted and accessible only to you.'
                : 'We’ll send a reset link straight to your inbox.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <label className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <span>Full Name</span>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name (used on certificates)"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </label>

              <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <span>Languages You Want to Learn</span>
                <div className="grid grid-cols-3 gap-2">
                  {LANGUAGE_CHOICES.map((choice) => {
                    const active = selectedLanguages.includes(choice.code);
                    return (
                      <button
                        key={choice.code}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedLanguages((prev) => {
                            if (prev.includes(choice.code)) {
                              if (prev.length === 1) return prev;
                              return prev.filter((c) => c !== choice.code);
                            }
                            return [...prev, choice.code];
                          });
                        }}
                        className={`min-h-[40px] rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <span>Your Study Goal</span>
                <div className="grid grid-cols-2 gap-2">
                  {(['daily', 'weekly'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={studyCadence === opt}
                      onClick={() => setStudyCadence(opt)}
                      className={`min-h-[38px] rounded-xl border px-2 text-xs font-medium transition-colors ${
                        studyCadence === opt
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt === 'daily' ? 'Daily (7d/wk)' : 'Weekly (5d/wk)'}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[15, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={studyMinutes === m}
                      onClick={() => setStudyMinutes(m)}
                      className={`min-h-[38px] rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                        studyMinutes === m
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <span>Date of Birth (Optional)</span>
                <DatePicker
                  ariaLabel="Date of birth"
                  value={dob}
                  onChange={setDob}
                  placeholder="Select date of birth"
                />
              </div>
            </>
          )}

          <label className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <span>Email</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)]"
              />
            </div>
          </label>

          {mode !== 'forgot' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
                <label htmlFor="auth-password">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-11 text-sm text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'signin' && (
            <Checkbox
              checked={rememberMe}
              onChange={setRememberMe}
              label="Remember my email"
            />
          )}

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
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-60"
          >
            <span>
              {loading
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="border-t border-[var(--border-subtle)] pt-6 text-center text-xs text-[var(--text-secondary)]">
          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to sign in</span>
            </button>
          ) : mode === 'signin' ? (
            <>
              New here?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-[var(--text-secondary)]">
        <span>
          © {new Date().getFullYear()} 17.Bugs Studio •{' '}
          <span className="font-mono-num">{VERSION_LABEL}</span>
        </span>
        <span aria-hidden="true">•</span>
        <Link href="/privacy" className="hover:text-[var(--text-primary)]">
          Privacy
        </Link>
        <Link href="/terms" className="hover:text-[var(--text-primary)]">
          Terms
        </Link>
        <Link href="/cookies" className="hover:text-[var(--text-primary)]">
          Cookies
        </Link>
      </footer>
    </div>
  );
}

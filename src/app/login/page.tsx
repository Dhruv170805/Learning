'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, User, Calendar, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === 'signup') {
        const cleanName = fullName.trim();
        if (!cleanName) {
          setError('Please enter your name.');
          return;
        }
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: cleanName,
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
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        router.push('/');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-4 py-8 gap-6">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-[var(--shadow-elevated)] backdrop-blur-xl space-y-6">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <BrandLogo size={48} />
          </div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
            17Cadence
          </div>
          <h1 className="font-editorial text-4xl font-normal tracking-[-0.01em]">
            {mode === 'signin' ? 'Welcome back' : 'Create your studio'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {mode === 'signin'
              ? 'Sign in to sync your English, French, and German progress across devices.'
              : 'Private account locked to you with Supabase Row-Level Security.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <span>Full Name</span>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name (used on certificates)"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </label>

              <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <span>Date of Birth (Optional)</span>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </label>
            </>
          )}

          <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <span>Email</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)]"
              />
            </div>
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <span>Password</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)]"
              />
            </div>
          </label>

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
            <span>{loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--text-secondary)]">
          {mode === 'signin' ? (
            <>
              New here?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                  setMessage('');
                }}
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
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setMessage('');
                }}
                className="font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>

      <footer className="text-center text-xs text-[var(--text-secondary)]">
        © {new Date().getFullYear()} 17.Bugs Studio
      </footer>
    </div>
  );
}

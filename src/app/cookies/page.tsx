import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Cookies & Local Storage — 17Cadence',
};

export default function CookiesPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--accent-primary)]">
          Legal • 17Cadence
        </p>
        <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
          Cookies &amp; Local Storage
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Effective date: December 31, 2026 • Last updated: December 31, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">1. Essential Authentication Cookies</h2>
          <p>
            17Cadence uses strictly necessary Supabase session cookies (<code>SameSite=Lax</code>,{' '}
            <code>Secure</code> over HTTPS) solely to keep you signed in and protect your private
            API requests. We do not use advertising cookies or cross-site trackers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Browser Local Storage</h2>
          <p>We store a small set of preference keys locally on your device:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><code>cadence-theme</code> — Your light or dark mode preference.</li>
            <li><code>cadence-ui-lang</code> — Interface language (EN / FR / DE).</li>
            <li><code>cadence-voice-prefs</code> — Selected voice, speed, and pitch.</li>
            <li><code>cadence-remember-email</code> — Optional remembered sign-in email.</li>
            <li><code>cadence-learner-name</code> — Cached name for certificate previews.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">3. Offline PWA Cache</h2>
          <p>
            When installed as a Progressive Web App, our Service Worker caches app shell pages so
            17Cadence opens reliably even on weak or offline connections.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">4. Managing Cookies</h2>
          <p>
            You can clear cookies and site storage anytime from your browser settings. Clearing
            essential session cookies will sign you out of your studio.
          </p>
        </section>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-wrap gap-4 text-xs">
        <Link href="/privacy" className="text-[var(--accent-primary)] hover:underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="text-[var(--accent-primary)] hover:underline">
          Terms of Service
        </Link>
        <Link href="/" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          Back to Studio
        </Link>
      </div>
    </div>
  );
}

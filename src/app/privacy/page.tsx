import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy — 17Cadence',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--accent-primary)]">
          Legal • 17Cadence
        </p>
        <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
          Privacy Policy
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Effective date: December 31, 2026 • Last updated: December 31, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">1. What We Collect</h2>
          <p>
            When you create a 17Cadence account, we store your email address, optional full name,
            optional date of birth, and your selected learning languages in Supabase Authentication.
            Your daily logs, journal entries, SRS cards, bridge comparisons, speaking transcripts,
            and study plan settings are stored under your private user ID.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Microphone &amp; Audio</h2>
          <p>
            Speaking and IELTS practice recordings are processed directly inside your browser for
            local playback and optional speech-to-text transcripts. Raw audio recordings are never
            uploaded to our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">3. Data Protection &amp; Access</h2>
          <p>
            Every database table is scoped by user ID and protected with Supabase Row-Level Security
            (RLS). API requests verify your session server-side before returning or updating data.
            We do not sell, rent, or share your personal data with advertisers or data brokers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">4. Third-Party Services</h2>
          <p>
            17Cadence fetches optional educational content from public sources (free dictionary
            APIs, LanguageTool grammar check, MyMemory translation, public news RSS feeds, and
            privacy-enhanced YouTube embeds via <code>youtube-nocookie.com</code>). These providers
            operate under their own privacy policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">5. Your Controls</h2>
          <p>
            You can export a complete JSON backup of your data anytime from{' '}
            <Link href="/settings" className="font-medium text-[var(--accent-primary)] hover:underline">
              Settings
            </Link>{' '}
            or the footer backup link. To request permanent account deletion, remove your user
            from Supabase Authentication or contact the studio administrator.
          </p>
        </section>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-wrap gap-4 text-xs">
        <Link href="/terms" className="text-[var(--accent-primary)] hover:underline">
          Terms of Service
        </Link>
        <Link href="/cookies" className="text-[var(--accent-primary)] hover:underline">
          Cookies Policy
        </Link>
        <Link href="/" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          Back to Studio
        </Link>
      </div>
    </div>
  );
}

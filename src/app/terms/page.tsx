import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service — 17Cadence',
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--accent-primary)]">
          Legal • 17Cadence
        </p>
        <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
          Terms of Service
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Effective date: December 31, 2026 • Last updated: December 31, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">1. Purpose of Service</h2>
          <p>
            17Cadence is a personal language-learning studio built by 17.Bugs Studio for daily
            practice in English, French, and German.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Account Responsibility</h2>
          <p>
            You are responsible for keeping your sign-in credentials secure and for the accuracy of
            content you save inside your private workspace.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">3. Practice Metrics &amp; IELTS Disclaimer</h2>
          <p>
            All IELTS prompts, reading/listening quizzes, speaking pacing stats, and self-check
            rubrics are original practice aids only. 17Cadence is not affiliated with British
            Council, IDP, or Cambridge Assessment English, and does not issue official IELTS band
            scores or accredited certificates.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">4. External Links &amp; Media</h2>
          <p>
            News headlines, dictionary results, translations, and YouTube lessons link to or embed
            content owned by their respective publishers and creators. We do not claim ownership of
            third-party media.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">5. Availability</h2>
          <p>
            17Cadence is provided &ldquo;as is&rdquo; without warranties of uninterrupted uptime.
            Features and third-party public API integrations may evolve over time.
          </p>
        </section>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-6 flex flex-wrap gap-4 text-xs">
        <Link href="/privacy" className="text-[var(--accent-primary)] hover:underline">
          Privacy Policy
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

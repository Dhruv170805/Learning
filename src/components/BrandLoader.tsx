'use client';

import React from 'react';
import { BrandLogo } from './BrandLogo';

export function BrandLoader({ label = 'Loading your studio...' }: { label?: string }) {
  return (
    <div className="space-y-8" role="status" aria-live="polite" aria-label={label}>
      {/* Animated Brand Mark */}
      <div className="flex flex-col items-center justify-center gap-3 py-6">
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="cadence-ring-pulse absolute h-16 w-16 rounded-2xl border border-[var(--accent-primary)]/50"
          />
          <div className="cadence-logo-breathe relative rounded-2xl shadow-[var(--shadow-cta)]">
            <BrandLogo size={52} />
          </div>
        </div>
        <span className="text-xs font-medium tracking-wide text-[var(--text-secondary)]">
          {label}
        </span>
      </div>

      {/* Layout-Matched Skeleton Grid (Zero Resize / CLS) */}
      <div className="grid grid-cols-2 gap-6 border-y border-[var(--border-subtle)] py-6 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[var(--border-subtle)]">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="space-y-2 md:px-6 first:md:pl-0 last:md:pr-0">
            <div className="h-3 w-20 animate-pulse rounded bg-[var(--bg-elevated)]" />
            <div className="h-8 w-16 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
            <div className="h-3 w-24 animate-pulse rounded bg-[var(--bg-elevated)]" />
          </div>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 h-72 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
        <div className="lg:col-span-5 h-72 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      </div>
    </div>
  );
}

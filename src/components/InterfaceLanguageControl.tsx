'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { useUiLang } from '@/lib/i18n';
import type { Language } from '@/lib/schemas';

const OPTIONS: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
];

export function InterfaceLanguageControl({ compact = false }: { compact?: boolean }) {
  const { uiLang, setUiLang } = useUiLang();

  return (
    <div
      className={
        compact
          ? 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
          : 'flex flex-wrap items-center justify-between gap-3'
      }
    >
      <div className="space-y-0.5 min-w-0">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Interface Language
          </h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Navigation labels &amp; greetings. Lesson language stays per page.
        </p>
      </div>

      <div
        role="group"
        aria-label="Interface language"
        className="inline-flex shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 text-xs font-medium"
      >
        {OPTIONS.map((option) => (
          <button
            key={option.code}
            type="button"
            onClick={() => setUiLang(option.code)}
            aria-pressed={uiLang === option.code}
            className={`min-h-[34px] rounded-lg px-3 py-1.5 transition-colors ${
              uiLang === option.code
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

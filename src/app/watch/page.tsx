'use client';

import React, { useState } from 'react';
import { LANGUAGES } from '@/lib/languages';
import { VideoLessonsSection } from '@/components/VideoLessonsSection';
import type { Language } from '@/lib/schemas';

export default function WatchPage() {
  const [lang, setLang] = useState<Language>('en');

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
            Watch &amp; Listen
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Free official YouTube lessons for English, French, and German. Turn on captions and shadow along.
          </p>
        </div>

        <div className="flex items-center gap-5 self-start sm:self-end">
          {(['en', 'fr', 'de'] as Language[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`border-b-2 pb-1.5 text-sm font-medium transition-colors ${
                lang === code
                  ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {LANGUAGES[code].name}
            </button>
          ))}
        </div>
      </section>

      <VideoLessonsSection lang={lang} standalone />
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { LANGUAGES } from '@/lib/languages';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { VideoLessonsSection } from '@/components/VideoLessonsSection';
import { SectionTabs } from '@/components/SectionTabs';
import type { Language } from '@/lib/schemas';

export default function WatchPage() {
  const { learningLanguages } = useLearningLanguages();
  const [selected, setSelected] = useState<Language>('en');
  const lang = learningLanguages.includes(selected) ? selected : learningLanguages[0];

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
            Watch &amp; Listen
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Free official YouTube lessons tailored to your languages. Turn on captions and shadow along.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <SectionTabs
            items={[
              { href: '/learn', label: 'Lessons' },
              { href: '/watch', label: 'Watch' },
              { href: '/news', label: 'Read' },
            ]}
          />
          <div className="flex items-center gap-5">
            {learningLanguages.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setSelected(code)}
                className={`border-b-2 pb-1 text-sm font-medium transition-colors ${
                  lang === code
                    ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {LANGUAGES[code].name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <VideoLessonsSection lang={lang} standalone />
    </div>
  );
}

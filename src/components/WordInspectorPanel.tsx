'use client';

import React from 'react';
import { Plus, Volume2, X } from 'lucide-react';
import { speakText } from '@/lib/speech';
import type { Gender, Language } from '@/lib/schemas';

export interface InspectedWord {
  token: string;
  meaning: string;
  partOfSpeech: string;
  gender: Gender;
  clarityNote: string;
  example: string;
  loading: boolean;
}

interface WordInspectorPanelProps {
  inspected: InspectedWord;
  lang: Language;
  onClose: () => void;
  onSave: () => void;
}

export function WordInspectorPanel({
  inspected,
  lang,
  onClose,
  onSave,
}: WordInspectorPanelProps) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold">
              {inspected.gender !== 'none'
                ? `${inspected.gender} ${inspected.token}`
                : inspected.token}
            </h2>
            {inspected.partOfSpeech && (
              <span className="text-xs text-[var(--text-secondary)]">
                ({inspected.partOfSpeech})
              </span>
            )}
            <button
              type="button"
              onClick={() => speakText(inspected.token, lang, 0.85)}
              aria-label="Hear word"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-1 text-sm">
            {inspected.loading
              ? 'Looking up live dictionary...'
              : inspected.meaning ||
                `No dictionary entry found for "${inspected.token}". You can still save it to Thought Cards.`}
          </p>
          {inspected.clarityNote && (
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              <strong>Clarity:</strong> {inspected.clarityNote}
            </p>
          )}
          {inspected.example && (
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              <strong>Example:</strong> {inspected.example}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close word inspector"
          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-contrast)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Save to Thought Cards</span>
        </button>
      </div>
    </section>
  );
}

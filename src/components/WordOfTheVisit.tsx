'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Volume2, RefreshCw, Plus, CheckCircle2, BookOpen } from 'lucide-react';
import { STARTER_CARDS } from '@/lib/seed';
import { LANGUAGES } from '@/lib/languages';
import { speakText } from '@/lib/speech';
import type { Language } from '@/lib/schemas';

export function WordOfTheVisit({
  learningLanguages,
}: {
  learningLanguages: Language[];
}) {
  const pool = useMemo(
    () =>
      STARTER_CARDS.filter(
        (c) => learningLanguages.includes(c.lang) && !c.targetPhrase.includes('...')
      ),
    [learningLanguages]
  );

  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);

  // Pick a fresh random word on every visit/mount
  useEffect(() => {
    if (pool.length === 0) return;
    const pick = Math.floor(Math.random() * pool.length);
    const t = setTimeout(() => {
      setIndex(pick);
      setSaved(false);
    }, 0);
    return () => clearTimeout(t);
  }, [pool.length]);

  const card = pool[index % Math.max(1, pool.length)];
  if (!card) return null;

  const phraseDisplay =
    card.gender !== 'none' ? `${card.gender} ${card.targetPhrase}` : card.targetPhrase;

  const handleNext = () => {
    if (pool.length <= 1) return;
    let next = Math.floor(Math.random() * pool.length);
    if (next === index) next = (index + 1) % pool.length;
    setIndex(next);
    setSaved(false);
  };

  const handleSave = async () => {
    const res = await fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang: card.lang,
        conceptLabel: card.conceptLabel,
        conceptCategory: card.conceptCategory,
        targetPhrase: card.targetPhrase,
        gender: card.gender,
        clarityTip: card.clarityTip,
        exampleSentence: card.exampleSentence,
      }),
    }).catch(() => null);
    if (res?.ok) setSaved(true);
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)]">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>New Word for This Visit • {LANGUAGES[card.lang].name}</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-editorial text-3xl font-normal leading-tight text-[var(--text-primary)]">
              {phraseDisplay}
            </h2>
            <span className="text-sm text-[var(--text-secondary)]">
              — {card.conceptLabel}
            </span>
          </div>

          {card.exampleSentence && (
            <p className="text-sm italic text-[var(--text-secondary)]">
              &ldquo;{card.exampleSentence}&rdquo;
            </p>
          )}
          {card.clarityTip && (
            <p className="text-xs text-[var(--text-secondary)]">
              <strong className="font-medium text-[var(--text-primary)]">Tip:</strong>{' '}
              {card.clarityTip}
            </p>
          )}
        </div>

        <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center shrink-0">
          <button
            type="button"
            onClick={() => speakText(card.targetPhrase, card.lang, 0.9)}
            aria-label="Listen to word"
            title="Listen"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50"
          >
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
            <span>Listen</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="New random word"
            title="Show another word"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            <span>Next</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saved}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-70"
          >
            {saved ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

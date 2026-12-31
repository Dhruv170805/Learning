'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Volume2, Eye, Plus, RefreshCw, CheckCircle2 } from 'lucide-react';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { INNER_NARRATION_PROMPTS } from '@/lib/seed';
import { speakText } from '@/lib/speech';
import { Select } from '@/components/ui/Select';
import { SectionTabs } from '@/components/SectionTabs';
import type { Gender, Language } from '@/lib/schemas';

interface SrsCardRow {
  id: number;
  lang: Language;
  concept_label: string;
  target_phrase: string;
  gender: Gender;
  clarity_tip: string;
  example_sentence: string;
}

export default function ThinkTrainerPage() {
  const { learningLanguages } = useLearningLanguages();
  const [selectedLang, setLang] = useState<Language>('en');
  const lang = learningLanguages.includes(selectedLang) ? selectedLang : learningLanguages[0];
  const [cards, setCards] = useState<SrsCardRow[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [narrationIdx, setNarrationIdx] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [conceptLabel, setConceptLabel] = useState('');
  const [targetPhrase, setTargetPhrase] = useState('');
  const [gender, setGender] = useState<Gender>('none');
  const [clarityTip, setClarityTip] = useState('');
  const [notice, setNotice] = useState('');

  const loadCards = useCallback(async (selectedLang: Language) => {
    const res = await fetch(`/api/cards?lang=${selectedLang}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setCards(data.cards ?? []);
      setIndex(0);
      setRevealed(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const initial: Language = d?.resumeState?.lastLang || 'en';
        setLang(initial);
        loadCards(initial);
      })
      .catch(() => loadCards('en'));
  }, [loadCards]);

  const handleLangChange = (nextLang: Language) => {
    setLang(nextLang);
    loadCards(nextLang);
  };

  const activeCard = cards[index % Math.max(1, cards.length)];
  const narrationPrompts = INNER_NARRATION_PROMPTS[lang];
  const activeNarration = narrationPrompts[narrationIdx % narrationPrompts.length];

  const handleReview = async (quality: number) => {
    if (!activeCard) return;
    await fetch('/api/cards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: activeCard.id, quality }),
    });
    await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: getLocalDateString(),
        lang,
        addSeconds: 20,
        thoughtDone: true,
      }),
    });
    setRevealed(false);
    setIndex((i) => (i + 1) % Math.max(1, cards.length));
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptLabel.trim() || !targetPhrase.trim()) return;
    const res = await fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang,
        conceptLabel: conceptLabel.trim(),
        targetPhrase: targetPhrase.trim(),
        gender,
        clarityTip: clarityTip.trim(),
      }),
    });
    if (res.ok) {
      setConceptLabel('');
      setTargetPhrase('');
      setClarityTip('');
      setShowAdd(false);
      setNotice('Card added.');
      setTimeout(() => setNotice(''), 2000);
      await loadCards(lang);
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Thought Language</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Build direct recall—link ideas to sound without translating.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <SectionTabs
            items={[
              { href: '/think', label: 'Cards' },
              { href: '/bridge', label: 'Bridge' },
            ]}
          />
          <div className="flex items-center gap-5">
            {learningLanguages.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLangChange(code)}
                className={`border-b-2 pb-1 text-sm font-medium transition-colors ${
                  lang === code
                    ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {LANGUAGES[code].name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>
        </div>
      </section>

      {notice && (
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddCard}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 backdrop-blur-xl space-y-4"
        >
          <h2 className="text-sm font-semibold">New Thought Card ({LANGUAGES[lang].name})</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={conceptLabel}
              onChange={(e) => setConceptLabel(e.target.value)}
              placeholder="Concept / situation"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={targetPhrase}
              onChange={(e) => setTargetPhrase(e.target.value)}
              placeholder="Target phrase"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
            />
            <Select
              ariaLabel="Grammatical gender article"
              value={gender}
              onChange={(val) => setGender(val as Gender)}
              options={[
                { value: 'none', label: 'No article' },
                { value: 'le', label: 'le' },
                { value: 'la', label: 'la' },
                { value: 'der', label: 'der' },
                { value: 'die', label: 'die' },
                { value: 'das', label: 'das' },
              ]}
            />
            <input
              type="text"
              value={clarityTip}
              onChange={(e) => setClarityTip(e.target.value)}
              placeholder="Clarity note (optional)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowAdd(false)} className="text-xs text-[var(--text-secondary)]">
              Cancel
            </button>
            <button type="submit" className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]">
              Save
            </button>
          </div>
        </form>
      )}

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 backdrop-blur-xl flex flex-col justify-between min-h-[260px]">
          {activeCard ? (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Concept {index + 1} of {cards.length}</span>
                  {activeCard.gender !== 'none' && <span className="font-semibold">{activeCard.gender}</span>}
                </div>

                <h2 className="text-2xl font-medium">{activeCard.concept_label}</h2>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(activeCard.target_phrase, lang, 0.9)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Hear</span>
                  </button>
                  {!revealed && (
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Reveal</span>
                    </button>
                  )}
                </div>

                {revealed && (
                  <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
                    <div className="text-lg font-semibold">{activeCard.target_phrase}</div>
                    {activeCard.clarity_tip && (
                      <p className="text-xs text-[var(--text-secondary)]">{activeCard.clarity_tip}</p>
                    )}
                    {activeCard.example_sentence && (
                      <p className="text-xs text-[var(--text-secondary)]">{activeCard.example_sentence}</p>
                    )}
                  </div>
                )}
              </div>

              {revealed && (
                <div className="mt-6 grid grid-cols-4 gap-2 border-t border-[var(--border-subtle)] pt-4">
                  {[
                    { q: 1, label: 'Forgot' },
                    { q: 3, label: 'Hard' },
                    { q: 4, label: 'Clear' },
                    { q: 5, label: 'Instant' },
                  ].map((btn) => (
                    <button
                      key={btn.q}
                      type="button"
                      onClick={() => handleReview(btn.q)}
                      className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] py-2 text-xs font-medium hover:bg-[var(--bg-elevated)]"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-sm text-[var(--text-secondary)]">No cards yet.</div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 backdrop-blur-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                30-Second Inner Narration
              </span>
              <button
                type="button"
                onClick={() => setNarrationIdx((i) => i + 1)}
                aria-label="Next narration prompt"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xl font-medium leading-snug">{activeNarration}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Explain around missing words using simple {LANGUAGES[lang].name}. Never switch back to translate.
            </p>
          </div>

          <button
            type="button"
            onClick={() => speakText(activeNarration, lang, 0.95)}
            className="mt-6 self-start inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium"
          >
            <Volume2 className="h-4 w-4" />
            <span>Listen</span>
          </button>
        </div>
      </section>
    </div>
  );
}

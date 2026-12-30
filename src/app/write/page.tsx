'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Copy, Volume2, CheckCircle2, AlertCircle, CheckCheck } from 'lucide-react';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { speakText } from '@/lib/speech';
import type { JournalDraft, Language } from '@/lib/schemas';

interface GrammarMatch {
  message: string;
  snippet: string;
  suggestions: string[];
}

interface JournalEntryRow {
  id: number;
  date: string;
  lang: Language;
  line_happened: string;
  corrected_text: string;
}

const EMPTY_DRAFT: JournalDraft = {
  lineHappened: '',
  lineFelt: '',
  lineLearned: '',
  lineOpinion: '',
  lineTomorrow: '',
};

export default function WriteStudioPage() {
  const { learningLanguages } = useLearningLanguages();
  const [selectedLang, setLang] = useState<Language>('en');
  const lang = learningLanguages.includes(selectedLang) ? selectedLang : learningLanguages[0];
  const [draft, setDraft] = useState<JournalDraft>(EMPTY_DRAFT);
  const [draftsByLang, setDraftsByLang] = useState<Record<Language, JournalDraft>>({
    en: EMPTY_DRAFT,
    fr: EMPTY_DRAFT,
    de: EMPTY_DRAFT,
  });
  const [matches, setMatches] = useState<GrammarMatch[]>([]);
  const [checkMsg, setCheckMsg] = useState('');
  const [checking, setChecking] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [entries, setEntries] = useState<JournalEntryRow[]>([]);
  const saveDraftTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadEntries = async () => {
    const res = await fetch('/api/journal', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries ?? []);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/journal', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setEntries(data.entries ?? []);
      })
      .catch(() => {});

    fetch('/api/state', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.journalDrafts) {
          setDraftsByLang(d.journalDrafts);
          const initialLang: Language = d?.resumeState?.lastLang || 'en';
          setLang(initialLang);
          setDraft(d.journalDrafts[initialLang] || EMPTY_DRAFT);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleLangSwitch = (nextLang: Language) => {
    setLang(nextLang);
    setDraft(draftsByLang[nextLang] || EMPTY_DRAFT);
    setMatches([]);
    setCheckMsg('');
  };

  const updateDraftField = (field: keyof JournalDraft, value: string) => {
    const nextDraft = { ...draft, [field]: value };
    setDraft(nextDraft);
    setDraftsByLang((prev) => ({ ...prev, [lang]: nextDraft }));

    if (saveDraftTimeout.current) clearTimeout(saveDraftTimeout.current);
    saveDraftTimeout.current = setTimeout(() => {
      fetch('/api/state', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ journalDraft: { lang, draft: nextDraft } }),
      }).catch(() => {});
    }, 500);
  };

  const combinedText = [
    draft.lineHappened,
    draft.lineFelt,
    draft.lineLearned,
    draft.lineOpinion,
    draft.lineTomorrow,
  ]
    .filter((s) => s.trim().length > 0)
    .join(' ');

  const handleCheckGrammar = async () => {
    if (!combinedText.trim()) return;
    setChecking(true);
    setCheckMsg('');
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, text: combinedText }),
      });
      const data = await res.json();
      setMatches(data.matches ?? []);
      if (data.message) {
        setCheckMsg(data.message);
      } else if ((data.matches ?? []).length === 0) {
        setCheckMsg('Looks clean.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleCopyAiPrompt = async () => {
    const prompt = `Correct my ${LANGUAGES[lang].name} 5-sentence journal so it sounds natural and clear. Briefly explain only the top 2 improvements:\n\n${combinedText}`;
    await navigator.clipboard.writeText(prompt);
    setSavedMsg('Copied AI prompt.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleSaveJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.lineHappened.trim()) return;

    const res = await fetch('/api/journal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: getLocalDateString(),
        lang,
        ...draft,
        correctedText: combinedText,
      }),
    });

    if (res.ok) {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getLocalDateString(),
          lang,
          addSeconds: 180,
          writingDone: true,
        }),
      });
      setDraft(EMPTY_DRAFT);
      setDraftsByLang((prev) => ({ ...prev, [lang]: EMPTY_DRAFT }));
      setMatches([]);
      setSavedMsg('Saved.');
      setTimeout(() => setSavedMsg(''), 2500);
      await loadEntries();
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Daily Journal</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Five short lines a day. Drafts save as you write.
          </p>
        </div>
        <div className="flex items-center gap-5">
          {learningLanguages.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => handleLangSwitch(code)}
              className={`border-b-2 pb-1 text-sm font-medium transition-colors ${
                lang === code
                  ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {LANGUAGES[code].name}
            </button>
          ))}
        </div>
      </section>

      <form
        onSubmit={handleSaveJournal}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 backdrop-blur-xl space-y-4"
      >
        {[
          { key: 'lineHappened' as const, label: '1. What happened today', required: true },
          { key: 'lineFelt' as const, label: '2. How I felt', required: false },
          { key: 'lineLearned' as const, label: '3. One thing I learned', required: false },
          { key: 'lineOpinion' as const, label: '4. One opinion', required: false },
          { key: 'lineTomorrow' as const, label: '5. One plan for tomorrow', required: false },
        ].map((f) => (
          <label key={f.key} className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">{f.label}</span>
            <input
              type="text"
              required={f.required}
              value={draft[f.key]}
              onChange={(e) => updateDraftField(f.key, e.target.value)}
              placeholder={`Write in ${LANGUAGES[lang].name}...`}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-3.5 py-2.5 text-sm transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
          </label>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCheckGrammar}
              disabled={checking || !combinedText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>{checking ? 'Checking...' : 'Check Grammar'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyAiPrompt}
              disabled={!combinedText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy AI Prompt</span>
            </button>
            <button
              type="button"
              onClick={() => speakText(combinedText, lang, 0.9)}
              disabled={!combinedText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Read Aloud</span>
            </button>
          </div>

          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
          >
            Save Entry
          </button>
        </div>

        {savedMsg && (
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}

        {(checkMsg || matches.length > 0) && (
          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
            {checkMsg && <div className="text-xs font-medium">{checkMsg}</div>}
            {matches.map((m, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs">
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">&ldquo;{m.snippet}&rdquo;</span> — {m.message}
                  {m.suggestions.length > 0 && (
                    <span className="ml-1 text-[var(--text-secondary)]">
                      (Try: {m.suggestions.join(', ')})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </form>

      {entries.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Past Entries</h2>
          <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 backdrop-blur-xl">
            {entries.slice(0, 6).map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-4 py-4 text-sm">
                <div className="space-y-1">
                  <div className="text-xs text-[var(--text-secondary)]">
                    {LANGUAGES[entry.lang].name} • {entry.date}
                  </div>
                  <p>{entry.corrected_text || entry.line_happened}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(entry.corrected_text || entry.line_happened, entry.lang, 0.9)}
                  aria-label="Listen to entry"
                  className="shrink-0 p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

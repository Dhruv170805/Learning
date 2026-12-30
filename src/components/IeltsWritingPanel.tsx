'use client';

import React, { useState } from 'react';
import { CheckCircle2, Copy, CheckCheck, AlertCircle } from 'lucide-react';
import {
  countWords,
  evaluateWritingTarget,
  IELTS_WRITING_PROMPTS,
} from '@/lib/ielts';
import { getLocalDateString } from '@/lib/languages';

interface GrammarMatch {
  message: string;
  snippet: string;
  suggestions: string[];
}

export function IeltsWritingPanel() {
  const [writingIdx, setWritingIdx] = useState(0);
  const [essay, setEssay] = useState('');
  const [checking, setChecking] = useState(false);
  const [savingWrite, setSavingWrite] = useState(false);
  const [matches, setMatches] = useState<GrammarMatch[]>([]);
  const [checkMsg, setCheckMsg] = useState('');
  const [writeNotice, setWriteNotice] = useState('');

  const activeWritePrompt = IELTS_WRITING_PROMPTS[writingIdx % IELTS_WRITING_PROMPTS.length];
  const essayWords = countWords(essay);
  const essayTarget = evaluateWritingTarget(essayWords, activeWritePrompt.minWords);

  const checkEssayGrammar = async () => {
    if (!essay.trim()) return;
    setChecking(true);
    setCheckMsg('');
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: 'en', text: essay.trim() }),
      });
      const data = await res.json();
      setMatches(data.matches ?? []);
      setCheckMsg(
        data.message || ((data.matches ?? []).length === 0 ? 'Looks clean!' : '')
      );
    } finally {
      setChecking(false);
    }
  };

  const copyAiFeedbackPrompt = async () => {
    const prompt = `Evaluate this original IELTS ${activeWritePrompt.task.toUpperCase()} response on Task Response, Coherence & Cohesion, Lexical Resource, and Grammatical Range. Do not claim an official score—list 3 concrete improvements and a clearer rewrite:\n\nPrompt: ${activeWritePrompt.prompt}\n\nResponse:\n${essay}`;
    try {
      await navigator.clipboard.writeText(prompt);
      setWriteNotice('AI feedback prompt copied.');
    } catch {
      setWriteNotice('Clipboard access blocked. Copy manually if needed.');
    }
    setTimeout(() => setWriteNotice(''), 2500);
  };

  const saveEssay = async () => {
    if (!essay.trim() || savingWrite) return;
    setSavingWrite(true);
    setWriteNotice('');
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getLocalDateString(),
          lang: 'en',
          lineHappened: `[IELTS ${activeWritePrompt.title}]`,
          lineFelt: '',
          lineLearned: '',
          lineOpinion: '',
          lineTomorrow: '',
          correctedText: essay.trim(),
        }),
      });

      if (!res.ok) {
        setWriteNotice('Could not save essay. Please try again.');
        return;
      }

      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getLocalDateString(),
          lang: 'en',
          addSeconds: activeWritePrompt.task === 'task1' ? 600 : 1200,
          writingDone: true,
        }),
      }).catch(() => {});
      setWriteNotice('IELTS writing response saved to your history.');
    } catch {
      setWriteNotice('Network error while saving essay.');
    } finally {
      setSavingWrite(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {IELTS_WRITING_PROMPTS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setWritingIdx(idx);
                setMatches([]);
                setCheckMsg('');
              }}
              className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium ${
                writingIdx === idx
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item.task.toUpperCase()} #{idx + 1}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-secondary)]">
          Min {activeWritePrompt.minWords} words • ~{activeWritePrompt.recommendedMinutes} min
        </span>
      </div>

      <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-1">
        <div className="text-xs font-semibold text-[var(--accent-primary)]">
          {activeWritePrompt.title}
        </div>
        <p className="text-sm leading-relaxed">{activeWritePrompt.prompt}</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">
            Words: <strong className="text-[var(--text-primary)]">{essayWords}</strong> / {activeWritePrompt.minWords}
          </span>
          <span className={essayTarget.met ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-[var(--text-secondary)]'}>
            {essayTarget.met ? 'Word count target met' : `${essayTarget.remaining} words remaining`}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-300"
            style={{ width: `${essayTarget.progressPct}%` }}
          />
        </div>
      </div>

      <textarea
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
        rows={10}
        placeholder="Write your formal response here..."
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-sm leading-relaxed"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={checkEssayGrammar}
            disabled={checking || !essay.trim()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
          >
            <CheckCheck className="h-4 w-4" />
            <span>{checking ? 'Checking...' : 'Check Grammar'}</span>
          </button>
          <button
            type="button"
            onClick={copyAiFeedbackPrompt}
            disabled={!essay.trim()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
          >
            <Copy className="h-4 w-4" />
            <span>Copy AI Prompt</span>
          </button>
        </div>
        <button
          type="button"
          onClick={saveEssay}
          disabled={savingWrite || !essay.trim()}
          className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] disabled:opacity-50"
        >
          {savingWrite ? 'Saving...' : 'Save Essay'}
        </button>
      </div>

      {writeNotice && (
        <div className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {writeNotice}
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
    </section>
  );
}

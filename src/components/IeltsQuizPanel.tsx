'use client';

import React, { useState } from 'react';
import { Volume2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { estimatePracticeBand, scoreQuiz, type IeltsPassageTest } from '@/lib/ielts';
import { getLocalDateString } from '@/lib/languages';
import { speakText } from '@/lib/speech';

interface IeltsQuizPanelProps {
  mode: 'reading' | 'listening';
  tests: IeltsPassageTest[];
}

export function IeltsQuizPanel({ mode, tests }: IeltsQuizPanelProps) {
  const [testIdx, setTestIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [logged, setLogged] = useState(false);
  const [showScript, setShowScript] = useState(mode === 'reading');
  const [notice, setNotice] = useState('');

  const active = tests[testIdx % tests.length];
  const score = scoreQuiz(active.questions, answers);
  const estBand = estimatePracticeBand(score.pct).toFixed(1);
  const answeredCount = Object.keys(answers).length;

  const handleSelectTest = (idx: number) => {
    setTestIdx(idx);
    setAnswers({});
    setSubmitted(false);
    setLogged(false);
    setNotice('');
    setShowScript(mode === 'reading');
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setNotice('');
  };

  const handleSubmit = async () => {
    if (answeredCount === 0) {
      setNotice('Answer at least one question before checking.');
      return;
    }
    setSubmitted(true);
    if (!logged) {
      setLogged(true);
      try {
        const res = await fetch('/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: getLocalDateString(),
            lang: 'en',
            addSeconds: 300,
            clarityDone: true,
          }),
        });
        if (res.ok) {
          setNotice(
            `Logged (+5 min): ${score.correct}/${score.total} (${score.pct}%) • Est. Practice Band ${estBand} (unofficial)`
          );
          return;
        }
      } catch {
        // fall through to score-only notice
      }
    }
    setNotice(
      `Score: ${score.correct}/${score.total} (${score.pct}%) • Est. Practice Band ${estBand} (unofficial)`
    );
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tests.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTest(idx)}
              className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-medium ${
                testIdx === idx
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {mode === 'reading' ? `Passage ${idx + 1}` : `Audio ${idx + 1}`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => speakText(active.passage, 'en', 0.85)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium"
          >
            <Volume2 className="h-4 w-4" />
            <span>{mode === 'listening' ? 'Play Slow (0.85x)' : 'Listen (0.85x)'}</span>
          </button>
          <button
            type="button"
            onClick={() => speakText(active.passage, 'en', 1)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-contrast)]"
          >
            <Volume2 className="h-4 w-4" />
            <span>Play Natural</span>
          </button>
          {mode === 'listening' && (
            <button
              type="button"
              onClick={() => setShowScript((s) => !s)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium"
            >
              {showScript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showScript ? 'Hide Script' : 'Show Script'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-2">
        <div className="text-xs font-semibold text-[var(--accent-primary)]">{active.title}</div>
        {showScript ? (
          <p className="text-sm leading-relaxed">{active.passage}</p>
        ) : (
          <p className="text-sm italic text-[var(--text-secondary)]">
            Press Play to listen first, then answer the questions below. Toggle &ldquo;Show Script&rdquo; anytime to review.
          </p>
        )}
      </div>

      <div className="space-y-5">
        {active.questions.map((q, qIdx) => {
          const picked = answers[q.id];
          return (
            <div key={q.id} className="space-y-2 border-b border-[var(--border-subtle)] pb-4 last:border-b-0">
              <p className="text-sm font-medium">
                {qIdx + 1}. {q.question}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isCorrect = submitted && optIdx === q.correctIndex;
                  const isWrong = submitted && isPicked && optIdx !== q.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => !submitted && setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-xs transition-colors ${
                        isCorrect
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium'
                          : isWrong
                            ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : isPicked
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-medium'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="text-xs text-[var(--text-secondary)]">
                  <strong>Note:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {notice ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {notice}
          </span>
        ) : (
          <span className="text-xs text-[var(--text-secondary)]">
            {answeredCount} / {active.questions.length} answered
          </span>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {submitted && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Try Again
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
          >
            {submitted ? 'Re-check Score' : 'Check Answers'}
          </button>
        </div>
      </div>
    </section>
  );
}

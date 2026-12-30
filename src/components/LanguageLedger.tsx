'use client';

import React from 'react';
import { CheckCircle2, Circle, Volume2 } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import { speakText } from '@/lib/speech';
import type { Language } from '@/lib/schemas';

export interface DailyLogItem {
  lang: Language;
  seconds_practiced: number;
  speaking_done: number;
  clarity_done: number;
  thought_done: number;
  writing_done: number;
}

interface LanguageLedgerProps {
  logMap: Record<Language, DailyLogItem>;
  languages?: Language[];
  targetMinutes: number;
  greetings: Record<Language, string>;
  labels: {
    speaking: string;
    clarity: string;
    thought: string;
    writing: string;
  };
  onToggleChecklist: (
    lang: Language,
    field: 'speakingDone' | 'clarityDone' | 'thoughtDone' | 'writingDone',
    currentVal: boolean
  ) => void;
}

export function LanguageLedger({
  logMap,
  languages = ['en', 'fr', 'de'],
  targetMinutes,
  greetings,
  labels,
  onToggleChecklist,
}: LanguageLedgerProps) {
  return (
    <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-1 shadow-[var(--shadow-surface)] backdrop-blur-2xl divide-y divide-[var(--border-subtle)]">
      {languages.map((code) => {
        const meta = LANGUAGES[code];
        const log = logMap[code];
        const mins = Math.round(log.seconds_practiced / 60);
        const pct = Math.min(100, Math.round((mins / targetMinutes) * 100));
        const checks: Array<{
          key: 'speakingDone' | 'clarityDone' | 'thoughtDone' | 'writingDone';
          label: string;
          done: boolean;
        }> = [
          { key: 'speakingDone', label: labels.speaking, done: Boolean(log.speaking_done) },
          { key: 'clarityDone', label: labels.clarity, done: Boolean(log.clarity_done) },
          { key: 'thoughtDone', label: labels.thought, done: Boolean(log.thought_done) },
          { key: 'writingDone', label: labels.writing, done: Boolean(log.writing_done) },
        ];

        return (
          <div key={code} className="py-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className={`text-xs font-medium ${meta.accentText}`}>{meta.blockLabel}</span>
                <h2 className="text-lg font-semibold">{meta.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(greetings[code], code)}
                  aria-label={`Hear ${meta.name} voice`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                  {mins}/{targetMinutes}m
                </span>
              </div>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${meta.barClass}`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1">
              {checks.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleChecklist(code, item.key, item.done)}
                  className="flex min-h-[36px] items-center gap-2 text-left text-xs"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-[var(--text-secondary)] shrink-0" />
                  )}
                  <span className={item.done ? 'line-through text-[var(--text-secondary)]' : ''}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

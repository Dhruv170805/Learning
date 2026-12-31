'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, CheckCircle2, Languages } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import { speakText } from '@/lib/speech';
import { SectionTabs } from '@/components/SectionTabs';
import type { Language } from '@/lib/schemas';

interface BridgeRow {
  id: number;
  topic: string;
  en_text: string;
  fr_text: string;
  de_text: string;
}

export default function TrilingualBridgePage() {
  const [entries, setEntries] = useState<BridgeRow[]>([]);
  const [topic, setTopic] = useState('');
  const [enText, setEnText] = useState('');
  const [frText, setFrText] = useState('');
  const [deText, setDeText] = useState('');
  const [liveTranslate, setLiveTranslate] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadEntries = async () => {
    const res = await fetch('/api/bridge', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries ?? []);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/bridge', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setEntries(data.entries ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const runTranslate = async (sourceText: string, sourceLang: Language) => {
    if (!sourceText.trim()) return;
    setTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sourceText.trim(), sourceLang }),
      });
      if (res.ok) {
        const data = (await res.json()) as { en: string; fr: string; de: string };
        if (sourceLang !== 'en' && data.en) setEnText(data.en);
        if (sourceLang !== 'fr' && data.fr) setFrText(data.fr);
        if (sourceLang !== 'de' && data.de) setDeText(data.de);
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleFieldChange = (sourceLang: Language, value: string) => {
    if (sourceLang === 'en') setEnText(value);
    if (sourceLang === 'fr') setFrText(value);
    if (sourceLang === 'de') setDeText(value);

    if (!liveTranslate) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) return;

    debounceRef.current = setTimeout(() => {
      runTranslate(value, sourceLang);
    }, 550);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !enText.trim() || !frText.trim() || !deText.trim()) return;
    const res = await fetch('/api/bridge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: topic.trim(),
        enText: enText.trim(),
        frText: frText.trim(),
        deText: deText.trim(),
      }),
    });
    if (res.ok) {
      setTopic('');
      setEnText('');
      setFrText('');
      setDeText('');
      setSavedMsg('Saved.');
      setTimeout(() => setSavedMsg(''), 2000);
      await loadEntries();
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Trilingual Bridge</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Write one thought in any language and compare it across all three.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <SectionTabs
            items={[
              { href: '/think', label: 'Cards' },
              { href: '/bridge', label: 'Bridge' },
            ]}
          />
          <button
            type="button"
            role="switch"
            aria-checked={liveTranslate}
            onClick={() => setLiveTranslate((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
              liveTranslate
                ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                liveTranslate ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-subtle)]'
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full bg-[var(--bg-canvas)] shadow-sm transition-transform ${
                  liveTranslate ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span>{liveTranslate ? 'Real-Time Translate: On' : 'Real-Time Translate: Off'}</span>
          </button>
        </div>
      </section>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-4"
      >
        <input
          type="text"
          required
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic (e.g. Explaining my weekend plan)"
          className="w-full border-b border-[var(--border-subtle)] bg-transparent py-2 text-sm font-medium focus:border-[var(--text-primary)] focus:outline-none"
        />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--lang-en)]">
              <span>English</span>
              <button
                type="button"
                onClick={() => speakText(enText, 'en')}
                aria-label="Hear English"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={enText}
              onChange={(e) => handleFieldChange('en', e.target.value)}
              placeholder="Type in English..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--lang-fr)]">
              <span>Français</span>
              <button
                type="button"
                onClick={() => speakText(frText, 'fr')}
                aria-label="Hear French"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={frText}
              onChange={(e) => handleFieldChange('fr', e.target.value)}
              placeholder="Écrivez en français..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--lang-de)]">
              <span>Deutsch</span>
              <button
                type="button"
                onClick={() => speakText(deText, 'de')}
                aria-label="Hear German"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={deText}
              onChange={(e) => handleFieldChange('de', e.target.value)}
              placeholder="Auf Deutsch schreiben..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const src = enText.trim() ? 'en' : frText.trim() ? 'fr' : 'de';
                const txt = enText.trim() || frText.trim() || deText.trim();
                runTranslate(txt, src);
              }}
              disabled={translating || (!enText.trim() && !frText.trim() && !deText.trim())}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium disabled:opacity-50"
            >
              <Languages className="h-4 w-4" />
              <span>{translating ? 'Translating...' : 'Translate Now'}</span>
            </button>
            {savedMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                {savedMsg}
              </span>
            )}
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
          >
            Save Bridge
          </button>
        </div>
      </form>

      <section className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 shadow-[var(--shadow-surface)] backdrop-blur-xl">
        {entries.map((item) => (
          <div key={item.id} className="py-6 space-y-3">
            <h3 className="text-sm font-semibold">{item.topic}</h3>
            <div className="grid gap-4 md:grid-cols-3">
              {(
                [
                  { code: 'en' as const, text: item.en_text },
                  { code: 'fr' as const, text: item.fr_text },
                  { code: 'de' as const, text: item.de_text },
                ] as const
              ).map((col) => (
                <div key={col.code} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${LANGUAGES[col.code].accentText}`}>
                      {LANGUAGES[col.code].name}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(col.text, col.code, 0.9)}
                      aria-label={`Listen in ${LANGUAGES[col.code].name}`}
                      className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed">{col.text}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

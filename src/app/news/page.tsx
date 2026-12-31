'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Volume2,
  RefreshCw,
  ExternalLink,
  Languages,
  CheckCircle2,
  Plus,
  X,
} from 'lucide-react';
import { normalizeToken } from '@/lib/dictionary';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { speakText } from '@/lib/speech';
import { SectionTabs } from '@/components/SectionTabs';
import type { Gender, Language } from '@/lib/schemas';

interface NewsArticle {
  title: string;
  summary: string;
  link: string;
  publishedAt: string;
  source: string;
  lang: Language;
}

interface InspectedWord {
  token: string;
  meaning: string;
  gender: Gender;
  loading: boolean;
}

const SOURCES_BY_LANG: Record<Language, Array<{ id: string; label: string }>> = {
  en: [
    { id: 'bbc', label: 'BBC World' },
    { id: 'guardian', label: 'The Guardian' },
    { id: 'toi', label: 'Times of India' },
    { id: 'ht', label: 'Hindustan Times' },
  ],
  fr: [
    { id: 'france24', label: 'France 24' },
    { id: 'rfi', label: 'RFI Français' },
    { id: 'lemonde', label: 'Le Monde' },
    { id: 'minutes20', label: '20 Minutes' },
  ],
  de: [
    { id: 'tagesschau', label: 'Tagesschau' },
    { id: 'dw', label: 'Deutsche Welle' },
    { id: 'spiegel', label: 'Der Spiegel' },
    { id: 'zeit', label: 'Die Zeit' },
  ],
};

export default function LiveNewsPage() {
  const { learningLanguages } = useLearningLanguages();
  const [selectedLang, setLang] = useState<Language>('en');
  const lang = learningLanguages.includes(selectedLang) ? selectedLang : learningLanguages[0];
  const [sourceByLang, setSourceByLang] = useState<Record<Language, string>>({
    en: 'bbc',
    fr: 'france24',
    de: 'tagesschau',
  });
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [translatedMap, setTranslatedMap] = useState<
    Record<number, { en: string; fr: string; de: string }>
  >({});
  const [inspected, setInspected] = useState<InspectedWord | null>(null);
  const [notice, setNotice] = useState('');

  const loadNews = useCallback(
    async (targetLang: Language, sourceOverride?: string) => {
      setLoading(true);
      setTranslatedMap({});
      try {
        const src = sourceOverride ?? sourceByLang[targetLang];
        const res = await fetch(`/api/news?lang=${targetLang}&source=${src}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          setArticles(data.articles ?? []);
          setSource(data.source ?? '');
          setOffline(Boolean(data.offline));
        }
      } catch {
        setOffline(true);
      } finally {
        setLoading(false);
      }
    },
    [sourceByLang]
  );

  useEffect(() => {
    let active = true;
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const initial: Language = d?.resumeState?.lastLang || 'en';
        if (active) {
          setLang(initial);
          loadNews(initial);
        }
      })
      .catch(() => {
        if (active) loadNews('en');
      });
    return () => {
      active = false;
    };
  }, [loadNews]);

  const handleLangChange = (next: Language) => {
    setLang(next);
    setInspected(null);
    loadNews(next);
  };

  const handleTapWord = async (raw: string) => {
    const clean = normalizeToken(raw);
    if (!clean) return;
    speakText(clean, lang, 0.85);
    setInspected({ token: clean, meaning: '', gender: 'none', loading: true });

    try {
      const res = await fetch(`/api/dictionary?word=${encodeURIComponent(clean)}&lang=${lang}`);
      if (res.ok) {
        const data = await res.json();
        setInspected({
          token: data.word || clean,
          meaning: data.meaning || '',
          gender: data.gender || 'none',
          loading: false,
        });
        return;
      }
    } catch {
      // handled below
    }
    setInspected((prev) => (prev ? { ...prev, loading: false } : null));
  };

  const handleSaveWord = async () => {
    if (!inspected) return;
    const res = await fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang,
        conceptLabel: (inspected.meaning || `From ${source} news`).slice(0, 110),
        targetPhrase:
          inspected.gender !== 'none' ? `${inspected.gender} ${inspected.token}` : inspected.token,
        gender: inspected.gender,
      }),
    });
    if (res.ok) {
      setNotice(`Saved "${inspected.token}" to Thought Cards.`);
      setTimeout(() => setNotice(''), 2500);
    }
  };

  const handleTranslateArticle = async (idx: number, article: NewsArticle) => {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `${article.title}. ${article.summary}`.slice(0, 500),
        sourceLang: lang,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTranslatedMap((prev) => ({ ...prev, [idx]: data }));
    }
  };

  const handleMarkRead = async () => {
    await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: getLocalDateString(),
        lang,
        addSeconds: 300,
        clarityDone: true,
      }),
    });
    setNotice('Current affairs reading logged (+5 min).');
    setTimeout(() => setNotice(''), 2500);
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Daily Reading</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Fresh stories from {source || LANGUAGES[lang].name}. Listen aloud or tap any word to learn it.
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
          <div className="flex items-center gap-4">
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
              onClick={() => loadNews(lang)}
              aria-label="Refresh live news"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        {SOURCES_BY_LANG[lang].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setSourceByLang((prev) => ({ ...prev, [lang]: s.id }));
              loadNews(lang, s.id);
            }}
            className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
              sourceByLang[lang] === s.id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {inspected && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold">
                  {inspected.gender !== 'none'
                    ? `${inspected.gender} ${inspected.token}`
                    : inspected.token}
                </h2>
                <button
                  type="button"
                  onClick={() => speakText(inspected.token, lang, 0.85)}
                  aria-label="Hear word"
                  className="p-1 text-[var(--text-secondary)]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {inspected.loading
                  ? 'Looking up live definition...'
                  : inspected.meaning || 'No definition found. Save it to Thought Cards to practice.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspected(null)}
              aria-label="Close"
              className="p-1 text-[var(--text-secondary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSaveWord}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-contrast)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save to Thought Cards</span>
            </button>
          </div>
        </section>
      )}

      {loading ? (
        <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 shadow-[var(--shadow-surface)]">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="space-y-3 py-6">
              <div className="h-5 w-4/5 animate-pulse rounded bg-[var(--bg-elevated)]" />
              <div className="h-3.5 w-full animate-pulse rounded bg-[var(--bg-elevated)]" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-[var(--bg-elevated)]" />
              <div className="flex items-center justify-between pt-1">
                <div className="h-3 w-28 animate-pulse rounded bg-[var(--bg-elevated)]" />
                <div className="h-6 w-36 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
              </div>
            </div>
          ))}
        </div>
      ) : offline || articles.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
          Could not load live RSS feed right now. Check your internet connection and click refresh.
        </div>
      ) : (
        <section className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 shadow-[var(--shadow-surface)] backdrop-blur-xl">
          {articles.map((article, idx) => {
            const tr = translatedMap[idx];
            return (
              <article key={idx} className="py-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-lg font-semibold leading-snug">
                    {article.title.split(/\s+/).map((w, wIdx) => (
                      <button
                        key={wIdx}
                        type="button"
                        onClick={() => handleTapWord(w)}
                        className="rounded px-0.5 text-left hover:bg-[var(--bg-elevated)] hover:underline decoration-[var(--accent-primary)] underline-offset-4"
                      >
                        {w}
                      </button>
                    ))}
                  </h2>
                  <button
                    type="button"
                    onClick={() => speakText(`${article.title}. ${article.summary}`, lang, 0.9)}
                    aria-label="Listen to article"
                    className="shrink-0 p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                {article.summary && (
                  <p className="flex flex-wrap gap-x-1 gap-y-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {article.summary.split(/\s+/).map((w, wIdx) => (
                      <button
                        key={wIdx}
                        type="button"
                        onClick={() => handleTapWord(w)}
                        className="rounded px-0.5 text-left hover:text-[var(--text-primary)] hover:underline"
                      >
                        {w}
                      </button>
                    ))}
                  </p>
                )}

                {tr && (
                  <div className="rounded-xl bg-[var(--bg-elevated)] p-3.5 text-xs space-y-1.5">
                    {lang !== 'en' && tr.en && (
                      <p>
                        <strong className="text-[var(--lang-en)]">EN:</strong> {tr.en}
                      </p>
                    )}
                    {lang !== 'fr' && tr.fr && (
                      <p>
                        <strong className="text-[var(--lang-fr)]">FR:</strong> {tr.fr}
                      </p>
                    )}
                    {lang !== 'de' && tr.de && (
                      <p>
                        <strong className="text-[var(--lang-de)]">DE:</strong> {tr.de}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[var(--text-secondary)]">
                  <span>
                    {article.source}
                    {article.publishedAt ? ` • ${article.publishedAt.slice(0, 16)}` : ''}
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleTranslateArticle(idx, article)}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <Languages className="h-3.5 w-3.5" />
                      <span>Translate</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleMarkRead}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Mark Read (+5m)</span>
                    </button>
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      <span>Full Story</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

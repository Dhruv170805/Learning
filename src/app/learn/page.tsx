'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Square, Download, CheckCircle2, Eye, EyeOff, Search } from 'lucide-react';
import { CURRICULUM, LEVEL_LABELS, buildMarkdownPack, type CefrLevel } from '@/lib/curriculum';
import { buildDictionaryCsv, normalizeToken } from '@/lib/dictionary';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { pickSweetFemaleVoice, getVoicePrefs, speakText, stopSpeaking } from '@/lib/speech';
import { WordInspectorPanel, type InspectedWord } from '@/components/WordInspectorPanel';
import { VideoLessonsSection } from '@/components/VideoLessonsSection';
import { SectionTabs } from '@/components/SectionTabs';
import type { Language } from '@/lib/schemas';

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function LearnCurriculumPage() {
  const { learningLanguages } = useLearningLanguages();
  const [selectedLang, setLang] = useState<Language>('en');
  const lang = learningLanguages.includes(selectedLang) ? selectedLang : learningLanguages[0];
  const [level, setLevel] = useState<CefrLevel>('A1');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [doneNotice, setDoneNotice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspected, setInspected] = useState<InspectedWord | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.resumeState?.lastLang) setLang(d.resumeState.lastLang);
      })
      .catch(() => {});

    return () => {
      cancelledRef.current = true;
      stopSpeaking();
    };
  }, []);

  const lessons = CURRICULUM.filter((l) => l.lang === lang && l.level === level);

  const playLine = (text: string, rate: number): Promise<void> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      const pref = getVoicePrefs()[lang];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGES[lang].speechLocale;
      utterance.rate = rate;
      utterance.pitch = pref.pitch;
      const voice = pickSweetFemaleVoice(lang);
      if (voice) utterance.voice = voice;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  };

  const handlePlayLesson = async (lessonId: string, lines: string[], rate: number) => {
    cancelledRef.current = false;
    stopSpeaking();
    setPlayingId(lessonId);

    for (let i = 0; i < lines.length; i++) {
      if (cancelledRef.current) break;
      setActiveLineIdx(i);
      await playLine(lines[i], rate);
    }

    setPlayingId(null);
    setActiveLineIdx(null);
  };

  const handleStop = () => {
    cancelledRef.current = true;
    stopSpeaking();
    setPlayingId(null);
    setActiveLineIdx(null);
  };

  const handleLookupWord = async (rawToken: string) => {
    const clean = normalizeToken(rawToken);
    if (!clean) return;
    speakText(clean, lang, 0.85);

    setInspected({
      token: clean,
      meaning: '',
      partOfSpeech: '',
      gender: 'none',
      clarityNote: '',
      example: '',
      loading: true,
    });

    try {
      const res = await fetch(
        `/api/dictionary?word=${encodeURIComponent(clean)}&lang=${lang}`
      );
      if (res.ok) {
        const data = await res.json();
        setInspected({
          token: data.word || clean,
          meaning: data.meaning || '',
          partOfSpeech: data.partOfSpeech || '',
          gender: data.gender || 'none',
          clarityNote: data.clarityNote || '',
          example: data.example || '',
          loading: false,
        });
        return;
      }
    } catch {
      // handled below
    }

    setInspected((prev) => (prev ? { ...prev, loading: false } : null));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleLookupWord(searchQuery.trim());
    }
  };

  const handleSaveWordCard = async () => {
    if (!inspected) return;
    const meaning = inspected.meaning || `Vocabulary word (${LANGUAGES[lang].name})`;

    const res = await fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang,
        conceptLabel: meaning.slice(0, 110),
        targetPhrase:
          inspected.gender !== 'none'
            ? `${inspected.gender} ${inspected.token}`
            : inspected.token,
        gender: inspected.gender,
        clarityTip: inspected.clarityNote,
        exampleSentence: inspected.example,
      }),
    });

    if (res.ok) {
      setDoneNotice(`Saved "${inspected.token}" to your Thought Cards.`);
      setTimeout(() => setDoneNotice(''), 2500);
    }
  };

  const handleDownloadPack = () => {
    const md = buildMarkdownPack(lang);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadence-${lang}-a1-to-c1-guide.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDictionary = () => {
    const csv = buildDictionaryCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadence-trilingual-dictionary.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMarkDone = async () => {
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
    setDoneNotice('Lesson progress saved (+5 min).');
    setTimeout(() => setDoneNotice(''), 2500);
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Guided Lessons</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Step-by-step phrases, live YouTube lessons, and tap-a-word dictionary lookup.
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
          <div className="flex flex-wrap items-center gap-4">
            {learningLanguages.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  handleStop();
                  setInspected(null);
                  setLang(code);
                }}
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
        </div>
      </section>

      <section className="space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search any ${LANGUAGES[lang].name} word (live dictionary API)...`}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-4 text-sm backdrop-blur-md"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] shrink-0 whitespace-nowrap rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
          >
            Look Up
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  handleStop();
                  setLevel(lvl);
                }}
                className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  level === lvl
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] backdrop-blur-md'
                }`}
              >
                {LEVEL_LABELS[lvl]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            >
              {showSubtitles ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showSubtitles ? 'Subtitles: On' : 'Subtitles: Hidden'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPack}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Guide (.md)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadDictionary}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Dictionary (.csv)</span>
            </button>
          </div>
        </div>
      </section>

      {doneNotice && (
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {doneNotice}
        </div>
      )}

      {inspected && (
        <WordInspectorPanel
          inspected={inspected}
          lang={lang}
          onClose={() => setInspected(null)}
          onSave={handleSaveWordCard}
        />
      )}

      <section className="space-y-6">
        {lessons.map((lesson) => {
          const isPlaying = playingId === lesson.id;
          return (
            <article
              key={lesson.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <div className={`text-xs font-semibold ${LANGUAGES[lang].accentText}`}>
                    {LEVEL_LABELS[lesson.level]}
                  </div>
                  <h2 className="text-xl font-semibold">{lesson.title}</h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{lesson.focus}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isPlaying ? (
                    <button
                      type="button"
                      onClick={handleStop}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white"
                    >
                      <Square className="h-3.5 w-3.5" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handlePlayLesson(
                            lesson.id,
                            lesson.lines.map((l) => l.target),
                            0.8
                          )
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-elevated)]"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Play Slow (0.8x)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handlePlayLesson(
                            lesson.id,
                            lesson.lines.map((l) => l.target),
                            0.95
                          )
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)]"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Play Natural</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleMarkDone}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-elevated)]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span>Mark Done</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {lesson.lines.map((line, idx) => {
                  const highlighted = isPlaying && activeLineIdx === idx;
                  const words = line.target.split(/\s+/);
                  return (
                    <div
                      key={idx}
                      className={`py-4 transition-colors ${
                        highlighted ? 'rounded-xl bg-[var(--bg-elevated)] px-4' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <p className="flex flex-wrap gap-x-1.5 gap-y-1 text-lg font-medium leading-relaxed">
                          {words.map((w, wIdx) => (
                            <button
                              key={wIdx}
                              type="button"
                              onClick={() => handleLookupWord(w)}
                              className="rounded px-0.5 text-left hover:bg-[var(--bg-elevated)] hover:underline decoration-[var(--accent-primary)] underline-offset-4"
                            >
                              {w}
                            </button>
                          ))}
                        </p>
                        <button
                          type="button"
                          onClick={() => handlePlayLesson(`${lesson.id}-${idx}`, [line.target], 0.9)}
                          aria-label="Play line"
                          className="shrink-0 p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      {showSubtitles && (
                        <div className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                          <p>
                            <strong>Subtitle:</strong> {line.subtitle}
                          </p>
                          <p>
                            <strong>Clarity:</strong> {line.clarityTip}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      <VideoLessonsSection lang={lang} />
    </div>
  );
}

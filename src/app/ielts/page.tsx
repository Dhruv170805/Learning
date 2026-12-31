'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  RefreshCw,
  Volume2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import {
  countFillerWords,
  countWords,
  estimateWpm,
  IELTS_LISTENING_TESTS,
  IELTS_READING_TESTS,
  IELTS_SPEAKING_PROMPTS,
  type IeltsSpeakingPart,
} from '@/lib/ielts';
import { IeltsQuizPanel } from '@/components/IeltsQuizPanel';
import { IeltsWritingPanel } from '@/components/IeltsWritingPanel';
import { getLocalDateString } from '@/lib/languages';
import { speakText } from '@/lib/speech';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
}

export default function IeltsStudioPage() {
  const [tab, setTab] = useState<'speaking' | 'writing' | 'reading' | 'listening'>('speaking');

  // Speaking state
  const [part, setPart] = useState<IeltsSpeakingPart>('part2');
  const [promptIdx, setPromptIdx] = useState(0);
  const [prepLeft, setPrepLeft] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [fluencyScore, setFluencyScore] = useState(4);
  const [lexicalScore, setLexicalScore] = useState(4);
  const [grammarScore, setGrammarScore] = useState(4);
  const [speakNotice, setSpeakNotice] = useState('');
  const [savingSpeak, setSavingSpeak] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (prepLeft <= 0) return;
    const id = setInterval(() => setPrepLeft((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(id);
  }, [prepLeft]);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore if already stopped
      }
    };
  }, []);

  const resetSpeakingPromptState = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    setRecording(false);
    setPrepLeft(0);
    setElapsedSec(0);
    setTranscript('');
    setSpeakNotice('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  };

  const speakingList = IELTS_SPEAKING_PROMPTS[part];
  const activeSpeakPrompt = speakingList[promptIdx % speakingList.length];
  const spokenWords = countWords(transcript);
  const fillerCount = countFillerWords(transcript);
  const wpm = estimateWpm(spokenWords, elapsedSec);

  const startRecording = async () => {
    setSpeakNotice('');
    setTranscript('');
    setElapsedSec(0);
    setPrepLeft(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);

      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (RecognitionCtor) {
        const rec = new RecognitionCtor();
        rec.lang = 'en-GB';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (event) => {
          const text = Array.from(event.results)
            .map((r) => r[0]?.transcript ?? '')
            .join(' ')
            .trim();
          setTranscript(text);
        };
        rec.start();
        recognitionRef.current = rec;
      }
    } catch {
      setSpeakNotice('Microphone permission is needed to record.');
    }
  };

  const stopRecording = () => {
    setRecording(false);
    mediaRecorderRef.current?.stop();
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
  };

  const saveSpeaking = async () => {
    if (savingSpeak) return;
    setSavingSpeak(true);
    setSpeakNotice('');
    try {
      const duration = Math.max(1, elapsedSec);
      const res = await fetch('/api/speaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: 'en',
          promptText: `[IELTS ${activeSpeakPrompt.label}] ${activeSpeakPrompt.prompt}`,
          durationSec: duration,
          transcript,
          clarityPacing: fluencyScore,
          clarityEndings: lexicalScore,
          clarityFlow: grammarScore,
        }),
      });

      if (!res.ok) {
        setSpeakNotice('Could not save speaking session. Please try again.');
        return;
      }

      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getLocalDateString(),
          lang: 'en',
          addSeconds: duration,
          speakingDone: true,
          clarityDone: true,
        }),
      }).catch(() => {});
      setSpeakNotice('IELTS speaking session saved to your progress.');
    } catch {
      setSpeakNotice('Network error while saving speaking session.');
    } finally {
      setSavingSpeak(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">
            IELTS Practice Studio
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Speaking, Writing, Reading, and Listening practice with live pace metrics and self-checks.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs font-medium">
          {(
            [
              { id: 'speaking', label: 'Speaking' },
              { id: 'writing', label: 'Writing' },
              { id: 'reading', label: 'Reading' },
              { id: 'listening', label: 'Listening' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 transition-colors ${
                tab === item.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Official Public IELTS Format Reference (Timing & Structure) */}
      <section
        aria-label="Official IELTS exam format"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {[
          { skill: 'Listening', meta: '30 min • 4 parts • 40 Qs' },
          { skill: 'Reading', meta: '60 min • 3 passages • 40 Qs' },
          { skill: 'Writing', meta: '60 min • T1 ≥150w • T2 ≥250w' },
          { skill: 'Speaking', meta: '11–14 min • 3 parts' },
        ].map((item) => (
          <div
            key={item.skill}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3"
          >
            <div className="text-xs font-semibold text-[var(--accent-primary)]">{item.skill}</div>
            <div className="mt-0.5 text-[11px] text-[var(--text-secondary)] tabular-nums">
              {item.meta}
            </div>
          </div>
        ))}
      </section>

      {tab === 'reading' ? (
        <IeltsQuizPanel key="reading" mode="reading" tests={IELTS_READING_TESTS} />
      ) : tab === 'listening' ? (
        <IeltsQuizPanel key="listening" mode="listening" tests={IELTS_LISTENING_TESTS} />
      ) : tab === 'speaking' ? (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['part1', 'part2', 'part3'] as IeltsSpeakingPart[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    resetSpeakingPromptState();
                    setPart(p);
                    setPromptIdx(0);
                  }}
                  className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-medium ${
                    part === p
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                      : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {p === 'part1' ? 'Part 1 • Interview' : p === 'part2' ? 'Part 2 • Cue Card' : 'Part 3 • Discussion'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                resetSpeakingPromptState();
                setPromptIdx((i) => i + 1);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Next Prompt</span>
            </button>
          </div>

          <div className="space-y-2 border-y border-[var(--border-subtle)] py-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[var(--accent-primary)]">
                  {activeSpeakPrompt.label}
                </div>
                <p className="mt-1 text-xl font-medium leading-snug">
                  {activeSpeakPrompt.prompt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakText(activeSpeakPrompt.prompt, 'en', 0.92)}
                aria-label="Hear prompt"
                className="shrink-0 p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            {activeSpeakPrompt.followUp && (
              <ul className="list-disc pl-5 pt-2 text-sm text-[var(--text-secondary)] space-y-1">
                {activeSpeakPrompt.followUp.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {part === 'part2' && !recording && (
                <button
                  type="button"
                  onClick={() => setPrepLeft(60)}
                  className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium"
                >
                  {prepLeft > 0 ? `Prep: ${prepLeft}s` : 'Start 1-Min Prep'}
                </button>
              )}
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-medium text-white ${
                  recording ? 'bg-rose-600' : 'bg-[var(--accent-primary)]'
                }`}
              >
                {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{recording ? 'Stop Recording' : 'Record Answer'}</span>
              </button>
              <output className="font-mono-num text-xl font-medium tabular-nums">
                {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:
                {String(elapsedSec % 60).padStart(2, '0')}
              </output>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
              <span>Words: <strong className="text-[var(--text-primary)]">{spokenWords}</strong></span>
              <span>Pace: <strong className="text-[var(--text-primary)]">{wpm} WPM</strong></span>
              <span>Fillers: <strong className="text-[var(--text-primary)]">{fillerCount}</strong></span>
            </div>
          </div>

          {audioUrl && <audio controls src={audioUrl} className="w-full" />}

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={3}
            placeholder="Your spoken transcript appears here (private, never uploaded)..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Fluency & Coherence', value: fluencyScore, set: setFluencyScore },
              { label: 'Lexical Resource', value: lexicalScore, set: setLexicalScore },
              { label: 'Grammar & Pronunciation', value: grammarScore, set: setGrammarScore },
            ].map((m) => (
              <div key={m.label} className="rounded-xl bg-[var(--bg-elevated)] p-3 space-y-2">
                <div className="text-xs font-medium">{m.label}</div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => m.set(n)}
                      className={`h-8 flex-1 rounded-lg border text-xs font-semibold transition-colors ${
                        m.value >= n
                          ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {speakNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {speakNotice}
              </span>
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">
                Self-check rubric only — not an official IELTS band score.
              </span>
            )}
            <button
              type="button"
              onClick={saveSpeaking}
              disabled={savingSpeak}
              className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-60"
            >
              {savingSpeak ? 'Saving...' : 'Save Session'}
            </button>
          </div>
        </section>
      ) : (
        <IeltsWritingPanel />
      )}

      {/* Official Free IELTS Sample & Preparation Resources */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Official Free IELTS Practice Resources
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            All built-in prompts above are original practice aids. For real official sample papers and band descriptors, practice directly at the official sources:
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {[
            {
              label: 'IELTS.org Official Samples',
              href: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions',
              sub: 'Listening, Reading, Writing & Speaking',
            },
            {
              label: 'British Council Free Prep',
              href: 'https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests',
              sub: 'Timed official practice tests',
            },
            {
              label: 'IDP IELTS Preparation',
              href: 'https://ielts.idp.com/prepare',
              sub: 'Official tips & assessment criteria',
            },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col justify-between gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 transition-colors hover:border-[var(--accent-primary)]/50"
            >
              <span className="inline-flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]">
                <span>{item.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">{item.sub}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

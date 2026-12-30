'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2, RefreshCw, CheckCircle2, Gauge } from 'lucide-react';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { useLearningLanguages } from '@/lib/learningLanguages';
import { SPEAKING_PROMPTS } from '@/lib/seed';
import { speakText } from '@/lib/speech';
import type { Language } from '@/lib/schemas';

interface SpeakingSessionRow {
  id: number;
  lang: Language;
  prompt_text: string;
  duration_sec: number;
  transcript: string;
  clarity_pacing: number;
  clarity_endings: number;
  clarity_flow: number;
}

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

export default function SpeakLabPage() {
  const { learningLanguages } = useLearningLanguages();
  const [selectedLang, setLang] = useState<Language>('en');
  const lang = learningLanguages.includes(selectedLang) ? selectedLang : learningLanguages[0];
  const [promptIndex, setPromptIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [transcript, setTranscript] = useState('');
  const [pacing, setPacing] = useState(4);
  const [endings, setEndings] = useState(4);
  const [flow, setFlow] = useState(4);
  const [savedMsg, setSavedMsg] = useState('');
  const [sessions, setSessions] = useState<SpeakingSessionRow[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const loadSessions = async () => {
    const res = await fetch('/api/speaking', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setSessions(data.sessions ?? []);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/speaking', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setSessions(data.sessions ?? []);
      })
      .catch(() => {});
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.resumeState?.lastLang) setLang(d.resumeState.lastLang);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, audioUrl]);

  const prompts = SPEAKING_PROMPTS[lang];
  const activePrompt = prompts[promptIndex % prompts.length];

  const startRecording = async () => {
    setSavedMsg('');
    setTranscript('');
    setElapsedSec(0);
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
        rec.lang = LANGUAGES[lang].speechLocale;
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
      setSavedMsg('Microphone permission is needed to record.');
    }
  };

  const stopRecording = () => {
    setRecording(false);
    mediaRecorderRef.current?.stop();
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
  };

  const saveSession = async () => {
    const duration = Math.max(1, elapsedSec);
    const res = await fetch('/api/speaking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang,
        promptText: activePrompt,
        durationSec: duration,
        transcript,
        clarityPacing: pacing,
        clarityEndings: endings,
        clarityFlow: flow,
      }),
    });

    if (res.ok) {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getLocalDateString(),
          lang,
          addSeconds: duration,
          speakingDone: true,
          clarityDone: true,
        }),
      });
      setSavedMsg('Session saved.');
      await loadSessions();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Language Underline Switcher */}
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Speaking &amp; Clarity</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {LANGUAGES[lang].clarityFocus}
          </p>
        </div>
        <div className="flex items-center gap-5">
          {learningLanguages.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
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

      {/* Main Focused Workspace */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 backdrop-blur-xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              2-Minute Solo Prompt
            </span>
            <p className="text-xl font-medium leading-snug">{activePrompt}</p>
          </div>
          <button
            type="button"
            onClick={() => setPromptIndex((i) => i + 1)}
            aria-label="Next prompt"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border-subtle)] py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white ${
                recording ? 'bg-rose-600' : 'bg-[var(--accent-primary)]'
              }`}
            >
              {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{recording ? 'Stop Recording' : 'Record Voice'}</span>
            </button>
            <span className="text-xl font-semibold tabular-nums">
              {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:
              {String(elapsedSec % 60).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(activePrompt, lang, 0.85)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-elevated)]"
            >
              <Volume2 className="h-4 w-4" />
              <span>Shadow 0.85x</span>
            </button>
            <button
              type="button"
              onClick={() => speakText(activePrompt, lang, 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-elevated)]"
            >
              <Volume2 className="h-4 w-4" />
              <span>Shadow 1.0x</span>
            </button>
          </div>
        </div>

        {audioUrl && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <audio ref={audioRef} controls src={audioUrl} className="w-full" />
            <button
              type="button"
              onClick={() => setPlaybackRate((r) => (r === 1 ? 0.85 : 1))}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium"
            >
              <Gauge className="h-3.5 w-3.5" />
              <span>{playbackRate}x</span>
            </button>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Transcript / Clarity Notes
            </label>
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={4}
              placeholder="Your spoken words appear here..."
              className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm"
            />
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-[var(--text-secondary)]">Clarity Self-Check</div>
            {[
              { label: 'Calm pacing', value: pacing, set: setPacing },
              { label: 'Clear endings & vowels', value: endings, set: setEndings },
              { label: 'Direct flow', value: flow, set: setFlow },
            ].map((m) => (
              <div key={m.label} className="flex items-center justify-between">
                <span className="text-sm">{m.label}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => m.set(n)}
                      className={`h-8 w-8 rounded-lg border text-xs font-medium transition-colors ${
                        m.value >= n
                          ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between pt-2">
              {savedMsg ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {savedMsg}
                </span>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={saveSession}
                className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
              >
                Save Session
              </button>
            </div>
          </div>
        </div>
      </section>

      {sessions.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Recent Sessions</h2>
          <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 backdrop-blur-xl">
            {sessions.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="truncate">
                  <strong className="mr-2 uppercase text-xs text-[var(--text-secondary)]">{s.lang}</strong>
                  {s.prompt_text}
                </span>
                <span className="shrink-0 text-xs text-[var(--text-secondary)] tabular-nums">
                  {s.duration_sec}s
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

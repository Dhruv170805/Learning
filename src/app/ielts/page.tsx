'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  RefreshCw,
  Volume2,
  CheckCircle2,
  Copy,
  CheckCheck,
  AlertCircle,
} from 'lucide-react';
import {
  countFillerWords,
  countWords,
  estimateWpm,
  evaluateWritingTarget,
  IELTS_LISTENING_TESTS,
  IELTS_READING_TESTS,
  IELTS_SPEAKING_PROMPTS,
  IELTS_WRITING_PROMPTS,
  type IeltsSpeakingPart,
} from '@/lib/ielts';
import { IeltsQuizPanel } from '@/components/IeltsQuizPanel';
import { getLocalDateString } from '@/lib/languages';
import { speakText } from '@/lib/speech';

interface GrammarMatch {
  message: string;
  snippet: string;
  suggestions: string[];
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

  // Writing state
  const [writingIdx, setWritingIdx] = useState(0);
  const [essay, setEssay] = useState('');
  const [checking, setChecking] = useState(false);
  const [savingWrite, setSavingWrite] = useState(false);
  const [matches, setMatches] = useState<GrammarMatch[]>([]);
  const [checkMsg, setCheckMsg] = useState('');
  const [writeNotice, setWriteNotice] = useState('');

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

  const activeWritePrompt = IELTS_WRITING_PROMPTS[writingIdx % IELTS_WRITING_PROMPTS.length];
  const essayWords = countWords(essay);
  const essayTarget = evaluateWritingTarget(essayWords, activeWritePrompt.minWords);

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
      )}
    </div>
  );
}

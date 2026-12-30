'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Play, Pause, RotateCcw, Download, ArrowRight, Volume2, RefreshCw, Shuffle, Smartphone } from 'lucide-react';
import { getLocalDateString, getSuggestedLanguageForHour, LANGUAGES } from '@/lib/languages';
import { useUiLang } from '@/lib/i18n';
import { useLearningLanguages } from '@/lib/learningLanguages';
import {
  getVoicePrefs,
  loadVoices,
  saveVoicePrefs,
  speakText,
  type VoicePrefsMap,
} from '@/lib/speech';
import {
  requestNativeNotificationPermission,
  sendNativeNotification,
} from '@/lib/notifications';
import { LanguageLedger, type DailyLogItem } from '@/components/LanguageLedger';
import { WordOfTheVisit } from '@/components/WordOfTheVisit';
import { SmartPlanCard } from '@/components/SmartPlanCard';
import { VoiceSettingsPanel } from '@/components/VoiceSettingsPanel';
import { TimePicker } from '@/components/ui/TimePicker';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { createClient } from '@/lib/supabase/client';
import type { Language, RemindersConfig, ResumeState } from '@/lib/schemas';

interface DailyLogRow extends DailyLogItem {
  date?: string;
}

interface StudioState {
  today: string;
  reminders: RemindersConfig;
  resumeState: ResumeState;
  todayLogs: DailyLogRow[];
  streakDays: number;
  dueByLang: Record<Language, number>;
  totals: {
    totalSeconds: number;
    totalJournals: number;
    totalSpeaks: number;
    totalBridges: number;
    totalCards: number;
    masteredCards: number;
  };
}

const VOICE_GREETINGS: Record<Language, string> = {
  en: 'Good morning. Take a calm breath and speak clearly today.',
  fr: 'Bonjour. Prenez votre temps et parlez avec clarté.',
  de: 'Guten Abend. Sprechen Sie ruhig, klar und ohne Eile.',
};

const FALLBACK_QUOTES: Array<{ text: string; author: string }> = [
  { text: 'Clarity is kindness. Say the simple true thing first.', author: '17Cadence' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { text: 'To have another language is to possess a second soul.', author: 'Charlemagne' },
  { text: 'Small daily improvements over time lead to lasting fluency.', author: '17Cadence' },
  { text: 'Think in the language you speak, and words begin to find you.', author: '17Cadence' },
];

const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getUserTimezoneHour(): number {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const raw = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      hour12: false,
      timeZone: tz,
    }).format(new Date());
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed % 24 : new Date().getHours();
  } catch {
    return new Date().getHours();
  }
}

type DayPart = 'lateNight' | 'earlyMorning' | 'morning' | 'afternoon' | 'evening' | 'night';

const GREETING_POOL: Record<Language, Record<DayPart, string[]>> = {
  en: {
    lateNight: ['Late night session', 'Quiet midnight practice', 'Burning the midnight oil', 'Still going strong'],
    earlyMorning: ['Early morning', 'Fresh start', 'Quiet morning focus', 'Bright and early'],
    morning: ['Good morning', 'Ready to speak clearly', 'Crisp morning session', 'Morning momentum'],
    afternoon: ['Good afternoon', 'Midday reset', 'Steady afternoon flow', 'Keep the rhythm'],
    evening: ['Good evening', 'Golden hour practice', 'Evening wind-down', 'Unwind and practice'],
    night: ['Calm night session', 'Easy evening review', 'One last practice', 'Quiet night focus'],
  },
  fr: {
    lateNight: ['Session nocturne', 'Calme de minuit', 'Travail de nuit', 'Toujours motivé'],
    earlyMorning: ['Bon début de matinée', 'Nouveau départ', 'Matinée sereine', 'Tôt et concentré'],
    morning: ['Bonjour', 'Belle matinée', 'Matinée productive', 'Prêt à pratiquer'],
    afternoon: ['Bon après-midi', 'Pause de midi', 'Bel élan', 'Gardez le rythme'],
    evening: ['Bonsoir', 'Session du soir', 'Fin de journée calme', 'Moment de pratique'],
    night: ['Douce soirée', 'Dernière révision', 'Soirée tranquille', 'Calme nocturne'],
  },
  de: {
    lateNight: ['Späte Lernsession', 'Ruhige Nachtstunde', 'Noch hellwach', 'Nachteulen-Session'],
    earlyMorning: ['Früher Start', 'Frischer Morgen', 'Ruhiger Auftakt', 'Morgenfokus'],
    morning: ['Guten Morgen', 'Bereit für heute', 'Klarer Morgen', 'Guter Start'],
    afternoon: ['Guten Tag', 'Mittagspause nutzen', 'Bleib im Rhythmus', 'Starker Nachmittag'],
    evening: ['Guten Abend', 'Abend-Session', 'Ruhiger Ausklang', 'Zeit zum Üben'],
    night: ['Gute Nacht-Session', 'Letzte Wiederholung', 'Entspannter Abend', 'Stille Übungszeit'],
  },
};

function getDaySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000);
}

function getDynamicGreeting(hour: number, uiLang: Language, userName: string): string {
  const part: DayPart =
    hour < 5
      ? 'lateNight'
      : hour < 9
        ? 'earlyMorning'
        : hour < 12
          ? 'morning'
          : hour < 17
            ? 'afternoon'
            : hour < 21
              ? 'evening'
              : 'night';
  const list = GREETING_POOL[uiLang][part];
  const phrase = list[getDaySeed() % list.length];
  const first = userName.trim().split(/\s+/)[0];
  return first ? `${phrase}, ${first}` : phrase;
}

export default function StudioHomePage() {
  const { uiLang, t } = useUiLang();
  const { learningLanguages } = useLearningLanguages();
  const [state, setState] = useState<StudioState | null>(null);
  const [userName, setUserName] = useState('');
  const [liveHour, setLiveHour] = useState(9);
  const [recentLogs, setRecentLogs] = useState<DailyLogRow[]>([]);
  const [activeLang, setActiveLang] = useState<Language>('en');
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [targetMinutes, setTargetMinutes] = useState(20);
  const [savedNotice, setSavedNotice] = useState('');
  const [dailyQuote, setDailyQuote] = useState<{ text: string; author: string } | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [voicePrefs, setVoicePrefs] = useState<VoicePrefsMap>(() => getVoicePrefs());
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const dateLabel = mounted
    ? new Date().toLocaleDateString(LANGUAGES[uiLang].speechLocale, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      })
    : '';
  const [voicesTick, setVoicesTick] = useState(0);
  const pendingSecondsRef = useRef(0);

  const loadState = useCallback(async () => {
    const [stateRes, logsRes, quoteRes] = await Promise.all([
      fetch('/api/state', { cache: 'no-store' }),
      fetch('/api/logs', { cache: 'no-store' }),
      fetch('/api/quote', { cache: 'no-store' }),
    ]);
    if (stateRes.ok) {
      const data = (await stateRes.json()) as StudioState;
      setState(data);
      setTargetMinutes(data.reminders.dailyTargetMinutes);
      const suggested = getSuggestedLanguageForHour(new Date().getHours());
      setActiveLang(data.resumeState.lastLang || suggested);
    }
    if (logsRes.ok) {
      const logData = await logsRes.json();
      setRecentLogs(logData.logs ?? []);
    }
    if (quoteRes.ok) {
      const q = await quoteRes.json();
      if (q?.text) setDailyQuote({ text: q.text, author: q.author });
    }
  }, []);

  useEffect(() => {
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        loadVoices();
        setVoicesTick((tick) => tick + 1);
      };
    }
    const timer = setTimeout(() => {
      setLiveHour(getUserTimezoneHour());
      setVoicePrefs(getVoicePrefs());
      loadState().catch(() => {});
      try {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data }) => {
          const metaName = data?.user?.user_metadata?.full_name;
          if (typeof metaName === 'string' && metaName.trim()) {
            setUserName(metaName.trim());
          }
        });
      } catch {
        // ignore if env vars are absent during static render
      }
    }, 0);
    const hourInterval = setInterval(() => {
      setLiveHour(getUserTimezoneHour());
    }, 30_000);
    return () => {
      clearTimeout(timer);
      clearInterval(hourInterval);
    };
  }, [loadState]);

  const flushTimerSeconds = useCallback(
    async (secondsToSave: number, lang: Language) => {
      if (secondsToSave <= 0) return;
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: getLocalDateString(),
          lang,
          addSeconds: secondsToSave,
        }),
      });
      await loadState();
    },
    [loadState]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSessionSeconds((s) => s + 1);
      pendingSecondsRef.current += 1;
      if (pendingSecondsRef.current >= 15) {
        const chunk = pendingSecondsRef.current;
        pendingSecondsRef.current = 0;
        flushTimerSeconds(chunk, activeLang).catch(() => {});
      }
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, activeLang, flushTimerSeconds]);

  const handleToggleTimer = async () => {
    if (timerRunning) {
      setTimerRunning(false);
      const chunk = pendingSecondsRef.current;
      pendingSecondsRef.current = 0;
      await flushTimerSeconds(chunk, activeLang);
    } else {
      setTimerRunning(true);
    }
  };

  const handleResetTimer = async () => {
    setTimerRunning(false);
    const chunk = pendingSecondsRef.current;
    pendingSecondsRef.current = 0;
    await flushTimerSeconds(chunk, activeLang);
    setSessionSeconds(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || tag === 'a' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      setTimerRunning((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNextQuote = () => {
    const nextIdx = (quoteIdx + 1) % FALLBACK_QUOTES.length;
    setQuoteIdx(nextIdx);
    setDailyQuote(FALLBACK_QUOTES[nextIdx]);
  };

  const handleSelectLanguage = async (lang: Language) => {
    if (timerRunning && pendingSecondsRef.current > 0) {
      const chunk = pendingSecondsRef.current;
      pendingSecondsRef.current = 0;
      await flushTimerSeconds(chunk, activeLang);
    }
    setActiveLang(lang);
    await fetch('/api/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeState: { lastLang: lang } }),
    });
  };

  const toggleChecklist = async (
    lang: Language,
    field: 'speakingDone' | 'clarityDone' | 'thoughtDone' | 'writingDone',
    currentVal: boolean
  ) => {
    await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: getLocalDateString(),
        lang,
        [field]: !currentVal,
      }),
    });
    await loadState();
  };

  const saveReminders = async (next: RemindersConfig) => {
    setState((prev) => (prev ? { ...prev, reminders: next } : prev));
    await fetch('/api/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reminders: next }),
    });
    setSavedNotice('Saved');
    setTimeout(() => setSavedNotice(''), 2000);
  };

  const enableBrowserNotifications = async () => {
    if (!state) return;
    if (!state.reminders.notificationsEnabled) {
      const result = await requestNativeNotificationPermission();
      if (!result.ok) {
        setSavedNotice(result.reason ?? 'Permission denied');
        return;
      }
      await saveReminders({ ...state.reminders, notificationsEnabled: true });
      await sendNativeNotification(
        '17Cadence Alerts Enabled',
        'OS notifications are ready for Windows, macOS, Android, and iOS Home Screen.',
        '/'
      );
      return;
    }
    await saveReminders({ ...state.reminders, notificationsEnabled: false });
  };

  const handleShuffleReminders = async () => {
    if (!state) return;
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'shuffle' }),
      });
      if (!res.ok) {
        setSavedNotice('Could not shuffle plan times.');
        return;
      }
      const data = await res.json();
      const next = data.reminders as RemindersConfig;
      setState((prev) => (prev ? { ...prev, reminders: next } : prev));
      setSavedNotice(`Plan shuffled: EN ${next.en} • FR ${next.fr} • DE ${next.de}`);
      setTimeout(() => setSavedNotice(''), 4000);
    } catch {
      setSavedNotice('Network error while shuffling plan.');
    }
  };

  const handleTestNotification = async () => {
    try {
      const date = getLocalDateString();
      const res = await fetch(`/api/reminders?date=${encodeURIComponent(date)}`);
      if (!res.ok) {
        setSavedNotice('Could not fetch reminder preview.');
        return;
      }
      const data = await res.json();
      const payload = data.payload as { title: string; body: string; url: string };
      const sent = await sendNativeNotification(payload.title, payload.body, payload.url);
      setSavedNotice(sent.ok ? `Sent: ${payload.body}` : (sent.reason ?? 'Could not send alert.'));
      setTimeout(() => setSavedNotice(''), 4000);
    } catch {
      setSavedNotice('Network error while sending alert preview.');
    }
  };

  const logMap: Record<Language, DailyLogItem> = {
    en: { lang: 'en', seconds_practiced: 0, speaking_done: 0, clarity_done: 0, thought_done: 0, writing_done: 0 },
    fr: { lang: 'fr', seconds_practiced: 0, speaking_done: 0, clarity_done: 0, thought_done: 0, writing_done: 0 },
    de: { lang: 'de', seconds_practiced: 0, speaking_done: 0, clarity_done: 0, thought_done: 0, writing_done: 0 },
  };
  if (state) {
    for (const row of state.todayLogs) {
      logMap[row.lang] = row;
    }
  }

  const totalDue = state
    ? learningLanguages.reduce((sum, code) => sum + state.dueByLang[code], 0)
    : 0;
  const todayTotalMinutes = Math.round(
    learningLanguages.reduce((sum, code) => sum + logMap[code].seconds_practiced, 0) / 60
  );
  const dailyGoalTotal = targetMinutes * learningLanguages.length;
  const overallDailyPct = Math.min(100, Math.round((todayTotalMinutes / Math.max(1, dailyGoalTotal)) * 100));

  const todayStr = getLocalDateString();
  const last14Days = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - idx));
    const dateStr = getLocalDateString(d);
    const matching = recentLogs.filter((r) => r.date === dateStr);
    const mins = Math.round(
      matching.reduce((sum, r) => sum + r.seconds_practiced, 0) / 60
    );
    const dayDone = matching.some(
      (r) =>
        r.seconds_practiced > 0 || r.speaking_done === 1 || r.writing_done === 1 || r.thought_done === 1
    );
    return {
      dateStr,
      mins,
      isToday: dateStr === todayStr,
      label: WEEKDAY_LETTERS[d.getDay()],
      active: dayDone,
    };
  });

  const updateVoicePref = (
    code: Language,
    patch: Partial<{ voiceURI: string; rate: number; pitch: number }>
  ) => {
    const next: VoicePrefsMap = {
      ...voicePrefs,
      [code]: { ...voicePrefs[code], ...patch },
    };
    setVoicePrefs(next);
    saveVoicePrefs(next);
  };

  const formatClock = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const isLoadingState = !state;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <time
            dateTime={state?.today}
            className="block min-h-[16px] text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
          >
            {dateLabel}
          </time>
          <p className="min-h-[20px] text-sm font-medium text-[var(--accent-primary)]">
            {mounted ? getDynamicGreeting(liveHour, uiLang, userName) : ''}
          </p>
          <h1 className="font-editorial text-4xl font-normal tracking-[-0.01em] sm:text-5xl">
            {t.home.headline}
          </h1>
          {dailyQuote && (
            <div className="flex items-start gap-2 pt-0.5">
              <p className="text-sm italic text-[var(--text-secondary)]">
                &ldquo;{dailyQuote.text}&rdquo; —{' '}
                <span className="not-italic font-medium">{dailyQuote.author}</span>
              </p>
              <button
                type="button"
                onClick={() => speakText(dailyQuote.text, 'en')}
                aria-label="Listen to daily quote"
                title="Listen to quote"
                className="shrink-0 rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNextQuote}
                aria-label="Next quote"
                title="Next quote"
                className="shrink-0 rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href={state?.resumeState.lastPath && state.resumeState.lastPath !== '/' ? state.resumeState.lastPath : '/learn'}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] transition-opacity hover:opacity-90"
          >
            <span>
              {state && state.resumeState.lastPath !== '/'
                ? `${t.home.resume} ${LANGUAGES[state.resumeState.lastLang].name}`
                : t.home.startLesson}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="/api/export"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium backdrop-blur-md hover:bg-[var(--bg-elevated)]"
          >
            <Download className="h-4 w-4" />
            <span>{t.home.backup}</span>
          </a>
        </div>
      </section>

      {/* Open Horizontal KPI Strip */}
      <section className="grid grid-cols-2 gap-6 border-b border-[var(--border-subtle)] pb-6 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[var(--border-subtle)]">
        <div className="md:pr-6">
          <div className="text-xs text-[var(--text-secondary)]">{t.home.dailyGoal}</div>
          {isLoadingState ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
          ) : (
            <div className="mt-1 text-3xl font-semibold tabular-nums">{overallDailyPct}%</div>
          )}
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {isLoadingState ? (
              <span className="inline-block h-3 w-20 animate-pulse rounded bg-[var(--bg-elevated)]" />
            ) : (
              `${todayTotalMinutes} / ${dailyGoalTotal} ${t.home.minToday}`
            )}
          </div>
        </div>
        <div className="md:px-6">
          <div className="text-xs text-[var(--text-secondary)]">{t.home.streak}</div>
          {isLoadingState ? (
            <div className="mt-2 h-8 w-14 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
          ) : (
            <div className="mt-1 text-3xl font-semibold tabular-nums">{state.streakDays}d</div>
          )}
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {last14Days.filter((d) => d.active).length} / 14 {t.home.recentDays}
          </div>
        </div>
        <div className="md:px-6">
          <div className="text-xs text-[var(--text-secondary)]">{t.home.activeOutput}</div>
          {isLoadingState ? (
            <div className="mt-2 h-8 w-12 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
          ) : (
            <div className="mt-1 text-3xl font-semibold tabular-nums">
              {state.totals.totalSpeaks + state.totals.totalJournals}
            </div>
          )}
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {isLoadingState ? (
              <span className="inline-block h-3 w-24 animate-pulse rounded bg-[var(--bg-elevated)]" />
            ) : (
              `${state.totals.totalSpeaks} ${t.home.speaks} • ${state.totals.totalJournals} ${t.home.journals}`
            )}
          </div>
        </div>
        <div className="md:pl-6">
          <div className="text-xs text-[var(--text-secondary)]">{t.home.thoughtMastery}</div>
          {isLoadingState ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
          ) : (
            <div className="mt-1 text-3xl font-semibold tabular-nums">
              {state.totals.masteredCards}/{state.totals.totalCards}
            </div>
          )}
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {totalDue} {t.home.dueReview}
          </div>
        </div>
      </section>

      <SmartPlanCard
        onPlanUpdated={(perLangMinutes) => {
          setTargetMinutes(perLangMinutes);
          loadState().catch(() => {});
        }}
      />

      <WordOfTheVisit learningLanguages={learningLanguages} />

      {/* Dimensional 7 / 5 Asymmetric Workspace Split */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-surface)] backdrop-blur-2xl space-y-8">
          <div className="space-y-5">
            <div className="flex items-center gap-6">
              {learningLanguages.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectLanguage(code)}
                  className={`border-b-2 pb-1.5 text-sm font-medium transition-colors ${
                    activeLang === code
                      ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {LANGUAGES[code].name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <output className="font-mono-num text-5xl font-medium tabular-nums tracking-tight">
                {formatClock(sessionSeconds)}
              </output>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] active:scale-95"
                >
                  {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{timerRunning ? t.home.pause : t.home.startTimer}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  aria-label="Reset timer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.home.autoSaves}{' '}
              <span className="hidden sm:inline text-[var(--text-secondary)]/80">
                (Press <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1 py-0.5 font-mono-num text-[10px]">Space</kbd> to start/pause.)
              </span>
            </p>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>{t.home.rhythm14}</span>
              <span>
                {last14Days.filter((d) => d.active).length} / 14 {t.home.days}
              </span>
            </div>
            <div className="grid grid-cols-14 gap-1.5">
              {last14Days.map((d) => (
                <div
                  key={d.dateStr}
                  className="flex flex-col items-center gap-1"
                  title={`${d.dateStr} • ${d.mins} min${d.isToday ? ' (Today)' : ''}`}
                >
                  <div
                    className={`h-8 w-full rounded-md transition-colors ${
                      d.active ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-elevated)]'
                    } ${d.isToday ? 'ring-1 ring-[var(--accent-primary)]/70' : ''}`}
                  />
                  <span
                    className={`text-[10px] ${
                      d.isToday ? 'font-semibold text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <LanguageLedger
          logMap={logMap}
          languages={learningLanguages}
          targetMinutes={targetMinutes}
          greetings={VOICE_GREETINGS}
          labels={t.home.checklist}
          onToggleChecklist={toggleChecklist}
        />
      </section>

      {/* Quiet Reminder Schedule & Voice Options */}
      <section className="grid gap-8 border-t border-[var(--border-subtle)] pt-8 lg:grid-cols-2">
        {state ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">{t.home.reminders}</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {savedNotice || t.home.remindersSub}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleShuffleReminders}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Shuffle Plan</span>
                </button>
                {state.reminders.notificationsEnabled && (
                  <button
                    type="button"
                    onClick={handleTestNotification}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
                  >
                    Preview Alert
                  </button>
                )}
                <button
                  type="button"
                  onClick={enableBrowserNotifications}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium backdrop-blur-md"
                >
                  {state.reminders.notificationsEnabled ? t.home.alertsOn : t.home.enableAlerts}
                </button>
              </div>
            </div>

            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
              {learningLanguages.map((code) => (
                <div key={code} className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                  <span>{LANGUAGES[code].name}</span>
                  <TimePicker
                    ariaLabel={`${LANGUAGES[code].name} reminder time`}
                    value={state.reminders[code]}
                    onChange={(val) => saveReminders({ ...state.reminders, [code]: val })}
                  />
                </div>
              ))}
              <div className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                <span>Goal (min)</span>
                <NumberStepper
                  ariaLabel="daily goal minutes"
                  value={state.reminders.dailyTargetMinutes}
                  min={5}
                  max={180}
                  step={5}
                  onChange={(val) => {
                    setTargetMinutes(val);
                    saveReminders({ ...state.reminders, dailyTargetMinutes: val });
                  }}
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
              <span>
                <strong className="font-medium text-[var(--text-primary)]">Phone App (PWA):</strong>{' '}
                On iPhone, open in Safari → Share → <strong>Add to Home Screen</strong>. On Android, open in Chrome → Menu → <strong>Install app</strong> for full-screen mode &amp; native alerts.
              </span>
            </div>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          />
        )}

        <VoiceSettingsPanel
          mounted={mounted}
          voicesTick={voicesTick}
          voicePrefs={voicePrefs}
          languages={learningLanguages}
          greetings={VOICE_GREETINGS}
          title={t.home.voiceOptions}
          subtitle={t.home.voiceSub}
          onUpdatePref={updateVoicePref}
        />
      </section>
    </div>
  );
}

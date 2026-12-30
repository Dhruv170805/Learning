import { getDb, getStateValue, setStateValue } from '@/lib/db';
import { getLocalDateString } from '@/lib/languages';
import type {
  JournalDraft,
  Language,
  RemindersConfig,
  ResumeState,
} from '@/lib/schemas';

const EMPTY_DRAFT: JournalDraft = {
  lineHappened: '',
  lineFelt: '',
  lineLearned: '',
  lineOpinion: '',
  lineTomorrow: '',
};

const DEFAULT_REMINDERS: RemindersConfig = {
  en: '08:30',
  fr: '13:00',
  de: '19:30',
  notificationsEnabled: false,
  dailyTargetMinutes: 20,
};

export function computeStreak(datesWithActivity: string[], today: string): number {
  const activeSet = new Set(datesWithActivity);
  let streak = 0;
  const cursor = new Date(`${today}T12:00:00`);

  if (!activeSet.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const iso = getLocalDateString(cursor);
    if (activeSet.has(iso)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getStudioState() {
  const db = getDb();
  const today = getLocalDateString();
  const nowIso = new Date().toISOString();

  const reminders = getStateValue<RemindersConfig>('reminders', DEFAULT_REMINDERS);
  const resumeState = getStateValue<ResumeState>('resume_state', {
    lastPath: '/',
    lastLang: 'en',
    lastPromptIndex: 0,
    updatedAt: nowIso,
  });

  const journalDrafts = getStateValue<Record<Language, JournalDraft>>('journal_drafts', {
    en: EMPTY_DRAFT,
    fr: EMPTY_DRAFT,
    de: EMPTY_DRAFT,
  });

  const todayLogs = db
    .prepare(
      'SELECT lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done FROM daily_logs WHERE date = ?'
    )
    .all(today);

  const activityDates = db
    .prepare(
      'SELECT DISTINCT date FROM daily_logs WHERE seconds_practiced > 0 OR speaking_done = 1 OR writing_done = 1 OR thought_done = 1'
    )
    .all() as Array<{ date: string }>;

  const streakDays = computeStreak(
    activityDates.map((r) => r.date),
    today
  );

  const dueRows = db
    .prepare('SELECT lang, COUNT(*) as count FROM srs_cards WHERE next_review_at <= ? GROUP BY lang')
    .all(nowIso) as Array<{ lang: Language; count: number }>;

  const dueByLang: Record<Language, number> = { en: 0, fr: 0, de: 0 };
  for (const row of dueRows) {
    dueByLang[row.lang] = row.count;
  }

  const totals = db
    .prepare(
      `SELECT
        (SELECT COALESCE(SUM(seconds_practiced), 0) FROM daily_logs) as totalSeconds,
        (SELECT COUNT(*) FROM journal_entries) as totalJournals,
        (SELECT COUNT(*) FROM speaking_sessions) as totalSpeaks,
        (SELECT COUNT(*) FROM bridge_entries) as totalBridges,
        (SELECT COUNT(*) FROM srs_cards) as totalCards,
        (SELECT COUNT(*) FROM srs_cards WHERE repetitions >= 2) as masteredCards`
    )
    .get();

  return {
    today,
    reminders,
    resumeState,
    journalDrafts,
    todayLogs,
    streakDays,
    dueByLang,
    totals,
  };
}

export function patchStudioState(input: {
  resumeState?: Partial<ResumeState>;
  reminders?: RemindersConfig;
  journalDraft?: { lang: Language; draft: JournalDraft };
}): void {
  if (input.resumeState) {
    const current = getStateValue<ResumeState>('resume_state', {
      lastPath: '/',
      lastLang: 'en',
      lastPromptIndex: 0,
      updatedAt: new Date().toISOString(),
    });
    setStateValue('resume_state', {
      ...current,
      ...input.resumeState,
      updatedAt: new Date().toISOString(),
    });
  }

  if (input.reminders) {
    setStateValue('reminders', input.reminders);
  }

  if (input.journalDraft) {
    const drafts = getStateValue<Record<Language, JournalDraft>>('journal_drafts', {
      en: EMPTY_DRAFT,
      fr: EMPTY_DRAFT,
      de: EMPTY_DRAFT,
    });
    drafts[input.journalDraft.lang] = input.journalDraft.draft;
    setStateValue('journal_drafts', drafts);
  }
}

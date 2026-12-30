import type { SupabaseClient } from '@supabase/supabase-js';
import { getLocalDateString } from '@/lib/languages';
import { STARTER_BRIDGES, STARTER_CARDS } from '@/lib/seed';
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

export function isWeekendDate(isoDate: string): boolean {
  const day = new Date(`${isoDate}T12:00:00`).getDay();
  return day === 0 || day === 6;
}

export function computeStreak(
  datesWithActivity: string[],
  today: string,
  options?: { skipWeekends?: boolean }
): number {
  const skipWeekends = Boolean(options?.skipWeekends);
  const activeSet = new Set(datesWithActivity);
  let streak = 0;
  const cursor = new Date(`${today}T12:00:00`);

  if (!activeSet.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let guard = 0; guard < 3650; guard += 1) {
    const iso = getLocalDateString(cursor);
    if (activeSet.has(iso)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (skipWeekends && isWeekendDate(iso)) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export async function getUserStateValue<T>(
  supabase: SupabaseClient,
  userId: string,
  key: string,
  fallback: T
): Promise<T> {
  const { data } = await supabase
    .from('app_state')
    .select('value')
    .eq('user_id', userId)
    .eq('key', key)
    .maybeSingle();

  if (!data || data.value === undefined || data.value === null) {
    return fallback;
  }
  return data.value as T;
}

export async function setUserStateValue(
  supabase: SupabaseClient,
  userId: string,
  key: string,
  value: unknown
): Promise<void> {
  const { error } = await supabase.from('app_state').upsert(
    {
      user_id: userId,
      key,
      value,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,key' }
  );
  if (error) throw new Error(error.message);
}

async function ensureStarterData(supabase: SupabaseClient, userId: string): Promise<void> {
  const nowIso = new Date().toISOString();

  const [{ count: cardCount }, { count: bridgeCount }] = await Promise.all([
    supabase
      .from('srs_cards')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('bridge_entries')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId),
  ]);

  if ((cardCount ?? 0) === 0) {
    await supabase.from('srs_cards').insert(
      STARTER_CARDS.map((card) => ({
        user_id: userId,
        lang: card.lang,
        concept_label: card.conceptLabel,
        concept_category: card.conceptCategory,
        target_phrase: card.targetPhrase,
        gender: card.gender,
        clarity_tip: card.clarityTip,
        example_sentence: card.exampleSentence,
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        next_review_at: nowIso,
      }))
    );
  }

  if ((bridgeCount ?? 0) === 0) {
    await supabase.from('bridge_entries').insert(
      STARTER_BRIDGES.map((b) => ({
        user_id: userId,
        topic: b.topic,
        en_text: b.enText,
        fr_text: b.frText,
        de_text: b.deText,
        created_at: nowIso,
      }))
    );
  }
}

export async function getStudioState(supabase: SupabaseClient, userId: string) {
  await ensureStarterData(supabase, userId);

  const today = getLocalDateString();
  const nowIso = new Date().toISOString();

  const [
    reminders,
    studyPlan,
    resumeState,
    journalDrafts,
    todayLogsRes,
    allLogsRes,
    cardsRes,
    journalsCountRes,
    speaksCountRes,
    bridgesCountRes,
  ] = await Promise.all([
    getUserStateValue<RemindersConfig>(supabase, userId, 'reminders', DEFAULT_REMINDERS),
    getUserStateValue<{ cadence?: string }>(supabase, userId, 'study_plan', { cadence: 'daily' }),
    getUserStateValue<ResumeState>(supabase, userId, 'resume_state', {
      lastPath: '/',
      lastLang: 'en',
      lastPromptIndex: 0,
      updatedAt: nowIso,
    }),
    getUserStateValue<Record<Language, JournalDraft>>(supabase, userId, 'journal_drafts', {
      en: EMPTY_DRAFT,
      fr: EMPTY_DRAFT,
      de: EMPTY_DRAFT,
    }),
    supabase
      .from('daily_logs')
      .select('lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done')
      .eq('user_id', userId)
      .eq('date', today),
    supabase
      .from('daily_logs')
      .select('date, seconds_practiced, speaking_done, writing_done, thought_done')
      .eq('user_id', userId),
    supabase
      .from('srs_cards')
      .select('lang, repetitions, next_review_at')
      .eq('user_id', userId),
    supabase.from('journal_entries').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('speaking_sessions').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('bridge_entries').select('*', { count: 'exact', head: true }).eq('user_id', userId),
  ]);

  const allLogs = allLogsRes.data ?? [];
  const activityDates = allLogs
    .filter((r) => r.seconds_practiced > 0 || r.speaking_done || r.writing_done || r.thought_done)
    .map((r) => r.date as string);
  const totalSeconds = allLogs.reduce((sum, r) => sum + (Number(r.seconds_practiced) || 0), 0);

  const cards = cardsRes.data ?? [];
  const dueByLang: Record<Language, number> = { en: 0, fr: 0, de: 0 };
  let masteredCards = 0;
  for (const c of cards) {
    if ((c.repetitions ?? 0) >= 2) masteredCards += 1;
    if (c.next_review_at && c.next_review_at <= nowIso) {
      dueByLang[c.lang as Language] += 1;
    }
  }

  return {
    today,
    reminders,
    resumeState,
    journalDrafts,
    todayLogs: (todayLogsRes.data ?? []).map((row) => ({
      lang: row.lang,
      seconds_practiced: row.seconds_practiced,
      speaking_done: row.speaking_done ? 1 : 0,
      clarity_done: row.clarity_done ? 1 : 0,
      thought_done: row.thought_done ? 1 : 0,
      writing_done: row.writing_done ? 1 : 0,
    })),
    streakDays: computeStreak(activityDates, today, {
      skipWeekends: studyPlan.cadence === 'weekly',
    }),
    dueByLang,
    totals: {
      totalSeconds,
      totalJournals: journalsCountRes.count ?? 0,
      totalSpeaks: speaksCountRes.count ?? 0,
      totalBridges: bridgesCountRes.count ?? 0,
      totalCards: cards.length,
      masteredCards,
    },
  };
}

export async function patchStudioState(
  supabase: SupabaseClient,
  userId: string,
  input: {
    resumeState?: Partial<ResumeState>;
    reminders?: RemindersConfig;
    journalDraft?: { lang: Language; draft: JournalDraft };
  }
): Promise<void> {
  if (input.resumeState) {
    const current = await getUserStateValue<ResumeState>(supabase, userId, 'resume_state', {
      lastPath: '/',
      lastLang: 'en',
      lastPromptIndex: 0,
      updatedAt: new Date().toISOString(),
    });
    await setUserStateValue(supabase, userId, 'resume_state', {
      ...current,
      ...input.resumeState,
      updatedAt: new Date().toISOString(),
    });
  }

  if (input.reminders) {
    await setUserStateValue(supabase, userId, 'reminders', input.reminders);
  }

  if (input.journalDraft) {
    const drafts = await getUserStateValue<Record<Language, JournalDraft>>(
      supabase,
      userId,
      'journal_drafts',
      { en: EMPTY_DRAFT, fr: EMPTY_DRAFT, de: EMPTY_DRAFT }
    );
    drafts[input.journalDraft.lang] = input.journalDraft.draft;
    await setUserStateValue(supabase, userId, 'journal_drafts', drafts);
  }
}

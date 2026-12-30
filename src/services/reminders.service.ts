import { randomInt } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import type { Language, RemindersConfig } from '@/lib/schemas';
import {
  computeStreak,
  getUserStateValue,
  isWeekendDate,
  setUserStateValue,
} from './state.service';

const DEFAULT_REMINDERS: RemindersConfig = {
  en: '08:30',
  fr: '13:00',
  de: '19:30',
  notificationsEnabled: false,
  dailyTargetMinutes: 20,
};

interface ReminderDispatchState {
  date: string;
  sent: Partial<Record<Language, boolean>>;
}

export interface ReminderPayload {
  lang: Language;
  title: string;
  body: string;
  url: string;
}

function serverRandomTimeInRange(startHour: number, endHour: number): string {
  const totalSlots = (endHour - startHour) * 12; // 5-minute steps
  const pick = randomInt(0, totalSlots);
  const totalMinutes = startHour * 60 + pick * 5;
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function generateServerPlanTimes(): { en: string; fr: string; de: string } {
  return {
    en: serverRandomTimeInRange(7, 10),
    fr: serverRandomTimeInRange(12, 15),
    de: serverRandomTimeInRange(18, 21),
  };
}

function formatProgressBody(params: {
  blockLabel: string;
  mins: number;
  targetMinutes: number;
  checksDone: number;
  streakDays: number;
}): string {
  const { blockLabel, mins, targetMinutes, checksDone, streakDays } = params;
  const remaining = Math.max(0, targetMinutes - mins);
  const progressPart =
    remaining === 0
      ? `Goal met (${mins}/${targetMinutes} min)`
      : `${mins}/${targetMinutes} min (${remaining} min left)`;
  const drillsPart = `${checksDone}/4 drills`;
  const streakPart = streakDays > 0 ? `${streakDays}d streak` : 'Start streak today';
  return `${blockLabel} • ${progressPart} • ${drillsPart} • ${streakPart}`;
}

export async function shuffleUserReminders(
  supabase: SupabaseClient,
  userId: string
): Promise<RemindersConfig> {
  const current = await getUserStateValue<RemindersConfig>(
    supabase,
    userId,
    'reminders',
    DEFAULT_REMINDERS
  );
  const times = generateServerPlanTimes();
  const next: RemindersConfig = { ...current, ...times };
  await setUserStateValue(supabase, userId, 'reminders', next);
  await setUserStateValue(supabase, userId, 'reminder_dispatch', {
    date: getLocalDateString(),
    sent: {},
  });
  return next;
}

export async function buildServerProgressReminder(
  supabase: SupabaseClient,
  userId: string,
  targetLang?: Language,
  localDate?: string
): Promise<ReminderPayload> {
  const date = localDate ?? getLocalDateString();
  const [reminders, studyPlan, todayLogsRes, allLogsRes] = await Promise.all([
    getUserStateValue<RemindersConfig>(supabase, userId, 'reminders', DEFAULT_REMINDERS),
    getUserStateValue<{ cadence?: string }>(supabase, userId, 'study_plan', { cadence: 'daily' }),
    supabase
      .from('daily_logs')
      .select('lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done')
      .eq('user_id', userId)
      .eq('date', date),
    supabase
      .from('daily_logs')
      .select('date, seconds_practiced, speaking_done, writing_done, thought_done')
      .eq('user_id', userId),
  ]);

  const todayRows = todayLogsRes.data ?? [];
  const allRows = allLogsRes.data ?? [];
  const activityDates = allRows
    .filter((r) => r.seconds_practiced > 0 || r.speaking_done || r.writing_done || r.thought_done)
    .map((r) => r.date as string);
  const streakDays = computeStreak(activityDates, date, {
    skipWeekends: studyPlan.cadence === 'weekly',
  });

  const byLang: Record<Language, { seconds: number; checks: number }> = {
    en: { seconds: 0, checks: 0 },
    fr: { seconds: 0, checks: 0 },
    de: { seconds: 0, checks: 0 },
  };
  for (const row of todayRows) {
    const code = row.lang as Language;
    if (byLang[code]) {
      byLang[code] = {
        seconds: Number(row.seconds_practiced) || 0,
        checks:
          (row.speaking_done ? 1 : 0) +
          (row.clarity_done ? 1 : 0) +
          (row.thought_done ? 1 : 0) +
          (row.writing_done ? 1 : 0),
      };
    }
  }

  const langs: Language[] = ['en', 'fr', 'de'];
  const focusLang =
    targetLang ??
    langs.reduce((best, code) => (byLang[code].seconds < byLang[best].seconds ? code : best));

  const mins = Math.round(byLang[focusLang].seconds / 60);
  const body = formatProgressBody({
    blockLabel: LANGUAGES[focusLang].blockLabel,
    mins,
    targetMinutes: reminders.dailyTargetMinutes,
    checksDone: byLang[focusLang].checks,
    streakDays,
  });

  return {
    lang: focusLang,
    title: `${LANGUAGES[focusLang].name} Practice Time`,
    body,
    url: '/speak',
  };
}

/**
 * Checks if a scheduled block reminder is due at the user's local date+HH:MM,
 * claiming it server-side in Supabase so it fires at most once per day across all devices.
 */
export async function checkAndClaimDueReminder(
  supabase: SupabaseClient,
  userId: string,
  localDate: string,
  hhmm: string
): Promise<{ due: ReminderPayload | null; notificationsEnabled: boolean }> {
  const [reminders, studyPlan, dispatchRaw] = await Promise.all([
    getUserStateValue<RemindersConfig>(supabase, userId, 'reminders', DEFAULT_REMINDERS),
    getUserStateValue<{ cadence?: string }>(supabase, userId, 'study_plan', { cadence: 'daily' }),
    getUserStateValue<ReminderDispatchState>(supabase, userId, 'reminder_dispatch', {
      date: localDate,
      sent: {},
    }),
  ]);

  if (studyPlan.cadence === 'weekly' && isWeekendDate(localDate)) {
    return { due: null, notificationsEnabled: reminders.notificationsEnabled };
  }

  const dispatch: ReminderDispatchState =
    dispatchRaw.date === localDate ? dispatchRaw : { date: localDate, sent: {} };

  const langs: Language[] = ['en', 'fr', 'de'];
  for (const lang of langs) {
    if (reminders[lang] === hhmm && !dispatch.sent[lang]) {
      const nextDispatch: ReminderDispatchState = {
        date: localDate,
        sent: { ...dispatch.sent, [lang]: true },
      };
      await setUserStateValue(supabase, userId, 'reminder_dispatch', nextDispatch);
      const payload = await buildServerProgressReminder(supabase, userId, lang, localDate);
      return {
        due: payload,
        notificationsEnabled: reminders.notificationsEnabled,
      };
    }
  }

  return {
    due: null,
    notificationsEnabled: reminders.notificationsEnabled,
  };
}

import type { SupabaseClient } from '@supabase/supabase-js';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import type { Language, RemindersConfig } from '@/lib/schemas';
import { getUserStateValue, setUserStateValue } from './state.service';
import { generateServerPlanTimes } from './reminders.service';

export type PlanCadence = 'daily' | 'weekly';
export type PlanWindow = 'morning' | 'balanced' | 'evening';

export interface StudyPlanConfig {
  cadence: PlanCadence;
  totalDailyMinutes: number;
  window: PlanWindow;
  daysPerWeek: number;
  updatedAt: string;
}

export interface SmartPlanBlock {
  lang: Language;
  name: string;
  targetMinutes: number;
  completedMinutes: number;
  nextSkill: 'Speaking' | 'Clarity' | 'Thought Drill' | 'Writing' | 'Complete';
  scheduledTime: string;
}

export interface SmartPlanResponse {
  config: StudyPlanConfig;
  perLangMinutes: number;
  todayCompletedMinutes: number;
  todayTargetMinutes: number;
  todayPct: number;
  blocks: SmartPlanBlock[];
  tip: string;
}

const DEFAULT_PLAN: StudyPlanConfig = {
  cadence: 'daily',
  totalDailyMinutes: 30,
  window: 'balanced',
  daysPerWeek: 7,
  updatedAt: new Date(0).toISOString(),
};

const DEFAULT_REMINDERS: RemindersConfig = {
  en: '08:30',
  fr: '13:00',
  de: '19:30',
  notificationsEnabled: false,
  dailyTargetMinutes: 20,
};

function normalizeLangs(raw: unknown): Language[] {
  if (!Array.isArray(raw)) return ['en', 'fr', 'de'];
  const clean = raw.filter(
    (c): c is Language => c === 'en' || c === 'fr' || c === 'de'
  );
  return clean.length > 0 ? Array.from(new Set(clean)) : ['en', 'fr', 'de'];
}

function pickNextSkill(row?: {
  speaking_done?: boolean;
  clarity_done?: boolean;
  thought_done?: boolean;
  writing_done?: boolean;
}): SmartPlanBlock['nextSkill'] {
  if (!row?.speaking_done) return 'Speaking';
  if (!row?.clarity_done) return 'Clarity';
  if (!row?.thought_done) return 'Thought Drill';
  if (!row?.writing_done) return 'Writing';
  return 'Complete';
}

function pickTimesForWindow(window: PlanWindow): { en: string; fr: string; de: string } {
  if (window === 'morning') return { en: '07:30', fr: '08:30', de: '09:30' };
  if (window === 'evening') return { en: '18:30', fr: '19:30', de: '20:30' };
  return generateServerPlanTimes();
}

export async function getSmartStudyPlan(
  supabase: SupabaseClient,
  userId: string,
  userLangsRaw?: unknown,
  localDate?: string
): Promise<SmartPlanResponse> {
  const date = localDate ?? getLocalDateString();
  const activeLangs = normalizeLangs(userLangsRaw);

  const [config, reminders, todayLogsRes] = await Promise.all([
    getUserStateValue<StudyPlanConfig>(supabase, userId, 'study_plan', DEFAULT_PLAN),
    getUserStateValue<RemindersConfig>(supabase, userId, 'reminders', DEFAULT_REMINDERS),
    supabase
      .from('daily_logs')
      .select('lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done')
      .eq('user_id', userId)
      .eq('date', date),
  ]);

  const perLangMinutes = Math.max(5, Math.round(config.totalDailyMinutes / activeLangs.length));
  const todayTargetMinutes = perLangMinutes * activeLangs.length;
  const rows = todayLogsRes.data ?? [];

  let todayCompletedMinutes = 0;
  const blocks: SmartPlanBlock[] = activeLangs.map((lang) => {
    const row = rows.find((r) => r.lang === lang);
    const completedMinutes = Math.round((Number(row?.seconds_practiced) || 0) / 60);
    todayCompletedMinutes += completedMinutes;
    return {
      lang,
      name: LANGUAGES[lang].name,
      targetMinutes: perLangMinutes,
      completedMinutes,
      nextSkill: pickNextSkill(row),
      scheduledTime: reminders[lang],
    };
  });

  const todayPct = Math.min(100, Math.round((todayCompletedMinutes / Math.max(1, todayTargetMinutes)) * 100));
  const nextIncomplete = blocks.find((b) => b.nextSkill !== 'Complete');

  const tip = nextIncomplete
    ? `Focus next on ${nextIncomplete.name} • ${nextIncomplete.nextSkill} (${Math.max(0, nextIncomplete.targetMinutes - nextIncomplete.completedMinutes)} min left).`
    : 'All blocks complete today. Great consistency!';

  return {
    config,
    perLangMinutes,
    todayCompletedMinutes,
    todayTargetMinutes,
    todayPct,
    blocks,
    tip,
  };
}

export async function saveSmartStudyPlan(
  supabase: SupabaseClient,
  userId: string,
  input: {
    cadence: PlanCadence;
    totalDailyMinutes: number;
    window: PlanWindow;
  },
  userLangsRaw?: unknown,
  localDate?: string
): Promise<SmartPlanResponse> {
  const activeLangs = normalizeLangs(userLangsRaw);
  const daysPerWeek = input.cadence === 'daily' ? 7 : 5;
  const perLangMinutes = Math.max(5, Math.round(input.totalDailyMinutes / activeLangs.length));

  const nextConfig: StudyPlanConfig = {
    cadence: input.cadence,
    totalDailyMinutes: input.totalDailyMinutes,
    window: input.window,
    daysPerWeek,
    updatedAt: new Date().toISOString(),
  };

  const currentReminders = await getUserStateValue<RemindersConfig>(
    supabase,
    userId,
    'reminders',
    DEFAULT_REMINDERS
  );
  const times = pickTimesForWindow(input.window);
  const nextReminders: RemindersConfig = {
    ...currentReminders,
    ...times,
    dailyTargetMinutes: perLangMinutes,
  };

  await Promise.all([
    setUserStateValue(supabase, userId, 'study_plan', nextConfig),
    setUserStateValue(supabase, userId, 'reminders', nextReminders),
  ]);

  return getSmartStudyPlan(supabase, userId, userLangsRaw, localDate);
}

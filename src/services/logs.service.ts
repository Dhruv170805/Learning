import type { SupabaseClient } from '@supabase/supabase-js';
import type { Language } from '@/lib/schemas';

export async function getRecentLogs(
  supabase: SupabaseClient,
  userId: string,
  limit: number = 42
) {
  const { data, error } = await supabase
    .from('daily_logs')
    .select('date, lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    date: row.date,
    lang: row.lang,
    seconds_practiced: row.seconds_practiced,
    speaking_done: row.speaking_done ? 1 : 0,
    clarity_done: row.clarity_done ? 1 : 0,
    thought_done: row.thought_done ? 1 : 0,
    writing_done: row.writing_done ? 1 : 0,
  }));
}

export async function recordDailyLog(
  supabase: SupabaseClient,
  userId: string,
  input: {
    date: string;
    lang: Language;
    addSeconds?: number;
    speakingDone?: boolean;
    clarityDone?: boolean;
    thoughtDone?: boolean;
    writingDone?: boolean;
  }
) {
  const now = new Date().toISOString();
  const addSeconds = input.addSeconds ?? 0;

  const { data: existing } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('date', input.date)
    .eq('lang', input.lang)
    .maybeSingle();

  const nextRow = {
    user_id: userId,
    date: input.date,
    lang: input.lang,
    seconds_practiced: (existing?.seconds_practiced ?? 0) + addSeconds,
    speaking_done: input.speakingDone !== undefined ? input.speakingDone : Boolean(existing?.speaking_done),
    clarity_done: input.clarityDone !== undefined ? input.clarityDone : Boolean(existing?.clarity_done),
    thought_done: input.thoughtDone !== undefined ? input.thoughtDone : Boolean(existing?.thought_done),
    writing_done: input.writingDone !== undefined ? input.writingDone : Boolean(existing?.writing_done),
    updated_at: now,
  };

  const { data, error } = await supabase
    .from('daily_logs')
    .upsert(nextRow, { onConflict: 'user_id,date,lang' })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

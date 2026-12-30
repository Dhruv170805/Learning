import type { SupabaseClient } from '@supabase/supabase-js';
import type { JournalDraft, Language } from '@/lib/schemas';
import { getUserStateValue, setUserStateValue } from './state.service';

const EMPTY_DRAFT: JournalDraft = {
  lineHappened: '',
  lineFelt: '',
  lineLearned: '',
  lineOpinion: '',
  lineTomorrow: '',
};

export async function listJournalEntries(
  supabase: SupabaseClient,
  userId: string,
  lang?: string,
  limit: number = 30
) {
  let query = supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('id', { ascending: false })
    .limit(limit);

  if (lang) {
    query = query.eq('lang', lang);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createJournalEntry(
  supabase: SupabaseClient,
  userId: string,
  input: {
    date: string;
    lang: Language;
    lineHappened: string;
    lineFelt: string;
    lineLearned: string;
    lineOpinion: string;
    lineTomorrow: string;
    correctedText: string;
  }
): Promise<number> {
  const { data, error } = await supabase
    .from('journal_entries')
    .insert({
      user_id: userId,
      date: input.date,
      lang: input.lang,
      line_happened: input.lineHappened,
      line_felt: input.lineFelt,
      line_learned: input.lineLearned,
      line_opinion: input.lineOpinion,
      line_tomorrow: input.lineTomorrow,
      corrected_text: input.correctedText,
      created_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);

  const drafts = await getUserStateValue<Record<Language, JournalDraft>>(
    supabase,
    userId,
    'journal_drafts',
    { en: EMPTY_DRAFT, fr: EMPTY_DRAFT, de: EMPTY_DRAFT }
  );
  drafts[input.lang] = EMPTY_DRAFT;
  await setUserStateValue(supabase, userId, 'journal_drafts', drafts);

  return data.id;
}

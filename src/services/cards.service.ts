import type { SupabaseClient } from '@supabase/supabase-js';
import { calculateNextSrs } from '@/lib/srs';
import type { Gender, Language } from '@/lib/schemas';

export async function listSrsCards(
  supabase: SupabaseClient,
  userId: string,
  filters: { lang?: Language; dueOnly?: boolean }
) {
  let query = supabase
    .from('srs_cards')
    .select('*')
    .eq('user_id', userId)
    .order('next_review_at', { ascending: true })
    .order('id', { ascending: true });

  if (filters.lang) {
    query = query.eq('lang', filters.lang);
  }
  if (filters.dueOnly) {
    query = query.lte('next_review_at', new Date().toISOString());
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createSrsCard(
  supabase: SupabaseClient,
  userId: string,
  input: {
    lang: Language;
    conceptLabel: string;
    conceptCategory: string;
    targetPhrase: string;
    gender: Gender;
    clarityTip: string;
    exampleSentence: string;
  }
): Promise<number> {
  const { data, error } = await supabase
    .from('srs_cards')
    .insert({
      user_id: userId,
      lang: input.lang,
      concept_label: input.conceptLabel,
      concept_category: input.conceptCategory,
      target_phrase: input.targetPhrase,
      gender: input.gender,
      clarity_tip: input.clarityTip,
      example_sentence: input.exampleSentence,
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      next_review_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return data.id;
}

export async function reviewSrsCard(
  supabase: SupabaseClient,
  userId: string,
  id: number,
  quality: number
) {
  const { data: card } = await supabase
    .from('srs_cards')
    .select('ease_factor, interval_days, repetitions')
    .eq('user_id', userId)
    .eq('id', id)
    .maybeSingle();

  if (!card) return null;

  const now = new Date();
  const next = calculateNextSrs(
    {
      easeFactor: card.ease_factor,
      intervalDays: card.interval_days,
      repetitions: card.repetitions,
    },
    quality,
    now
  );

  const { error } = await supabase
    .from('srs_cards')
    .update({
      ease_factor: next.easeFactor,
      interval_days: next.intervalDays,
      repetitions: next.repetitions,
      next_review_at: next.nextReviewAt,
      last_reviewed_at: now.toISOString(),
    })
    .eq('user_id', userId)
    .eq('id', id);

  if (error) throw new Error(error.message);
  return next;
}

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Language } from '@/lib/schemas';

export async function getRecentSpeakingSessions(
  supabase: SupabaseClient,
  userId: string,
  limit: number = 20
) {
  const { data, error } = await supabase
    .from('speaking_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('id', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createSpeakingSession(
  supabase: SupabaseClient,
  userId: string,
  input: {
    lang: Language;
    promptText: string;
    durationSec: number;
    transcript: string;
    clarityPacing: number;
    clarityEndings: number;
    clarityFlow: number;
  }
): Promise<number> {
  const { data, error } = await supabase
    .from('speaking_sessions')
    .insert({
      user_id: userId,
      lang: input.lang,
      prompt_text: input.promptText,
      duration_sec: input.durationSec,
      transcript: input.transcript,
      clarity_pacing: input.clarityPacing,
      clarity_endings: input.clarityEndings,
      clarity_flow: input.clarityFlow,
      created_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return data.id;
}

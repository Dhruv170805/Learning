import type { SupabaseClient } from '@supabase/supabase-js';

export async function listBridgeEntries(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('bridge_entries')
    .select('*')
    .eq('user_id', userId)
    .order('id', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createBridgeEntry(
  supabase: SupabaseClient,
  userId: string,
  input: {
    topic: string;
    enText: string;
    frText: string;
    deText: string;
  }
): Promise<number> {
  const { data, error } = await supabase
    .from('bridge_entries')
    .insert({
      user_id: userId,
      topic: input.topic,
      en_text: input.enText,
      fr_text: input.frText,
      de_text: input.deText,
      created_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  return data.id;
}

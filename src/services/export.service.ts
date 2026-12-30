import type { SupabaseClient } from '@supabase/supabase-js';

export async function exportAllProgress(supabase: SupabaseClient, userId: string) {
  const [appState, dailyLogs, journalEntries, srsCards, bridgeEntries, speakingSessions] =
    await Promise.all([
      supabase.from('app_state').select('*').eq('user_id', userId),
      supabase.from('daily_logs').select('*').eq('user_id', userId).order('date', { ascending: false }),
      supabase.from('journal_entries').select('*').eq('user_id', userId).order('id', { ascending: false }),
      supabase.from('srs_cards').select('*').eq('user_id', userId).order('id', { ascending: true }),
      supabase.from('bridge_entries').select('*').eq('user_id', userId).order('id', { ascending: false }),
      supabase.from('speaking_sessions').select('*').eq('user_id', userId).order('id', { ascending: false }),
    ]);

  return {
    exportedAt: new Date().toISOString(),
    appState: appState.data ?? [],
    dailyLogs: dailyLogs.data ?? [],
    journalEntries: journalEntries.data ?? [],
    srsCards: srsCards.data ?? [],
    bridgeEntries: bridgeEntries.data ?? [],
    speakingSessions: speakingSessions.data ?? [],
  };
}

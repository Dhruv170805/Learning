import { getDb } from '@/lib/db';

export function exportAllProgress() {
  const db = getDb();
  return {
    exportedAt: new Date().toISOString(),
    appState: db.prepare('SELECT * FROM app_state').all(),
    dailyLogs: db.prepare('SELECT * FROM daily_logs ORDER BY date DESC').all(),
    journalEntries: db.prepare('SELECT * FROM journal_entries ORDER BY id DESC').all(),
    srsCards: db.prepare('SELECT * FROM srs_cards ORDER BY id ASC').all(),
    bridgeEntries: db.prepare('SELECT * FROM bridge_entries ORDER BY id DESC').all(),
    speakingSessions: db.prepare('SELECT * FROM speaking_sessions ORDER BY id DESC').all(),
  };
}

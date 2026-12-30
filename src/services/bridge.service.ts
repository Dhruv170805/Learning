import { getDb } from '@/lib/db';

export function listBridgeEntries() {
  return getDb().prepare('SELECT * FROM bridge_entries ORDER BY id DESC').all();
}

export function createBridgeEntry(input: {
  topic: string;
  enText: string;
  frText: string;
  deText: string;
}): number | bigint {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      `INSERT INTO bridge_entries (topic, en_text, fr_text, de_text, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(input.topic, input.enText, input.frText, input.deText, now);
  return result.lastInsertRowid;
}

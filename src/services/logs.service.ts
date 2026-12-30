import { getDb } from '@/lib/db';
import type { Language } from '@/lib/schemas';

export function getRecentLogs(limit: number = 42) {
  const db = getDb();
  return db
    .prepare(
      `SELECT date, lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done
       FROM daily_logs
       ORDER BY date DESC
       LIMIT ?`
    )
    .all(limit);
}

export function recordDailyLog(input: {
  date: string;
  lang: Language;
  addSeconds?: number;
  speakingDone?: boolean;
  clarityDone?: boolean;
  thoughtDone?: boolean;
  writingDone?: boolean;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const addSeconds = input.addSeconds ?? 0;

  const existing = db
    .prepare('SELECT * FROM daily_logs WHERE date = ? AND lang = ?')
    .get(input.date, input.lang) as
    | {
        seconds_practiced: number;
        speaking_done: number;
        clarity_done: number;
        thought_done: number;
        writing_done: number;
      }
    | undefined;

  if (!existing) {
    db.prepare(
      `INSERT INTO daily_logs (date, lang, seconds_practiced, speaking_done, clarity_done, thought_done, writing_done, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      input.date,
      input.lang,
      addSeconds,
      input.speakingDone ? 1 : 0,
      input.clarityDone ? 1 : 0,
      input.thoughtDone ? 1 : 0,
      input.writingDone ? 1 : 0,
      now
    );
  } else {
    db.prepare(
      `UPDATE daily_logs
       SET seconds_practiced = seconds_practiced + ?,
           speaking_done = ?,
           clarity_done = ?,
           thought_done = ?,
           writing_done = ?,
           updated_at = ?
       WHERE date = ? AND lang = ?`
    ).run(
      addSeconds,
      input.speakingDone !== undefined ? (input.speakingDone ? 1 : 0) : existing.speaking_done,
      input.clarityDone !== undefined ? (input.clarityDone ? 1 : 0) : existing.clarity_done,
      input.thoughtDone !== undefined ? (input.thoughtDone ? 1 : 0) : existing.thought_done,
      input.writingDone !== undefined ? (input.writingDone ? 1 : 0) : existing.writing_done,
      now,
      input.date,
      input.lang
    );
  }

  return db
    .prepare('SELECT * FROM daily_logs WHERE date = ? AND lang = ?')
    .get(input.date, input.lang);
}

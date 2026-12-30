import { getDb } from '@/lib/db';
import type { Language } from '@/lib/schemas';

export function getRecentSpeakingSessions(limit: number = 20) {
  return getDb()
    .prepare('SELECT * FROM speaking_sessions ORDER BY id DESC LIMIT ?')
    .all(limit);
}

export function createSpeakingSession(input: {
  lang: Language;
  promptText: string;
  durationSec: number;
  transcript: string;
  clarityPacing: number;
  clarityEndings: number;
  clarityFlow: number;
}): number | bigint {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      `INSERT INTO speaking_sessions (lang, prompt_text, duration_sec, transcript, clarity_pacing, clarity_endings, clarity_flow, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.lang,
      input.promptText,
      input.durationSec,
      input.transcript,
      input.clarityPacing,
      input.clarityEndings,
      input.clarityFlow,
      now
    );
  return result.lastInsertRowid;
}

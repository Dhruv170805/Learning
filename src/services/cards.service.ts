import { getDb } from '@/lib/db';
import { calculateNextSrs } from '@/lib/srs';
import type { Gender, Language } from '@/lib/schemas';

export function listSrsCards(filters: { lang?: Language; dueOnly?: boolean }) {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.lang) {
    conditions.push('lang = ?');
    params.push(filters.lang);
  }
  if (filters.dueOnly) {
    conditions.push('next_review_at <= ?');
    params.push(new Date().toISOString());
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db
    .prepare(`SELECT * FROM srs_cards ${where} ORDER BY next_review_at ASC, id ASC`)
    .all(...params);
}

export function createSrsCard(input: {
  lang: Language;
  conceptLabel: string;
  conceptCategory: string;
  targetPhrase: string;
  gender: Gender;
  clarityTip: string;
  exampleSentence: string;
}): number | bigint {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      `INSERT INTO srs_cards (
        lang, concept_label, concept_category, target_phrase, gender,
        clarity_tip, example_sentence, ease_factor, interval_days,
        repetitions, next_review_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 2.5, 0, 0, ?)`
    )
    .run(
      input.lang,
      input.conceptLabel,
      input.conceptCategory,
      input.targetPhrase,
      input.gender,
      input.clarityTip,
      input.exampleSentence,
      now
    );
  return result.lastInsertRowid;
}

export function reviewSrsCard(id: number, quality: number) {
  const db = getDb();
  const card = db.prepare('SELECT * FROM srs_cards WHERE id = ?').get(id) as
    | { ease_factor: number; interval_days: number; repetitions: number }
    | undefined;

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

  db.prepare(
    `UPDATE srs_cards
     SET ease_factor = ?, interval_days = ?, repetitions = ?, next_review_at = ?, last_reviewed_at = ?
     WHERE id = ?`
  ).run(
    next.easeFactor,
    next.intervalDays,
    next.repetitions,
    next.nextReviewAt,
    now.toISOString(),
    id
  );

  return next;
}

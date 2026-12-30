import { getDb, getStateValue, setStateValue } from '@/lib/db';
import type { JournalDraft, Language } from '@/lib/schemas';

const EMPTY_DRAFT: JournalDraft = {
  lineHappened: '',
  lineFelt: '',
  lineLearned: '',
  lineOpinion: '',
  lineTomorrow: '',
};

export function listJournalEntries(lang?: string, limit: number = 30) {
  const db = getDb();
  if (lang) {
    return db
      .prepare('SELECT * FROM journal_entries WHERE lang = ? ORDER BY id DESC LIMIT ?')
      .all(lang, limit);
  }
  return db
    .prepare('SELECT * FROM journal_entries ORDER BY id DESC LIMIT ?')
    .all(limit);
}

export function createJournalEntry(input: {
  date: string;
  lang: Language;
  lineHappened: string;
  lineFelt: string;
  lineLearned: string;
  lineOpinion: string;
  lineTomorrow: string;
  correctedText: string;
}): number | bigint {
  const db = getDb();
  const now = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO journal_entries (
        date, lang, line_happened, line_felt, line_learned, line_opinion, line_tomorrow, corrected_text, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.date,
      input.lang,
      input.lineHappened,
      input.lineFelt,
      input.lineLearned,
      input.lineOpinion,
      input.lineTomorrow,
      input.correctedText,
      now
    );

  const drafts = getStateValue<Record<Language, JournalDraft>>('journal_drafts', {
    en: EMPTY_DRAFT,
    fr: EMPTY_DRAFT,
    de: EMPTY_DRAFT,
  });
  drafts[input.lang] = EMPTY_DRAFT;
  setStateValue('journal_drafts', drafts);

  return result.lastInsertRowid;
}

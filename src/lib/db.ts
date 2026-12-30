import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { STARTER_BRIDGES, STARTER_CARDS } from './seed';
import type { RemindersConfig, ResumeState } from './schemas';

let dbInstance: Database.Database | null = null;

function getDbPath(): string {
  const baseDir = process.env.VERCEL ? '/tmp' : process.cwd();
  const dataDir = path.join(baseDir, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, 'learning.db');
}

export function getDb(): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  const db = new Database(getDbPath());
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS app_state (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      lang TEXT NOT NULL CHECK(lang IN ('en', 'fr', 'de')),
      seconds_practiced INTEGER NOT NULL DEFAULT 0,
      speaking_done INTEGER NOT NULL DEFAULT 0,
      clarity_done INTEGER NOT NULL DEFAULT 0,
      thought_done INTEGER NOT NULL DEFAULT 0,
      writing_done INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(date, lang)
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      lang TEXT NOT NULL CHECK(lang IN ('en', 'fr', 'de')),
      line_happened TEXT NOT NULL,
      line_felt TEXT NOT NULL DEFAULT '',
      line_learned TEXT NOT NULL DEFAULT '',
      line_opinion TEXT NOT NULL DEFAULT '',
      line_tomorrow TEXT NOT NULL DEFAULT '',
      corrected_text TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS srs_cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lang TEXT NOT NULL CHECK(lang IN ('en', 'fr', 'de')),
      concept_label TEXT NOT NULL,
      concept_category TEXT NOT NULL DEFAULT 'daily',
      target_phrase TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'none',
      clarity_tip TEXT NOT NULL DEFAULT '',
      example_sentence TEXT NOT NULL DEFAULT '',
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval_days INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      next_review_at TEXT NOT NULL,
      last_reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS bridge_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT NOT NULL,
      en_text TEXT NOT NULL,
      fr_text TEXT NOT NULL,
      de_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS speaking_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lang TEXT NOT NULL CHECK(lang IN ('en', 'fr', 'de')),
      prompt_text TEXT NOT NULL,
      duration_sec INTEGER NOT NULL,
      transcript TEXT NOT NULL DEFAULT '',
      clarity_pacing INTEGER NOT NULL DEFAULT 3,
      clarity_endings INTEGER NOT NULL DEFAULT 3,
      clarity_flow INTEGER NOT NULL DEFAULT 3,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData(db);
  dbInstance = db;
  return db;
}

function seedInitialData(db: Database.Database): void {
  const now = new Date().toISOString();

  const existingCardCheck = db.prepare(
    'SELECT 1 FROM srs_cards WHERE lang = ? AND target_phrase = ?'
  );
  const insertCard = db.prepare(`
    INSERT INTO srs_cards (
      lang, concept_label, concept_category, target_phrase, gender,
      clarity_tip, example_sentence, ease_factor, interval_days,
      repetitions, next_review_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 2.5, 0, 0, ?)
  `);
  const txCards = db.transaction(() => {
    for (const card of STARTER_CARDS) {
      if (!existingCardCheck.get(card.lang, card.targetPhrase)) {
        insertCard.run(
          card.lang,
          card.conceptLabel,
          card.conceptCategory,
          card.targetPhrase,
          card.gender,
          card.clarityTip,
          card.exampleSentence,
          now
        );
      }
    }
  });
  txCards();

  const existingBridgeCheck = db.prepare('SELECT 1 FROM bridge_entries WHERE topic = ?');
  const insertBridge = db.prepare(`
    INSERT INTO bridge_entries (topic, en_text, fr_text, de_text, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  const txBridges = db.transaction(() => {
    for (const b of STARTER_BRIDGES) {
      if (!existingBridgeCheck.get(b.topic)) {
        insertBridge.run(b.topic, b.enText, b.frText, b.deText, now);
      }
    }
  });
  txBridges();

  const defaultReminders: RemindersConfig = {
    en: '08:30',
    fr: '13:00',
    de: '19:30',
    notificationsEnabled: false,
    dailyTargetMinutes: 20,
  };
  ensureStateKey(db, 'reminders', defaultReminders, now);

  const defaultResume: ResumeState = {
    lastPath: '/',
    lastLang: 'en',
    lastPromptIndex: 0,
    updatedAt: now,
  };
  ensureStateKey(db, 'resume_state', defaultResume, now);
}

function ensureStateKey(db: Database.Database, key: string, value: unknown, now: string): void {
  const existing = db.prepare('SELECT key FROM app_state WHERE key = ?').get(key);
  if (!existing) {
    db.prepare('INSERT INTO app_state (key, value, updated_at) VALUES (?, ?, ?)').run(
      key,
      JSON.stringify(value),
      now
    );
  }
}

export function getStateValue<T>(key: string, fallback: T): T {
  const db = getDb();
  const row = db.prepare('SELECT value FROM app_state WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

export function setStateValue(key: string, value: unknown): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO app_state (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, JSON.stringify(value), now);
}

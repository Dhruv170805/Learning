import { z } from 'zod';

export const LanguageSchema = z.enum(['en', 'fr', 'de']);
export type Language = z.infer<typeof LanguageSchema>;

export const GenderSchema = z.enum(['none', 'le', 'la', 'der', 'die', 'das']);
export type Gender = z.infer<typeof GenderSchema>;

export const RemindersSchema = z.object({
  en: z.string().regex(/^\d{2}:\d{2}$/),
  fr: z.string().regex(/^\d{2}:\d{2}$/),
  de: z.string().regex(/^\d{2}:\d{2}$/),
  notificationsEnabled: z.boolean(),
  dailyTargetMinutes: z.number().int().min(5).max(180),
});
export type RemindersConfig = z.infer<typeof RemindersSchema>;

export const ResumeStateSchema = z.object({
  lastPath: z.enum(['/', '/learn', '/watch', '/news', '/speak', '/think', '/write', '/bridge', '/awards', '/ielts']),
  lastLang: LanguageSchema,
  lastPromptIndex: z.number().int().min(0),
  updatedAt: z.string(),
});
export type ResumeState = z.infer<typeof ResumeStateSchema>;

export const JournalDraftSchema = z.object({
  lineHappened: z.string().max(500),
  lineFelt: z.string().max(500),
  lineLearned: z.string().max(500),
  lineOpinion: z.string().max(500),
  lineTomorrow: z.string().max(500),
});
export type JournalDraft = z.infer<typeof JournalDraftSchema>;

export const LogUpdateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lang: LanguageSchema,
  addSeconds: z.number().int().min(0).max(7200).optional(),
  speakingDone: z.boolean().optional(),
  clarityDone: z.boolean().optional(),
  thoughtDone: z.boolean().optional(),
  writingDone: z.boolean().optional(),
});

export const JournalCreateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lang: LanguageSchema,
  lineHappened: z.string().min(1).max(500),
  lineFelt: z.string().max(500).default(''),
  lineLearned: z.string().max(500).default(''),
  lineOpinion: z.string().max(500).default(''),
  lineTomorrow: z.string().max(500).default(''),
  correctedText: z.string().max(3000).default(''),
});

export const CardCreateSchema = z.object({
  lang: LanguageSchema,
  conceptLabel: z.string().min(1).max(120),
  conceptCategory: z.string().min(1).max(40).default('daily'),
  targetPhrase: z.string().min(1).max(300),
  gender: GenderSchema.default('none'),
  clarityTip: z.string().max(240).default(''),
  exampleSentence: z.string().max(400).default(''),
});

export const CardReviewSchema = z.object({
  id: z.number().int().positive(),
  quality: z.number().int().min(0).max(5),
});

export const BridgeCreateSchema = z.object({
  topic: z.string().min(1).max(140),
  enText: z.string().min(1).max(1000),
  frText: z.string().min(1).max(1000),
  deText: z.string().min(1).max(1000),
});

export const SpeakingSessionSchema = z.object({
  lang: LanguageSchema,
  promptText: z.string().min(1).max(300),
  durationSec: z.number().int().min(1).max(3600),
  transcript: z.string().max(4000).default(''),
  clarityPacing: z.number().int().min(1).max(5),
  clarityEndings: z.number().int().min(1).max(5),
  clarityFlow: z.number().int().min(1).max(5),
});

export const GrammarCheckSchema = z.object({
  lang: LanguageSchema,
  text: z.string().min(1).max(3000),
});

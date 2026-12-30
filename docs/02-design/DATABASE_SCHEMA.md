# Database Schema — Supabase PostgreSQL

Canonical SQL definition lives in [supabase/schema.sql](../../supabase/schema.sql). All 6 tables enforce **Row-Level Security (`auth.uid() = user_id`)**.

## Tables

### 1. `public.app_state`
Stores per-user JSON configuration (`reminders`, `resume_state`, `journal_drafts`).
- `user_id` (`uuid`, PK, FK `auth.users`)
- `key` (`text`, PK)
- `value` (`jsonb`)
- `updated_at` (`timestamptz`)

### 2. `public.daily_logs`
Daily practice duration and completion flags per language.
- `id` (`bigint`, PK identity)
- `user_id` (`uuid`, FK `auth.users`)
- `date` (`text`, `YYYY-MM-DD`)
- `lang` (`text`, CHECK `'en' | 'fr' | 'de'`)
- `seconds_practiced` (`integer`, default `0`)
- `speaking_done`, `clarity_done`, `thought_done`, `writing_done` (`boolean`)
- `updated_at` (`timestamptz`)
- Unique: `(user_id, date, lang)`

### 3. `public.journal_entries`
Completed 5-sentence daily journal entries.
- `id`, `user_id`, `date`, `lang`, `line_happened`, `line_felt`, `line_learned`, `line_opinion`, `line_tomorrow`, `corrected_text`, `created_at`

### 4. `public.srs_cards`
Zero-translation SM-2 spaced repetition cards.
- `id`, `user_id`, `lang`, `concept_label`, `concept_category`, `target_phrase`, `gender` (`none | le | la | der | die | das`), `clarity_tip`, `example_sentence`, `ease_factor`, `interval_days`, `repetitions`, `next_review_at`, `last_reviewed_at`

### 5. `public.bridge_entries`
Side-by-side `EN ↔ FR ↔ DE` thought bridges.
- `id`, `user_id`, `topic`, `en_text`, `fr_text`, `de_text`, `created_at`

### 6. `public.speaking_sessions`
Metadata & clarity self-check scores for solo monologue sessions (audio stays private in-browser).
- `id`, `user_id`, `lang`, `prompt_text`, `duration_sec`, `transcript`, `clarity_pacing` (`1..5`), `clarity_endings` (`1..5`), `clarity_flow` (`1..5`), `created_at`

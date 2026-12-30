# API Specification — 17Cadence

All `/api/*` routes return JSON. Database-backed routes require an authenticated Supabase session (`401 Unauthorized` when missing).

| Endpoint | Methods | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/state` | `GET`, `PATCH` | Required | Fetch full dashboard state (auto-seeds new user) or patch `resumeState`, `reminders`, `journalDraft` |
| `/api/logs` | `GET`, `POST` | Required | Fetch recent 42 daily log rows or upsert daily minutes/checklist flags |
| `/api/speaking` | `GET`, `POST` | Required | List recent speaking sessions or save a new monologue score |
| `/api/cards` | `GET`, `POST`, `PATCH` | Required | List SRS cards (`?lang=&due=true`), create card, or submit SM-2 review (`quality: 0..5`) |
| `/api/journal` | `GET`, `POST` | Required | List journal entries (`?lang=`) or save 5-sentence journal & clear draft |
| `/api/bridge` | `GET`, `POST` | Required | List or create `EN ↔ FR ↔ DE` bridge entries |
| `/api/export` | `GET` | Required | Download full user progress as JSON backup |
| `/api/auth/signout` | `POST` | Session | Sign out and clear Supabase auth cookies |
| `/auth/callback` | `GET` | Public | Exchange Supabase email confirmation/magic-link code for session |
| `/api/dictionary` | `GET` | Public | Lookup word (`?word=&lang=`) via local cache → Free Dictionary API → Wiktionary |
| `/api/translate` | `POST` | Public | Translate text into `en`, `fr`, `de` via MyMemory API |
| `/api/check` | `POST` | Public | Grammar check via LanguageTool API |
| `/api/news` | `GET` | Public | Live RSS headlines (`?lang=&source=bbc|toi|ht|france24|rfi|lemonde|tagesschau|dw|spiegel`) |
| `/api/quote` | `GET` | Public | Daily quote via ZenQuotes API with deterministic fallback |

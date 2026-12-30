# 17Cadence — Personal Trilingual Studio

Private, single-device studio for **speaking clearly**, **thinking directly**, and **writing** in **English, French, and German** (`http://localhost:3007`).

## Features
- **Today's Studio (`/`):** Live local clock, 15s auto-save timer, KPI progress strip, 14-day rhythm, daily quote (`/api/quote`), customizable reminders, and voice/speed/pitch preferences.
- **Curriculum (`/learn`):** Basic-to-Advanced (`A1 → C1`) lessons with synchronized audio subtitles, tap-any-word live dictionary (`/api/dictionary` via Free Dictionary API + Wiktionary), and offline `.md` / `.csv` downloads.
- **Speaking & Clarity Lab (`/speak`):** 2-minute solo monologue prompts, private `MediaRecorder` playback (`0.85x`/`1.0x`), live Speech-to-Text transcript, and clarity self-check.
- **Thought-Language Trainer (`/think`):** Zero-translation SM-2 spaced repetition cards and 30-second inner narration prompts.
- **Writing Notes (`/write`):** 5-sentence daily journal with auto-saved drafts and LanguageTool grammar checks (`/api/check`).
- **Trilingual Bridge (`/bridge`):** Side-by-side `EN ↔ FR ↔ DE` thought switcher with free MyMemory translation (`/api/translate`).

## Architecture
- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript `^5.8.2`
- **Services & Thin APIs:** Business logic isolated in `src/services/*`; thin Zod-validated controllers in `src/app/api/*/route.ts`
- **Persistence:** Local SQLite (`better-sqlite3`) at `data/learning.db` (or `/tmp/data/learning.db` on Vercel)

## Commands
```bash
pnpm --filter learning dev        # Start local studio on :3007
pnpm --filter learning check-types
pnpm --filter learning lint
pnpm --filter learning test
pnpm --filter learning build:mac  # Build standalone dist/17Cadence.app
```

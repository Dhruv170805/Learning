# Changelog

All notable changes to **17Cadence** follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-12-30

### Added
- **Today's Studio (`/`):** Live local clock, 15s auto-save practice timer, open hairline-divided KPI strip, 14-day consistency rhythm, daily ZenQuotes quote with TTS playback, daily reminders, and customizable Voice & Audio options (sweet female voice prioritization, speed, pitch).
- **Curriculum (`/learn`):** Basic-to-Advanced (`A1 → C1`) lessons for English, French, and German with synchronized audio playback, toggleable subtitles, tap-a-word live dictionary lookup, live search bar, and offline `.md` / `.csv` downloads.
- **Live News & Current Affairs (`/news`):** Real-time RSS feeds across 9 sources — English (`BBC World`, `Times of India`, `Hindustan Times`), French (`France 24`, `RFI Français`, `Le Monde`), and German (`Tagesschau`, `Deutsche Welle`, `Der Spiegel`) — with Tap-a-Word definitions, Listen Aloud, and 1-click translation.
- **Speaking & Clarity Lab (`/speak`):** 2-minute solo monologue prompts, private `MediaRecorder` playback (`0.85x` / `1.0x`), live Speech-to-Text transcript, and 3-part clarity self-check.
- **Thought-Language Trainer (`/think`):** Zero-translation SM-2 spaced repetition cards (`le/la`, `der/die/das` cues) and 30-second inner narration prompts.
- **Writing Notes (`/write`):** Guided 5-sentence daily journal with auto-saved drafts, LanguageTool grammar checks, and AI prompt copy.
- **Trilingual Bridge (`/bridge`):** Side-by-side `EN ↔ FR ↔ DE` thought switcher with debounced real-time translation via MyMemory API.
- **Milestones & Certificates (`/awards`):** 6 progress milestones, 3 certificate tiers, custom `17Cadence` logo seal, `17.Bugs Studio` footer, high-res PNG/JPG export, and horizontal landscape PDF printing.
- **Trilingual UI (`EN | FR | DE`):** Instant navbar switcher translating navigation and studio labels into English, French, and German.
- **iPhone PWA & Standalone macOS App:** `manifest.webmanifest`, `sw.js`, PNG Apple touch icons, iOS bottom tab bar with safe areas, and `pnpm run build:mac` (`dist/17Cadence.app`).
- **Supabase Cloud Persistence & Auth:** Full migration from `better-sqlite3` to Supabase PostgreSQL with Row-Level Security (`supabase/schema.sql`), email/password Sign Up & Sign In (`/login`), Next.js 16 `src/proxy.ts` route protection, and automatic starter seeding per user.

### Changed
- Assigned sequential monorepo dev port **`:3007`** (avoiding collision with `apps/cvmaker` on `:3005`).
- Extracted `VoiceSettingsPanel`, `LanguageLedger`, and `WordInspectorPanel` components to keep pages modular.
- Removed unused `@repo/*` workspace dependencies so the repository deploys standalone on Vercel.
- Removed Node `22.x` engine pin after removing `better-sqlite3`, enabling clean Node `26.x` Vercel builds.
- Centered login card vertically across the full viewport (`min-h-[100dvh]`).

### Security
- Enforced `requireAuthenticatedUser()` (`401 Unauthorized`) across all 7 database-backed API routes.
- Enforced owner-only Row-Level Security (`auth.uid() = user_id`) on all 6 Supabase tables.
- Configured security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
- Enforced `https://`-only link filtering on external RSS feeds and `AbortController` timeouts on external API calls.

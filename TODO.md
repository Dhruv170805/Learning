# 17Cadence — Personal Trilingual Studio TODO

## Completed
- [x] Personal trilingual learning plan (Speaking, Clarity, Thought Language, Writing, Multi-language switching)
- [x] Core app scaffold in `apps/learning` (Next.js 16, React 19, Tailwind CSS v4, Zod v4, separated `src/services/` + thin API controllers)
- [x] Local SQLite persistence (`better-sqlite3`) for daily logs, streaks, journals, SRS cards, bridge entries, speaking sessions, and daily quotes
- [x] "Remember where you left off" session state & auto-saved journal drafts
- [x] Live clock, 15s auto-save timer, KPI progress strip, and customizable reminders
- [x] Sweet female voice prioritization + customizable voice, speed, and pitch controls
- [x] Sunlit library backdrop (`public/images/studio-bg.jpg`), custom `17Cadence` SVG logo, updated navbar & footer, and Dark/Light mode
- [x] Basic-to-Advanced (`A1 → C1`) Curriculum with live subtitles, tap-a-word live dictionary (`api.dictionaryapi.dev` + Wiktionary), and offline downloads (`.md` & `.csv`)
- [x] Live Trilingual Bridge auto-translate (`api.mymemory.translated.net`) & LanguageTool grammar checks
- [x] Standalone macOS app bundle (`pnpm run build:mac` → `dist/17Cadence.app`, no App Store required)
- [x] iPhone PWA support (`manifest.webmanifest`, `sw.js`, Apple touch icons, mobile bottom tab bar, 16px anti-zoom inputs)

## Next / Pending
- [ ] **Enable Google OAuth Sign-In (Free):** Create a free Google Cloud OAuth 2.0 Client ID (Web app), add `https://<project-ref>.supabase.co/auth/v1/callback` as redirect URI, enable Google in Supabase → Authentication → Sign In / Providers, then re-add the **Continue with Google** button in `src/app/login/page.tsx`
- [ ] **Verify Supabase RLS:** Run the idempotent `alter table ... enable row level security` + owner-only policies script in Supabase SQL Editor (`supabase/schema.sql`)
- [ ] **Deploy to Vercel:** Run `npx vercel login` and `npx vercel --prod` inside `apps/learning`
- [ ] **Install on iPhone:** Open the deployed Vercel URL in Safari → Share → **Add to Home Screen**
- [ ] **Optional AI Rewrite Key:** Add `GEMINI_API_KEY` in `.env.local` / Vercel env vars for in-app naturalness rewrites in the Writing studio

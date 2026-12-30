# ADR 0001: Migrate from SQLite (`better-sqlite3`) to Supabase PostgreSQL

## Status
Accepted (2026-12-30)

## Context
17Cadence initially used `better-sqlite3` (`data/learning.db`) for local single-device persistence. When deploying to Vercel for iPhone PWA usage:
1. Serverless `/tmp` files reset on cold starts (no persistent sync between Mac and iPhone).
2. `better-sqlite3@11.10.0` failed to compile against Vercel's Node `26.x` V8 API.
3. A public Vercel URL required per-user authentication and data isolation.

## Decision
Replace `better-sqlite3` completely with **Supabase PostgreSQL + Supabase Auth + Row-Level Security (RLS)** via `@supabase/supabase-js` and `@supabase/ssr`.

## Consequences
- **Positive:** Permanent cross-device cloud sync (Mac + iPhone PWA), zero native C++ addons, clean builds on Node `26.x`, strict owner-only data isolation (`auth.uid() = user_id`), and single database layer.
- **Trade-off:** Requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in environment variables and network connectivity for cloud saves.

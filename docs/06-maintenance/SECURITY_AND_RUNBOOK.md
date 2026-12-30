# Security & Operations Runbook — 17Cadence

## Security Controls
- **Authentication:** Managed by Supabase Auth (`@supabase/ssr` with `HttpOnly` session cookies).
- **Authorization:** PostgreSQL Row-Level Security (`auth.uid() = user_id`) enabled on all 6 tables; all DB-backed API routes call `requireAuthenticatedUser()` and return `401 Unauthorized` when missing.
- **Validation:** Strict Zod v4 schemas (`src/lib/schemas.ts`) validate all request bodies and query parameters.
- **HTTP Headers (`next.config.ts`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- **External API Guards:** `AbortController` timeouts (`5–8s`) on all third-party fetches and `https://`-only link filtering on RSS feeds.
- **Secrets Hygiene:** `.env.local` and `.env*.local` are gitignored; only `.env.example` is committed.

## Backup & Restore
- Signed-in users can export all 6 tables anytime via **`Backup` (`/api/export`)** as JSON.
- Supabase provides managed PostgreSQL backups in the project dashboard.

## Rollback
1. Open **Vercel → Deployments**.
2. Select the previous healthy deployment → **Instant Rollback**.

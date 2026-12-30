# Development Setup — 17Cadence

## Prerequisites
- Node.js `22.x` or `26.x`
- `pnpm` (or `npm`)
- A Supabase project with [supabase/schema.sql](../../supabase/schema.sql) executed

## Local Setup
1. Copy `.env.example` to `.env.local` and fill in your Supabase keys:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
2. Add `http://localhost:3007/auth/callback` to **Supabase → Authentication → URL Configuration → Redirect URLs**.
3. Start the dev server (sequential monorepo port `:3007`):
   ```bash
   pnpm dev
   ```
4. Open `http://localhost:3007`.

## Scripts
```bash
pnpm run check-types   # tsc --noEmit
pnpm run lint          # eslint .
pnpm run test          # tsx src/lib/__tests__/srs.test.ts
pnpm run build         # Next.js production build
pnpm run build:mac     # Build standalone dist/17Cadence.app
```

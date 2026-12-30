# Deployment Guide — Vercel & iPhone PWA

## Vercel Deployment (Standalone GitHub Repo)
1. Push changes to `https://github.com/Dhruv170805/Learning` (`main`).
2. Import the repo in Vercel (default Root Directory `.`).
3. Set Environment Variables in **Vercel → Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - *(Optional)* `SUPABASE_SERVICE_ROLE_KEY`
   - *(Optional)* `GEMINI_API_KEY`
4. Node.js Version works cleanly on **`26.x`** (or `22.x`).

## Supabase Auth URL Configuration
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://<your-app>.vercel.app`
- **Redirect URLs:**
  - `https://<your-app>.vercel.app/auth/callback`
  - `http://localhost:3007/auth/callback`

## Install as iPhone PWA
1. Open `https://<your-app>.vercel.app` in **Safari on iPhone**.
2. Tap **Share** → **Add to Home Screen**.
3. Open **17Cadence** from your Home Screen and sign in.

## Standalone macOS App
Run `pnpm run build:mac` locally to generate `dist/17Cadence.app`, then drag it into `/Applications`.

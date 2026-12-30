# System Architecture — 17Cadence

## High-Level Topology
```mermaid
flowchart TD
    User["User (Mac / iPhone PWA)"] --> Proxy["src/proxy.ts (Next.js 16 Auth Guard)"]
    Proxy -->|"Unauthenticated"| Login["/login (Supabase Auth)"]
    Proxy -->|"Authenticated"| UI["App Router Pages (/ , /learn, /news, /speak, /think, /write, /bridge, /awards)"]
    UI --> API["Thin Controllers (src/app/api/*/route.ts)"]
    API --> Auth["requireAuthenticatedUser() -> 401 if missing"]
    API --> Zod["Zod v4 Boundary Validation (src/lib/schemas.ts)"]
    API --> Services["Service Layer (src/services/*.service.ts)"]
    Services --> Supabase["Supabase PostgreSQL (RLS: auth.uid() = user_id)"]
    Services --> ExtAPIs["Free Public APIs (DictionaryAPI, Wiktionary, MyMemory, LanguageTool, ZenQuotes, RSS)"]
```

## Layer Separation
1. **UI Layer (`src/app/*`, `src/components/*`):** React 19 client views styled with SSoT tokens (`src/app/globals.css`), `Instrument Serif` + `Inter` + `JetBrains Mono` typography, and `EN | FR | DE` UI localization (`src/lib/i18n.tsx`).
2. **Domain / Pure Helpers (`src/lib/*`):** Pure deterministic SM-2 scheduler (`srs.ts`), milestone evaluator (`milestones.ts`), Zod schemas (`schemas.ts`), curriculum (`curriculum.ts`), offline dictionary (`dictionary.ts`), speech synthesis engine (`speech.ts`).
3. **Service Layer (`src/services/*`):** All database queries and external API integrations isolated from HTTP concerns, bounded by `AbortController` timeouts.
4. **Controller Layer (`src/app/api/*/route.ts`):** Thin route handlers that check auth, validate payloads with Zod, invoke a single service function, and return standardized JSON via `src/lib/http.ts`.

## Design Tokens (SSoT)
All semantic colors (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--accent-primary`, `--lang-en/fr/de`) and elevation shadows (`--shadow-surface`, `--shadow-elevated`, `--shadow-cta`) are defined once in `src/app/globals.css` with Light and Dark variants.

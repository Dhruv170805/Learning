# Project Overview — 17Cadence

## Problem Statement
Most language apps optimize for passive streak tapping instead of active output: **speaking with clarity**, **thinking directly without translating**, and **writing natural sentences** across English, French, and German.

## Goals
1. Train daily active output in three languages (**EN · FR · DE**) using calm time-of-day blocks.
2. Provide instant speaking, clarity, dictionary, news, translation, and writing tools inside one cohesive studio.
3. Sync progress securely across Mac and iPhone PWA via **Supabase Auth + PostgreSQL + RLS**.

## Core Modules
| Route | Module | Primary Skill |
| :--- | :--- | :--- |
| `/` | Today's Studio | Daily timer, KPIs, 14-day rhythm, reminders, voice tuning |
| `/learn` | Curriculum (`A1 → C1`) | Listening, subtitles, tap-a-word dictionary, offline export |
| `/news` | Live News & Current Affairs | Real-world reading (BBC, TOI, HT, France 24, RFI, Le Monde, Tagesschau, DW, Spiegel) |
| `/speak` | Speaking & Clarity Lab | 2-minute monologue, private voice recorder, live STT |
| `/think` | Thought-Language Trainer | Zero-translation SM-2 SRS & inner narration |
| `/write` | Writing Notes | 5-sentence daily journal & LanguageTool grammar checks |
| `/bridge` | Trilingual Bridge | Side-by-side `EN ↔ FR ↔ DE` live translation |
| `/awards` | Milestones & Certificates | Rewards tracking & PNG/JPG/landscape PDF certificates |
| `/login` | Authentication | Supabase Sign In / Sign Up |

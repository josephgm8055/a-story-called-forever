# A Story Called Forever

A premium, mobile-first digital wedding invitation crafted for a **Kerala Syro-Malabar Catholic Christian wedding**.

## Current Status: Phase 0 — Foundation & Design System

This initial commit establishes the production foundation without fabricating couple, ceremony, venue, or guest data:

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling:** Tailwind CSS v4 CSS-first `@theme` tokens (`Ivory`, `Warm Beige`, `Champagne Gold`, accessible `Antique Gold`, `Muted Olive`, `Obsidian Olive`)
- **Fonts:** Self-hosted `Cormorant Garamond`, `Plus Jakarta Sans`, and `Noto Serif Malayalam` via `next/font/google`
- **Motion:** GSAP 3.15 + `@gsap/react` with `prefers-reduced-motion` compliance
- **Backend wiring:** `@supabase/ssr` browser/server/proxy clients, `server-only` admin client, and Next.js 16 `src/proxy.ts` session refresh helper
- **Validation & testing:** Zod v4 environment schema, Vitest unit tests, ESLint flat config, GitHub Actions CI

## Local Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000` for the editorial foundation overview and `http://localhost:3000/design-system` for tokens, motifs, primitives, and boolean integration checks.

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Next.js development server |
| `pnpm build` | Create production build |
| `pnpm typecheck` | Run strict TypeScript check |
| `pnpm lint` | Run ESLint flat config checks |
| `pnpm test` | Run Vitest unit tests |
| `pnpm format:check` | Check Prettier formatting |

## Environment Configuration

Copy `.env.example` to `.env.local` and supply values as services are provisioned. Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `IP_HASH_SALT`, or provider API keys with a `NEXT_PUBLIC_` prefix.

## Upcoming Phases

1. **Phase 1:** Supabase PostgreSQL migrations, RLS policies, storage quarantine buckets, admin auth + MFA
2. **Phase 2:** Cinematic envelope opening, personalised `/invite/[code]`, hero, love story, illustrated map, schedule/countdown/`.ics`, voice invitation
3. **Phase 3:** RSVP, blessing wall, gallery + guest uploads, server-graded couple quiz
4. **Phase 4:** Secure `/admin` dashboard, household CRM, CSV import/export, moderation, CMS
5. **Phase 5–6:** Live mode, sealed time capsule, budget-capped AI portrait studio, thank-you finale, QA & Vercel launch

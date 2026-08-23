# Jugaad.fyi

Har mushkil ka desi hal. A crowdsourced feed of Indian jugaads — you arrive with a problem, you leave with a fix.

Next.js 16 (App Router) · TypeScript · Tailwind v4 · Supabase · Vercel. Everything runs inside free tiers.

---

## Run it right now (no Supabase needed)

```bash
npm install
npm run dev
```

Open http://localhost:3000. The site starts in **demo mode**: it serves the 28 bundled seed jugaads from `src/lib/demo-data.ts`, so you get a real-looking site on the first run. Voting and submissions are switched off until you add Supabase keys.

---

## Wire up Supabase (about 10 minutes)

### 1. Create the project

New project at [supabase.com](https://supabase.com) → free tier. Pick a region close to India (`ap-south-1` / Mumbai).

### 2. Run the SQL

Supabase dashboard → **SQL Editor** → New query.

1. Paste all of `supabase/schema.sql`, run it. This creates the tables, RLS policies, counter triggers, the search/leaderboard/jugaad-of-the-day functions, and the storage bucket.
2. Paste all of `supabase/seed.sql`, run it. This loads the 28 starter jugaads as `approved`.

Both files are safe to re-run.

### 3. Turn on anonymous sign-in

**Authentication → Sign In / Providers → Anonymous Sign-ins → Enable.**

This is what makes the site frictionless. Every visitor silently gets an identity, which is how one-vote-per-person and levels work without ever showing a signup form. Without it, browsing still works but voting and submitting will not.

### 4. Add your keys

Copy `.env.local.example` to `.env.local` and fill it in from **Project Settings → API**:

```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_PASSCODE=pick-something-long
```

`SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_PASSCODE` are server-only — they must never get a `NEXT_PUBLIC_` prefix.

Restart `npm run dev`. The yellow demo banner disappears once the keys are live.

---

## Deploy to Vercel

1. Push the folder to GitHub.
2. Import the repo at [vercel.com](https://vercel.com) → Hobby plan. Framework is detected automatically.
3. Add all five environment variables from `.env.local`, setting `NEXT_PUBLIC_SITE_URL` to your real domain (`https://jugaad.fyi`). This one matters — share links and OG images are built from it.
4. Deploy.

If you later add a custom domain, update `NEXT_PUBLIC_SITE_URL` and redeploy so share links point at the right place.

---

## Moderating submissions

Everything submitted lands as `pending` and is invisible on the feed. The RLS policy makes self-approval impossible — the insert policy hard-codes `status = 'pending'`.

Go to `/admin`, enter your `ADMIN_PASSCODE`, and approve or reject. Approvals appear on the feed within a minute and credit the submitter's level.

---

## How it works

**Levels.** `score = approved submissions × 10 + upvotes received`. Rookie → Jugaadu (30) → Master Jugaadu (150) → Legend (500). Counters are maintained by database triggers, so they can't drift.

**Jugaad of the day.** A SQL function orders approved rows by `md5(id || current_date)` and takes the first. Same pick for everyone all day, no cron job, no stored state.

**Search.** One RPC (`search_jugaads`) handles the query, category filter, and sort. Trending decays by age: `(upvotes + tried × 2) / (hours + 2)^0.8`.

**Cards without photos.** Rather than showing a grey box, `JugaadMedia` draws a block-print panel from the category's own two colours, seeded off the jugaad id so a given jugaad always looks the same. Seed content ships this way on purpose — no broken hotlinks, no image licensing.

**Images.** Photos are resized to 1400px and re-encoded to JPEG in the browser before upload (`src/lib/compress.ts`). Videos are capped at 8 MB. This is what keeps the free storage tier viable.

---

## Layout

```
supabase/
  schema.sql          tables, RLS, triggers, RPCs, storage bucket
  seed.sql            28 starter jugaads
src/
  app/
    page.tsx          hero + jugaad of the day + feed
    submit/           two-step submit flow
    j/[id]/           detail page + generated OG image
    leaderboard/
    admin/            passcode-gated review queue
  components/         cards, hero, filters, vote and share buttons
  lib/
    categories.ts     the 9 categories and their colours
    levels.ts         level thresholds and scoring
    supabase/         browser, server, and admin clients + queries
    demo-data.ts      offline fallback, generated from seed.sql
```

## Things worth doing next

- Comments on jugaads — people will want to add their own variations.
- Rate-limit submissions per user (a Postgres policy counting recent inserts is enough).
- A `/c/[category]` page per category for SEO.
- Auto-approve submissions from users who already have three approved.

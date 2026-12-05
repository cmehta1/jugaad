<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Jugaad.fyi

A crowdsourced feed of Indian jugaads. Someone arrives with a problem ("power cut", "leaking tap") and leaves with a fix. Next.js 16 App Router · TypeScript · Tailwind v4 · Supabase · Vercel.

**Everything must stay inside a free tier.** No paid services, no external image hosts, no third-party APIs. If a feature needs a paid dependency, say so rather than adding it.

## Commands

```bash
npm run dev        # dev server (see "Port" below)
npm run build      # what Vercel runs — always check before declaring done
npm run typecheck  # tsc --noEmit
node scripts/generate-seed-art.mjs   # regenerate seed artwork + patch both data sources
```

**Port.** Another app on this machine holds `[::1]:3000`. `localhost:3000` may reach it instead of this one. Run on an explicit port (`npm run dev -- --port 3100`) and verify over `127.0.0.1`.

## Demo mode

With no Supabase keys the site serves the 28 bundled jugaads from `src/lib/demo-data.ts`, so `npm run dev` shows a real site on a fresh clone. The switch is a `placeholder` substring in `NEXT_PUBLIC_SUPABASE_URL` / `_ANON_KEY` — see `isDemoMode()` in `src/lib/supabase/queries.ts` and `isSupabaseConfigured()` in `src/lib/supabase/client.ts`. Voting, submitting, and sign-in are all off in demo mode; every entry point checks and shows a toast rather than throwing.

Any new query must handle demo mode explicitly. Returning `null`/`[]` is fine — page code already treats that as "not available".

## Conventions that matter here

- **Server vs browser Supabase clients are not interchangeable.** `src/lib/supabase/server.ts` (Server Components, cookie-backed), `client.ts` (browser, `"use client"`), and `supabaseAdmin()` (service role, `/admin` only — never import it into anything a browser can reach).
- **`src/lib/supabase/queries.ts` is `server-only`.** All reads go through it. Don't query Supabase directly from a page.
- **Grids use container queries, not viewport breakpoints** (`@container` + `@lg:`/`@4xl:`/`@6xl:`). The related strip on a jugaad page sits in a 736px column; viewport breakpoints squeezed four cards into it and clipped the buttons. Cards are `flex h-full flex-col` with the actions/byline block pinned by `mt-auto` so rows line up.
- **Comments explain *why*, not *what*.** Match the existing density — sparse, and only where the reason isn't obvious from the code.
- **Hinglish in user-facing copy is deliberate** ("abhi abhi", "2 din pehle", "Chal gaya"). Keep it. Devanagari uses the `font-deva` class.
- **No new dependencies without a reason you can state.** The list in `package.json` is deliberately short.

## What makes a jugaad good enough to publish

Three things, and an entry missing the second or third should be cut rather
than padded:

1. **What to do**, in one or two sentences. No preamble.
2. **Why it works** — the actual mechanism. Evaporation, surface tension,
   starch, a combining mark, a loose contact. "It works" is not a reason, and
   a reader who knows *why* can adapt it when their situation differs.
3. **Where it stops working** — the failure mode, the risk, or the limit.
   "Works in dry heat, useless in coastal humidity." "Never on a .mov." "Deep
   or still bleeding after ten minutes needs a doctor, not a kitchen."

A tip with no mechanism and no boundary ("keep a pen in your bag") is a
platitude. It can stay only if the *behaviour* itself is the insight, and even
then it must say why the obvious alternative fails.

**Ethics.** No medical claim beyond comfort, and every remedy names the point
at which a doctor replaces it. Nothing that invites a shock, a fire, a gas
leak or food poisoning — and where a common household jugaad *is* dangerous,
say so and talk the reader out of it. Honest about folk practices whose effect
is arguable: say it is arguable.

**No near-duplicates.** `node scripts/dedupe.mjs` reports them and
`build-seed.mjs` fails the build above 0.42 word overlap. Two jugaads saying
the same thing in different words means a reader gets one answer twice and
neither card earns its place.

## Seed artwork

The 28 seed jugaads use generated SVGs in `public/seed/`, not photographs — no licensing, no hotlinks, no bytes the repo didn't produce. `scripts/motifs.mjs` holds one hand-authored drawing per jugaad, keyed **by title**; `scripts/generate-seed-art.mjs` frames them and rewrites `image_url` in both `src/lib/demo-data.ts` and `supabase/seed.sql`.

Adding a seed jugaad means adding a motif under its exact title, then re-running the script — it exits non-zero if any title lacks one. Don't hand-edit `image_url` in either data file; regenerate.

`next/image` refuses to optimise SVG unless the app sets `dangerouslyAllowSVG`, which would also apply to user uploads. `JugaadMedia` passes `unoptimized` for `.svg` sources instead.

## Auth

Three states, and code must handle all three: **signed out**, **anonymous** (auto-issued on first visit so voting works with no signup), and **Google**. `user.is_anonymous` separates the last two — an anonymous user is signed in but not *identified*, so `/me` and the account menu treat them as logged out.

Sign-in tries `linkIdentity` first so an anonymous visitor's existing votes survive the upgrade, and falls back to a plain OAuth sign-in when manual linking is disabled in the dashboard.

## Moderation is a security boundary

Submissions land as `pending` and the insert policy hard-codes `status = 'pending'` — self-approval is impossible from the client. Approval happens only in `/admin` behind `ADMIN_PASSCODE` using the service-role key. Never add a client-reachable path that writes `status`.

`SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_PASSCODE` are server-only and must never gain a `NEXT_PUBLIC_` prefix.

## Before saying it works

Run `npm run build`, not just `dev` — the Suspense boundary around `useSearchParams` exists because a production build caught what dev didn't. For UI changes, screenshot the actual page (headless Chrome works: `--headless --screenshot=out.png --window-size=1440,1500 <url>`) rather than reasoning about the classes.

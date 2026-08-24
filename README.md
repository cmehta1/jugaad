# Jugaad.fyi

Har mushkil ka desi hal. A crowdsourced feed of Indian jugaads — you arrive with a problem, you leave with a fix.

Next.js 16 (App Router) · TypeScript · Tailwind v4 · Supabase · Vercel. Everything runs inside free tiers.

---

## Run it right now (no Supabase needed)

```bash
npm install
npm run dev -- --port 3100
```

Open http://localhost:3100. The site starts in **demo mode**: it serves the 28 bundled seed jugaads from `src/lib/demo-data.ts`, so you get a real-looking site on the first run. Voting, submissions, and sign-in are switched off until you add Supabase keys.

> Port 3100 rather than the usual 3000 because another app on this machine already holds `[::1]:3000`, and `localhost` resolves to IPv6 first — so http://localhost:3000 can serve you a completely different site while Next reports success. If 3000 is free for you, use it, and set `NEXT_PUBLIC_SITE_URL` to match.

---

## Wire up Supabase (about 25 minutes)

**New to Supabase? Follow [`docs/SETUP.md`](docs/SETUP.md)** — the same steps, but click by click, with a "worked if" check after each one. What follows is the short version.

### 1. Create the project

New project at [supabase.com](https://supabase.com) → free tier. Pick a region close to India (`ap-south-1` / Mumbai). Save the database password somewhere; you won't need it for this app, but you can't see it again.

From **Project Settings → Data API** (URL) and **Project Settings → API Keys**, copy three things:

| Value | Looks like | Goes where |
|---|---|---|
| Project URL | `https://abcdefgh.supabase.co` | `NEXT_PUBLIC_SUPABASE_URL` |
| `anon` / publishable key | `eyJ…` (long) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` / secret key | `eyJ…` (long) | `SUPABASE_SERVICE_ROLE_KEY` |

The bit before `.supabase.co` is your **project ref** — you'll need it for Google in step 3.

> The `service_role` key bypasses every access rule in the database. It belongs in server environment variables and nowhere else. Never give it a `NEXT_PUBLIC_` prefix, never paste it into client code.

### 2. Run the SQL

Supabase dashboard → **SQL Editor** → New query.

1. Paste all of `supabase/schema.sql`, run it. Tables, RLS policies, counter triggers, the search / leaderboard / jugaad-of-the-day functions, the profile triggers that read Google's name and photo, and the storage bucket.
2. Paste all of `supabase/seed.sql`, run it. Loads the 28 starter jugaads as `approved`.

Both files are safe to re-run. Expect `Success. No rows returned`.

To check it worked: **Table Editor → jugaads** should show 28 rows.

### 3. Turn on sign-in

Two separate providers, and the site wants both.

#### Anonymous — makes voting frictionless

**Authentication → Sign In / Providers → Anonymous Sign-ins → Enable.**

Every visitor silently gets an identity, which is how one-vote-per-person works without ever showing a signup form. Without it, browsing still works but voting and submitting will not.

#### Google — so people keep their submissions

First, at [console.cloud.google.com](https://console.cloud.google.com):

1. Create a project (any name).
2. **APIs & Services → OAuth consent screen**. User type **External**. Fill in app name, your support email, and developer contact email. The default `email` and `profile` scopes are all this site needs.
3. **Publish the app.** While it sits in *Testing*, only accounts you list by hand can sign in — which is not what you want for a public site. Publishing with just `email` and `profile` needs no verification review; Google shows an "unverified app" notice you can ignore for these scopes.
4. **Credentials → Create credentials → OAuth client ID → Web application.**
   - **Authorized JavaScript origins:** `https://yourdomain.com` and `http://localhost:3100`
   - **Authorized redirect URIs:** `https://<your-project-ref>.supabase.co/auth/v1/callback`

   That redirect URI is **Supabase's** callback, not this app's. Getting this wrong is the single most common cause of `redirect_uri_mismatch`.
5. Copy the **Client ID** and **Client secret**.

Then back in Supabase:

6. **Authentication → Sign In / Providers → Google → Enable**, paste the client ID and secret, save.
7. **Authentication → URL Configuration**:
   - **Site URL:** `https://yourdomain.com` (use `http://localhost:3100` until you deploy)
   - **Redirect URLs:** add both `https://yourdomain.com/**` and `http://localhost:3100/**`

   A redirect URL that isn't on this list is silently refused, and the visitor lands back on the homepage with an error toast.

8. **Email sign-in is off by default.** Supabase's built-in mailer allows only a couple of messages an hour project-wide, so a magic link works for the first visitor and silently fails for the rest. To turn it on: configure custom SMTP (Resend's free tier is 3,000/month) under **Project Settings → Authentication → SMTP Settings**, then set `NEXT_PUBLIC_ENABLE_EMAIL_SIGNIN=true`. Until then the sign-in panel offers Google only.

9. Optional, but nice: **Authentication → Sign In / Providers → Manual Linking → Enable.** With it on, a visitor who voted anonymously and *then* signs in keeps those votes, because the app calls `linkIdentity` before falling back to a plain sign-in. Without it, signing in starts a fresh identity and the anonymous votes stay behind.

### 4. Add your keys

Copy `.env.local.example` to `.env.local` and fill it in:

```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3100
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_PASSCODE=pick-something-long
```

`SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_PASSCODE` are server-only — they must never get a `NEXT_PUBLIC_` prefix.

Restart the dev server. The yellow demo banner disappears once the keys are live, and **Sign in** appears in the header.

---

## Deploy to Vercel

1. Push to GitHub. Confirm `.env.local` is **not** in the repo — `.gitignore` covers it, but check.
2. Import the repo at [vercel.com](https://vercel.com) → Hobby plan. Next.js is detected automatically; no build settings to change.
3. Add all five environment variables under **Settings → Environment Variables**, for Production *and* Preview. Set `NEXT_PUBLIC_SITE_URL` to your real domain — share links, OG images, and the OAuth redirect are all built from it.
4. Deploy.

### After the first deploy

Once you know your real URL, go back and update these, or Google sign-in will fail in production:

- **Google Cloud → Credentials → your OAuth client → Authorized JavaScript origins:** add the live domain.
- **Supabase → Authentication → URL Configuration:** set Site URL to the live domain and add `https://yourdomain.com/**` to Redirect URLs.
- **Vercel → `NEXT_PUBLIC_SITE_URL`:** set to the live domain, then **redeploy** (environment variable changes don't apply to an existing build).

Adding a custom domain later means doing all three again with the new name.

---

## When sign-in misbehaves

| What you see | What it means |
|---|---|
| `redirect_uri_mismatch` from Google | The Authorized redirect URI in Google Cloud isn't exactly `https://<project-ref>.supabase.co/auth/v1/callback`. It is Supabase's URL, not your site's. |
| Signed in, then bounced home with an error toast | The URL isn't in Supabase's **Redirect URLs** allow-list. Add `https://yourdomain.com/**`. |
| Redirected to `localhost` from production | `NEXT_PUBLIC_SITE_URL` is still the dev value, or you changed it without redeploying. |
| "Access blocked: app not verified", only some accounts work | The Google consent screen is still in *Testing*. Publish it. |
| Sign-in works, but `/me` shows the sign-in prompt | You're on an anonymous session. `/me` deliberately treats anonymous as signed out. |
| Anonymous votes vanish after signing in | Manual Linking is off in Supabase. Expected — turn it on to keep them. |

---

## Moderating submissions

Everything submitted lands as `pending` and is invisible on the feed. The RLS policy makes self-approval impossible — the insert policy hard-codes `status = 'pending'`.

Go to `/admin`, enter your `ADMIN_PASSCODE`, and approve or reject. Approvals appear on the feed within a minute and credit the submitter's level.

---

## How it works

**Levels.** `score = approved submissions × 10 + upvotes received`. Rookie → Jugaadu (30) → Master Jugaadu (150) → Legend (500). Counters are maintained by database triggers, so they can't drift.

**Jugaad of the day.** A SQL function orders approved rows by `md5(id || current_date)` and takes the first. Same pick for everyone all day, no cron job, no stored state.

**Search.** One RPC (`search_jugaads`) handles the query, category filter, and sort. Trending decays by age: `(upvotes + tried × 2) / (hours + 2)^0.8`.

**Identity.** Three states. Everyone gets an **anonymous** session on arrival so they can vote without a signup form. Signing in with **Google** turns that into a real identity whose submissions follow them to another device. `/me` treats anonymous as signed out, because an anonymous session is one cleared cookie away from gone.

**Seed artwork.** The 28 starter jugaads use SVGs generated by `scripts/generate-seed-art.mjs` — one hand-drawn motif each, framed in its category's colours over a block-print border. Generated rather than sourced so there is no image licensing, no hotlink to break, and no bytes the repo didn't produce. Re-run the script after editing seed data; it rewrites `image_url` in both `demo-data.ts` and `seed.sql`, and refuses to run if a jugaad has no motif.

**Cards with no media at all.** `JugaadMedia` falls back to a woven panel drawn from the category's two colours, seeded off the jugaad id so a given card always looks the same.

**Uploads.** Photos are resized to 1400px and re-encoded to JPEG in the browser (`src/lib/compress.ts`). Videos are capped at 8 MB. This is what keeps the free storage tier viable.

---

## Layout

```
scripts/
  motifs.mjs          one drawing per seed jugaad, keyed by title
  generate-seed-art.mjs   frames them, patches both data sources
supabase/
  schema.sql          tables, RLS, triggers, RPCs, storage bucket
  seed.sql            28 starter jugaads
public/seed/          the generated artwork
src/
  app/
    page.tsx          hero + jugaad of the day + feed
    submit/           two-step submit flow
    j/[id]/           detail page + generated OG image
    me/               your own submissions and their review status
    leaderboard/
    admin/            passcode-gated review queue
    auth/callback/    OAuth code -> session cookie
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

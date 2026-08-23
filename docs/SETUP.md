# Setting up Supabase for Jugaad.fyi

Everything between a site running on 28 bundled demo jugaads and one real people can
sign into and submit to. About 25 minutes, entirely inside free tiers, no card needed.

Work top to bottom — each phase needs something the one before it produced.

---

## 1 · Create the project

**1.1** Sign up at [supabase.com](https://supabase.com) (GitHub login is easiest), then **New project**.

**1.2** Name it `jugaad`, generate a database password, region **South Asia (Mumbai)**.
Save the password in your password manager — you won't need it for this app, but
Supabase won't show it again.

**1.3** Wait ~2 minutes for provisioning.

> ✅ **Worked if:** the dashboard opens and the top bar no longer says "Setting up project".

**1.4** Open **Project Settings → API** and collect three values. Newer projects split
this into **Data API** (for the URL) and **API Keys** (for the keys).

| Value | Looks like | You'll call it |
|---|---|---|
| Project URL | `https://abcd.supabase.co` | `NEXT_PUBLIC_SUPABASE_URL` |
| `anon` / publishable key | `eyJ…` (very long) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` / secret key | `eyJ…` (very long) | `SUPABASE_SERVICE_ROLE_KEY` |

The part before `.supabase.co` is your **project ref**. Write it down — phase 3 needs it.

> The **Data API** page shows the URL with a `/rest/v1/` suffix, e.g.
> `https://abcd.supabase.co/rest/v1/`. That is the REST endpoint. Strip the suffix —
> `NEXT_PUBLIC_SUPABASE_URL` is just the origin, `https://abcd.supabase.co`, with no
> trailing slash and no path.

> ⚠️ The `service_role` key ignores every access rule in your database. Server
> environment variables only — never in the browser, never committed, never with a
> `NEXT_PUBLIC_` prefix. The `anon` key is the one that's safe to ship publicly.

---

## 2 · Build the database

Two SQL files already in your repo. Paste them in, press Run. No migration tooling.

**2.1** Sidebar → **SQL Editor** → **New query**.

**2.2** Copy all of `supabase/schema.sql` and paste it in:

```bash
cat supabase/schema.sql | pbcopy   # now on your clipboard
```

Press **Run**. This creates the tables, access rules (RLS), counter triggers, the
search/leaderboard functions, and the media bucket.

> ✅ **Worked if:** `Success. No rows returned`, and **Table Editor** lists three
> tables — `jugaads`, `profiles`, `votes`.

**2.3** New query. Paste all of `supabase/seed.sql` and Run:

```bash
cat supabase/seed.sql | pbcopy
```

> ✅ **Worked if:** **Table Editor → jugaads** shows **28 rows**, all `status = approved`.

**2.4** Check **Storage** lists a public bucket called `jugaad-media`.

> If a statement fails, read the *first* error — the rest usually cascade from it.
> Both files are safe to re-run, so fix the cause and paste the whole file again.
> Running them twice will not duplicate anything.

---

## 3 · Turn on sign-in

Two providers doing different jobs. Anonymous lets anyone vote instantly; Google lets
people keep what they submit.

### Anonymous

**3.1** **Authentication → Sign In / Providers** → enable **Anonymous Sign-ins**.

Every visitor silently gets an identity — that's how one-vote-per-person works with no
signup form. Without it, browsing works but voting and submitting fail.

### Google — in Google Cloud first

**3.2** Create a project at [console.cloud.google.com](https://console.cloud.google.com).

Google is mid-rename: what used to be **APIs & Services → OAuth consent screen** now
shows as **Google Auth Platform**. Either way you want the consent screen and
credentials pages.

**3.3** Fill in the **consent screen**: user type **External**, app name, your support
email, developer contact email. Leave scopes alone — the default `email` and `profile`
are all this site asks for.

**3.4** **Publish the app** (Audience → Publish app).

> ⚠️ **Don't skip this.** While the app sits in *Testing*, only Google accounts you list
> by hand can sign in — everyone else is blocked. Publishing with only `email` and
> `profile` needs no verification review. Google shows an "unverified app" screen that
> is expected and harmless at these scopes.

**3.5** **Credentials → Create credentials → OAuth client ID** → **Web application**.

Authorized **JavaScript origins**:

```
http://localhost:3100
https://your-app.vercel.app
```

Authorized **redirect URIs** — one entry, using your project ref:

```
https://<project-ref>.supabase.co/auth/v1/callback
```

> ⚠️ **The classic mistake.** That redirect URI is **Supabase's** address, not your
> site's. Google hands the user to Supabase; Supabase hands them to your
> `/auth/callback`. Putting your own domain here is the #1 cause of
> `redirect_uri_mismatch`.

**3.6** Copy the **Client ID** and **Client secret**.

### Google — back in Supabase

**3.7** **Authentication → Sign In / Providers → Google** → enable, paste both, save.

**3.8** **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3100` for now, your real domain once deployed
- **Redirect URLs:** add both, wildcards included:

```
http://localhost:3100/**
https://your-app.vercel.app/**
```

> ⚠️ Any URL missing from this list is refused silently. The symptom is a successful
> Google login that dumps you back on the homepage with an error toast.

**3.9** *Optional but worth it.* Same page → enable **Manual Linking**. With it on,
someone who voted anonymously and then signs in keeps those votes (the app calls
`linkIdentity` before falling back to a plain sign-in). With it off, signing in starts a
fresh identity and the earlier votes are orphaned.

---

## 4 · Connect it locally

Prove the whole chain works before involving a deploy.

**4.1** Create `.env.local` and fill in the values from phase 1:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3100
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_PASSCODE=pick-something-long
```

`.env.local` is already in `.gitignore`. Keep it that way.

**4.2** Restart the dev server — env vars are read once at boot:

```bash
npm run dev -- --port 3100
```

> ✅ **Worked if:** localhost:3100 loads and the yellow **demo mode** banner is gone.
> That banner disappearing is the clearest signal your keys are live.

> Note: another app on this machine holds port 3000 over IPv6, so `localhost:3000` can
> serve you a completely different site while Next reports success. Use 3100.

**4.3** Click **Sign in** in the header, complete the Google flow.

> ✅ **Worked if:** you land back where you started, your Google photo replaces the Sign
> in button, and the menu offers **My jugaads**. In Supabase,
> **Authentication → Users** now lists your account.

**4.4** Submit a test jugaad, then approve it at `/admin` with your `ADMIN_PASSCODE`.

> ✅ **Worked if:** it moves from *Waiting for review* to *Live on the site* on `/me` and
> appears in the feed. Submissions always land as pending — the database refuses to let
> anyone approve their own.

---

## 5 · Put it online

**5.1** Push to GitHub, import the repo at [vercel.com](https://vercel.com) (Hobby plan).
Next.js is detected automatically. Add all five environment variables under
**Settings → Environment Variables** for **Production and Preview**. Deploy.

**5.2** Now that you know your real URL, update it in **three places** — miss one and
Google sign-in breaks in production only:

| Where | What to change |
|---|---|
| Google Cloud → Credentials | Add live domain to **Authorized JavaScript origins** |
| Supabase → URL Configuration | Set **Site URL**, add `https://yourdomain.com/**` to Redirect URLs |
| Vercel → Environment Variables | Set `NEXT_PUBLIC_SITE_URL` to the live domain |

> ⚠️ **Then redeploy.** Changing an env var does nothing to a build that already exists.

**5.3** Open the live site in a private window, sign in with a Google account that isn't
yours.

> ✅ **Worked if:** sign-in completes, a share link opens correctly on a phone, and the
> new user appears under **Authentication → Users**.

---

## When it misbehaves

| What you see | What it means |
|---|---|
| `redirect_uri_mismatch` | Redirect URI in Google Cloud isn't exactly `https://<ref>.supabase.co/auth/v1/callback`. It's Supabase's URL, not yours. |
| Signed in, bounced home with an error | That URL isn't in Supabase's **Redirect URLs** list. Add `https://yourdomain.com/**`. |
| Production sends you to localhost | `NEXT_PUBLIC_SITE_URL` is still the dev value, or you changed it without redeploying. |
| "Access blocked: app not verified" | Google consent screen is still in *Testing*. Publish it. |
| `/me` shows the sign-in prompt anyway | You're on an anonymous session. `/me` deliberately treats anonymous as signed out. |
| Anonymous votes vanish after signing in | Manual Linking is off. Expected — turn it on to carry them over. |

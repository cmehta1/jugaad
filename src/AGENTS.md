# src/

```
app/
  page.tsx            hero + jugaad of the day + feed
  submit/             two-step submit flow
  j/[id]/             detail page + generated OG image
  me/                 the signed-in user's own submissions
  leaderboard/
  admin/              passcode-gated review queue (service role)
  auth/callback/      OAuth code -> session cookie
components/           cards, hero, filters, vote and share buttons
lib/
  categories.ts       the 9 categories and their colours
  levels.ts           level thresholds and scoring
  supabase/           browser, server, and admin clients + queries
  demo-data.ts        offline fallback, generated from seed.sql
proxy.ts              keeps the Supabase session cookie fresh
```

## Server by default

Pages are Server Components. `"use client"` is for things that genuinely need the browser: voting, the submit form, the theme and account menus. Data is fetched on the server through `lib/supabase/queries.ts` and passed down — a client component should not be fetching jugaads.

`queries.ts` is marked `server-only`; importing it from a client component is a build error, and that's intentional.

## The three auth states

**Signed out**, **anonymous**, and **Google**. Anonymous visitors are issued a session automatically (`AuthBootstrap`) so they can vote without a signup form — they *have* a session but are not identified, so anything account-shaped (`/me`, the user menu) must treat `user.is_anonymous` as logged out. `isSupabaseConfigured()` gates all of it for demo mode.

## Layout rules learned the hard way

- Card grids are **container-queried**, not viewport-queried. A grid rendered inside `max-w-3xl` must not ask the viewport how wide it is.
- `JugaadCard` is `flex h-full flex-col`; its actions and byline live in an `mt-auto` block so cards in a row end level regardless of title or tag length. Titles are `clamp-2`, descriptions `clamp-3`.
- Buttons that sit next to each other in a card need `whitespace-nowrap` and `shrink-0`, and short labels at `size="sm"` — the full "I tried this" wrapped and pushed its count off the card.

## Styling

Tailwind v4, configured in `app/globals.css` — there is no `tailwind.config.js`. Semantic helpers (`surface-raised`, `surface-sunken`, `border-line`, `text-muted`, `rounded-card`, `lift`) are defined there and handle both themes; prefer them over raw colour utilities so dark mode keeps working. Fonts: `font-display` (Bricolage), `font-deva` (Baloo 2, Devanagari), body Inter.

## Media

`JugaadMedia` handles all four cases: video, image, generated seed SVG, and no media at all (it draws a block-print panel from the category's colours, seeded off the jugaad id so a card always looks the same). Uploads are compressed client-side in `lib/compress.ts` — 1400px JPEG, videos capped at 8 MB — which is what keeps storage inside the free tier.

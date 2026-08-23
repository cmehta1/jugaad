# supabase/

Two files, both applied by hand in the Supabase SQL Editor. There is no migration tool and no CI that runs them.

| File | What it is |
|---|---|
| `schema.sql` | Tables, RLS, triggers, RPCs, storage bucket. The whole schema. |
| `seed.sql` | The 28 starter jugaads, inserted as `approved`. |

## Both files must stay re-runnable

Someone will paste these into the SQL Editor a second time. Every statement is `create ... if not exists`, `create or replace`, `drop policy if exists` then `create policy`, or `insert ... on conflict`. New statements must follow suit — a script that fails on its second run is a bug here, not an inconvenience.

`seed.sql` opens by deleting its own rows (`where user_id is null and submitter_name = 'Jugaad.fyi'`) so re-running replaces rather than duplicates. That predicate is what keeps it from touching real user submissions — don't widen it.

**Changing an RPC's return type needs an explicit `drop function` first.** `create or replace` cannot change a signature, and Postgres rejects it with a confusing error. `leaderboard(integer)` is dropped before it is recreated for exactly this reason.

## RLS is the actual security model, not decoration

The anon key ships to every browser. Anything RLS permits, any visitor can do.

- `jugaads` select: `status = 'approved' or user_id = auth.uid()` — this one policy is what lets `/me` show a user their own pending and rejected rows without a separate view.
- `jugaads` insert: `auth.uid() = user_id and status = 'pending'`. The hard-coded status is why nobody can self-approve. **Do not relax it.**
- There is deliberately **no update or delete policy** on `jugaads`. Moderation runs through the service-role key in `/admin`.
- `votes`: a user reads, casts, and retracts only their own.

## Counters are trigger-maintained

`jugaads.upvotes`, `jugaads.tried_count`, and `profiles.approved_count` / `upvotes_received` are denormalised and kept honest by triggers (`sync_vote_counts`, `sync_approved_count`). Never write them from application code — insert or delete the underlying `votes` row, or change `jugaads.status`, and let the trigger follow. All counter updates are floored with `greatest(0, ...)`.

Levels are computed from those columns in TypeScript (`src/lib/levels.ts`), not in SQL. Changing the scoring formula means changing it in both `levels.ts` and the `leaderboard()` RPC, which each apply `approved_count * 10 + upvotes_received`.

## Profiles and identity

A trigger on `auth.users` creates a profile for every user, anonymous ones included. `identity_name()` / `identity_avatar()` read Google's `raw_user_meta_data`; anonymous users have neither and fall back to the column defaults.

`handle_user_identity_update` fires when an anonymous visitor links Google, and **only overwrites a display name still equal to `'Anonymous Jugaadu'`** — a name the user typed on the submit form outranks the one Google supplies.

## Editing seed.sql

`image_url` values are generated. Run `node scripts/generate-seed-art.mjs` from the repo root instead of editing them by hand; it rewrites the column list and every tuple, and fails loudly if the row count it patched doesn't match the seed data.

## The categories table mirrors TypeScript

`public.categories` (id, label, hindi, synonyms) exists so search can match the words people
actually type — "ghar", "kitchen", "घर" — none of which appear in a jugaad's title or tags.
The same nine rows live in `src/lib/categories.ts`, which the UI reads for colours and labels.
**Change both together.** They are kept in sync by hand; nothing enforces it.

Search itself is a `search_doc` tsvector maintained by a `before insert or update` trigger,
plus `search_text` for trigram fuzzy matching. Both are derived — never write them directly.
Adding a searchable field means editing `build_search()` and then touching every row
(`update public.jugaads set title = title;`) to refire the trigger.

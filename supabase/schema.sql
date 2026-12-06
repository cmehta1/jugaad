-- =====================================================================
--  Jugaad.fyi — full schema. Paste into Supabase SQL Editor and run.
--  Safe to re-run.
-- =====================================================================

create extension if not exists pgcrypto;
-- Trigram matching, so a typo like "jugad" still finds "jugaad".
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  display_name     text not null default 'Anonymous Jugaadu',
  avatar_emoji     text not null default '🛠️',
  approved_count   integer not null default 0,
  upvotes_received integer not null default 0,
  created_at       timestamptz not null default now()
);

-- Google sign-in supplies a real name and photo; keep them on the profile so
-- the leaderboard and cards can show them without touching auth.users.
alter table public.profiles add column if not exists avatar_url text;

-- ---------------------------------------------------------------- jugaads
create table if not exists public.jugaads (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(title) between 5 and 90),
  description    text not null check (char_length(description) between 10 and 1500),
  image_url      text,
  video_url      text,
  category       text not null,
  problem_tags   text[] not null default '{}',
  upvotes        integer not null default 0,
  tried_count    integer not null default 0,
  status         text not null default 'pending'
                 check (status in ('pending', 'approved', 'rejected')),
  user_id        uuid references auth.users(id) on delete set null,
  submitter_name text not null default 'Anonymous Jugaadu',
  created_at     timestamptz not null default now()
);

-- The structured recipe: where it applies, what you need, the steps, the
-- mechanism, the limit, and a warning where there is a real danger. All
-- nullable — rows written before this format have only `description`, and the
-- page falls back to that rather than rendering empty headings.
alter table public.jugaads add column if not exists kahan     text;
alter table public.jugaads add column if not exists saman     text[] not null default '{}';
alter table public.jugaads add column if not exists kaise     text[] not null default '{}';
alter table public.jugaads add column if not exists kyun      text;
alter table public.jugaads add column if not exists kab_nahi  text;
alter table public.jugaads add column if not exists saavdhani text;

create index if not exists jugaads_status_created_idx on public.jugaads (status, created_at desc);
create index if not exists jugaads_category_idx       on public.jugaads (category) where status = 'approved';
create index if not exists jugaads_upvotes_idx        on public.jugaads (upvotes desc) where status = 'approved';
create index if not exists jugaads_tags_idx           on public.jugaads using gin (problem_tags);

-- ---------------------------------------------------------------- votes
-- kind = 'upvote'  -> the heart / "haan bhai" vote
-- kind = 'tried'   -> "I tried this"
create table if not exists public.votes (
  jugaad_id  uuid not null references public.jugaads(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  kind       text not null check (kind in ('upvote', 'tried')),
  created_at timestamptz not null default now(),
  primary key (jugaad_id, user_id, kind)
);

create index if not exists votes_user_idx on public.votes (user_id);

-- =====================================================================
--  Triggers
-- =====================================================================

-- Name and photo as Google hands them over. Anonymous users have neither, and
-- fall back to the column defaults.
create or replace function public.identity_name(u auth.users)
returns text language sql immutable as $$
  select coalesce(
    nullif(u.raw_user_meta_data->>'full_name', ''),
    nullif(u.raw_user_meta_data->>'name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Anonymous Jugaadu'
  );
$$;

create or replace function public.identity_avatar(u auth.users)
returns text language sql immutable as $$
  select coalesce(
    nullif(u.raw_user_meta_data->>'avatar_url', ''),
    nullif(u.raw_user_meta_data->>'picture', '')
  );
$$;

-- Every auth user (including anonymous ones) gets a profile.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, public.identity_name(new), public.identity_avatar(new))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- An anonymous visitor who later signs in with Google updates the same row.
-- Only overwrite a name the user has not chosen for themselves.
create or replace function public.handle_user_identity_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.raw_user_meta_data is distinct from old.raw_user_meta_data
     or new.email is distinct from old.email then
    update public.profiles p set
      display_name = case
        when p.display_name = 'Anonymous Jugaadu' then public.identity_name(new)
        else p.display_name
      end,
      avatar_url = coalesce(public.identity_avatar(new), p.avatar_url)
    where p.id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_identity_update on auth.users;
create trigger on_auth_user_identity_update
  after update on auth.users
  for each row execute function public.handle_user_identity_update();

-- Backfill for profiles created before Google sign-in existed.
update public.profiles p set
  display_name = case
    when p.display_name = 'Anonymous Jugaadu' then public.identity_name(u)
    else p.display_name
  end,
  avatar_url = coalesce(p.avatar_url, public.identity_avatar(u))
from auth.users u
where u.id = p.id;

-- Keep denormalised counters honest.
create or replace function public.sync_vote_counts()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  v_row   record;
  v_delta integer;
begin
  v_row   := coalesce(new, old);
  v_delta := case when tg_op = 'INSERT' then 1 else -1 end;

  if v_row.kind = 'upvote' then
    update public.jugaads set upvotes = greatest(0, upvotes + v_delta)
      where id = v_row.jugaad_id
      returning user_id into v_owner;

    if v_owner is not null then
      update public.profiles
        set upvotes_received = greatest(0, upvotes_received + v_delta)
        where id = v_owner;
    end if;
  else
    update public.jugaads set tried_count = greatest(0, tried_count + v_delta)
      where id = v_row.jugaad_id;
  end if;

  return v_row;
end;
$$;

drop trigger if exists on_vote_change on public.votes;
create trigger on_vote_change
  after insert or delete on public.votes
  for each row execute function public.sync_vote_counts();

-- Approved submissions count towards the submitter's level.
create or replace function public.sync_approved_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.user_id is null then return new; end if;

  if tg_op = 'INSERT' and new.status = 'approved' then
    update public.profiles set approved_count = approved_count + 1 where id = new.user_id;
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    if new.status = 'approved' then
      update public.profiles set approved_count = approved_count + 1 where id = new.user_id;
    elsif old.status = 'approved' then
      update public.profiles set approved_count = greatest(0, approved_count - 1) where id = new.user_id;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_jugaad_status_change on public.jugaads;
create trigger on_jugaad_status_change
  after insert or update of status on public.jugaads
  for each row execute function public.sync_approved_count();

-- ---------------------------------------------------------------- admins
-- Who may open the moderation console. Keyed by email rather than user id so
-- you can authorise someone before they have ever signed in — the row is
-- matched when they do.
--
-- ADMIN_PASSCODE still works, and is the bootstrap: the first person uses it
-- to get in and add themselves here. After that, accounts are the real gate
-- and the passcode is a fallback you can rotate or remove.
create table if not exists public.admins (
  email      text primary key,
  added_by   text,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- No policy at all: this table is readable and writable only through the
-- service-role key, which lives on the server. The anon key cannot see who
-- the moderators are.
drop policy if exists "admins are self-service" on public.admins;

-- =====================================================================
--  Row Level Security
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.jugaads  enable row level security;
alter table public.votes    enable row level security;

drop policy if exists "profiles are public"       on public.profiles;
drop policy if exists "own profile is editable"   on public.profiles;
create policy "profiles are public"     on public.profiles for select using (true);
create policy "own profile is editable" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "approved jugaads are public" on public.jugaads;
drop policy if exists "anyone signed in can submit" on public.jugaads;
create policy "approved jugaads are public" on public.jugaads for select
  using (status = 'approved' or user_id = auth.uid());
-- Submissions always land as 'pending'. Nobody self-approves.
create policy "anyone signed in can submit" on public.jugaads for insert
  with check (auth.uid() = user_id and status = 'pending');

drop policy if exists "own votes are readable" on public.votes;
drop policy if exists "cast own votes"         on public.votes;
drop policy if exists "retract own votes"      on public.votes;
create policy "own votes are readable" on public.votes for select using (auth.uid() = user_id);
create policy "cast own votes"         on public.votes for insert with check (auth.uid() = user_id);
create policy "retract own votes"      on public.votes for delete using (auth.uid() = user_id);

-- =====================================================================
--  Read APIs
-- =====================================================================

-- Deterministic per-day pick, same for everyone, no cron job and no stored
-- state: the date is part of the sort key, so the pick changes by itself at
-- midnight. Asia/Kolkata rather than the server's UTC, or it would rotate at
-- 5:30am for the people this site is for.
create or replace function public.jugaad_of_the_day()
returns setof public.jugaads
language sql stable security definer set search_path = public as $$
  select * from public.jugaads
  where status = 'approved'
  order by md5(id::text || ((now() at time zone 'Asia/Kolkata')::date)::text)
  limit 1;
$$;

-- ---------------------------------------------------------------- search
--
-- People search for the problem in their own words, and those words are often
-- neither the title nor a tag: they type "ghar", or "kitchen", or "power cut"
-- with the words the other way round, or they misspell it. A single ILIKE over
-- title and description answered none of those, so search runs off a purpose-
-- built document per jugaad instead.

-- Category vocabulary. The ids are already the Hinglish words people type;
-- this adds the English and Devanagari ways of asking for the same thing.
create table if not exists public.categories (
  id       text primary key,
  label    text not null,
  hindi    text not null,
  synonyms text[] not null default '{}'
);

insert into public.categories (id, label, hindi, synonyms) values
  ('ghar',     'Ghar',     'घर',        array['home','house','repair','furniture','wall','door']),
  ('rasoi',    'Rasoi',    'रसोई',      array['kitchen','food','cooking','khana','utensil','gas']),
  ('bijli',    'Bijli',    'बिजली',     array['power','electricity','current','gadget','light','wifi']),
  ('paani',    'Paani',    'पानी',      array['water','plumbing','tap','nal','leak','tank']),
  ('mausam',   'Mausam',   'मौसम',      array['weather','garmi','heat','summer','baarish','rain','cold']),
  ('gaadi',    'Gaadi',    'गाड़ी',     array['bike','car','scooter','vehicle','petrol','tyre']),
  ('safety',   'Suraksha', 'सुरक्षा',   array['safety','health','medical','first aid','injury','mosquito']),
  ('paisa',    'Paisa',    'पैसा',      array['money','save','cheap','budget','free','sasta']),
  ('rozmarra', 'Rozmarra', 'रोज़मर्रा', array['everyday','daily','life','routine'])
on conflict (id) do update
  set label = excluded.label, hindi = excluded.hindi, synonyms = excluded.synonyms;

alter table public.categories enable row level security;
drop policy if exists "categories are public" on public.categories;
create policy "categories are public" on public.categories for select using (true);

-- Two derived columns per jugaad: one for word matching, one for fuzzy.
-- A jugaad often needs two pictures: the thing, and the thing in use. The
-- first one stays in image_url because cards, the OG image and every existing
-- row depend on it; the rest live here. A plain array rather than a join table
-- because the cap is three and there is nothing else to say about each photo.
alter table public.jugaads add column if not exists image_urls text[] not null default '{}';

-- Someone whose jugaad fits none of the nine can propose a name for a tenth.
-- The row still files under a real category so it renders correctly; the
-- proposal rides along for a moderator to accept, re-file, or ignore.
alter table public.jugaads add column if not exists suggested_category text
  check (suggested_category is null or char_length(suggested_category) between 2 and 30);

alter table public.jugaads add column if not exists search_text text;
alter table public.jugaads add column if not exists search_doc  tsvector;

-- Weights decide what a hit is worth: title beats tags, tags beat category,
-- category beats the body text. search_path includes `extensions` because
-- Supabase installs pg_trgm there, not in public.
create or replace function public.build_search(j public.jugaads)
returns table (txt text, doc tsvector)
language sql stable set search_path = public, extensions as $$
  select
    concat_ws(' ', j.title, array_to_string(j.problem_tags, ' '), j.category,
              c.label, array_to_string(c.synonyms, ' '), j.description,
              j.kahan, array_to_string(j.saman, ' '), array_to_string(j.kaise, ' '),
              j.kyun, j.kab_nahi),
    setweight(to_tsvector('english', coalesce(j.title, '')), 'A')
    || setweight(to_tsvector('english', array_to_string(j.problem_tags, ' ')), 'B')
    || setweight(to_tsvector('english',
         concat_ws(' ', j.category, c.label, c.hindi, array_to_string(c.synonyms, ' '))), 'C')
    || setweight(to_tsvector('english', array_to_string(j.saman, ' ')), 'B')
    || setweight(to_tsvector('english',
         concat_ws(' ', j.description, j.kahan, array_to_string(j.kaise, ' '),
                   j.kyun, j.kab_nahi)), 'D')
  from (select 1) one
  left join public.categories c on c.id = j.category;
$$;

create or replace function public.sync_search_columns()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare r record;
begin
  select * into r from public.build_search(new);
  new.search_text := r.txt;
  new.search_doc  := r.doc;
  return new;
end;
$$;

drop trigger if exists on_jugaad_search_sync on public.jugaads;
create trigger on_jugaad_search_sync
  before insert or update of title, description, problem_tags, category on public.jugaads
  for each row execute function public.sync_search_columns();

-- Backfill by touching every row, which fires the trigger above. Simpler than
-- duplicating the logic, and it repairs rows loaded before this existed.
update public.jugaads set title = title;

create index if not exists jugaads_search_doc_idx  on public.jugaads using gin (search_doc);
create index if not exists jugaads_search_trgm_idx on public.jugaads using gin (search_text gin_trgm_ops);

-- Search + filter + sort in one round trip.
create or replace function public.search_jugaads(
  q     text default '',
  cat   text default null,
  sort  text default 'trending',
  lim   integer default 30,
  off   integer default 0
)
returns setof public.jugaads
language sql stable security definer set search_path = public, extensions as $$
  with args as (
    select
      btrim(coalesce(q, ''))                                  as raw,
      websearch_to_tsquery('english', btrim(coalesce(q, ''))) as tsq
  )
  select j.*
  from public.jugaads j, args a
  where j.status = 'approved'
    and (cat is null or cat = '' or j.category = cat)
    and (
      a.raw = ''
      -- stemmed, order-independent word match ("cut power" finds "power cut")
      or j.search_doc @@ a.tsq
      -- substring, so a partial word lands while someone is still typing
      or j.search_text ilike '%' || a.raw || '%'
      -- fuzzy, so "jugad" still finds "jugaad"
      or word_similarity(a.raw, j.search_text) > 0.6
    )
  order by
    -- With a query, relevance leads and the chosen sort breaks ties.
    case when a.raw = '' then 0 else
        ts_rank_cd('{0.1,0.3,0.6,1.0}'::float4[], j.search_doc, a.tsq) * 10
      + (case when j.title ilike '%' || a.raw || '%' then 3 else 0 end)
      + (case when j.category = lower(a.raw) then 2 else 0 end)
      + word_similarity(a.raw, j.title)
    end desc,
    case when sort = 'new' then extract(epoch from j.created_at) end desc nulls last,
    case when sort = 'top' then j.upvotes end desc nulls last,
    case when sort = 'trending'
      -- greatest(..., 0) is load-bearing: a created_at in the future makes the
      -- age negative, and power(negative, 0.8) is undefined in Postgres
      -- (SQLSTATE 2201F). Seed data once drifted forwards and took every page
      -- down with a 500. Clamp rather than trust the data.
      then (j.upvotes + j.tried_count * 2)::numeric
           / power(greatest(extract(epoch from (now() - j.created_at)) / 3600, 0) + 2, 0.8)
    end desc nulls last,
    j.created_at desc,
    -- Last resort, and not optional: without a unique final key, rows that tie
    -- come back in arbitrary order and offset paging then shows one row twice
    -- while skipping another entirely.
    j.id
  limit least(lim, 120) offset greatest(off, 0);
$$;

-- How many rows the same filter matches, so the feed can say "40 of 132" and
-- know whether a "load more" button belongs on the page. The predicate is a
-- copy of the one in search_jugaads — if you change one, change both, or the
-- count and the results will quietly disagree.
create or replace function public.count_jugaads(
  q   text default '',
  cat text default null
)
returns bigint
language sql stable security definer set search_path = public, extensions as $$
  with args as (
    select
      btrim(coalesce(q, ''))                                  as raw,
      websearch_to_tsquery('english', btrim(coalesce(q, ''))) as tsq
  )
  select count(*)
  from public.jugaads j, args a
  where j.status = 'approved'
    and (cat is null or cat = '' or j.category = cat)
    and (
      a.raw = ''
      or j.search_doc @@ a.tsq
      or j.search_text ilike '%' || a.raw || '%'
      or word_similarity(a.raw, j.search_text) > 0.6
    );
$$;

-- Rows and the total in one round trip. The feed needs both on every render,
-- and two RPCs to Mumbai cost two network round trips — roughly 350ms each
-- from outside India, which is most of the page's latency at this size. The
-- window function computes the count over the same filtered set, so the two
-- can never disagree the way separate queries could.
create or replace function public.search_jugaads_page(
  q     text default '',
  cat   text default null,
  sort  text default 'trending',
  lim   integer default 24,
  off   integer default 0
)
returns table (jugaad public.jugaads, total bigint)
language sql stable security definer set search_path = public, extensions as $$
  with args as (
    select
      btrim(coalesce(q, ''))                                  as raw,
      websearch_to_tsquery('english', btrim(coalesce(q, ''))) as tsq
  ),
  matched as (
    -- The whole row as ONE composite column, not j.* plus relevance.
    -- j.* would make this CTE one column wider than public.jugaads, and
    -- the cast that used to follow then fails with "cannot cast type
    -- record to jugaads" the moment anyone adds a column to the table.
    select j as rec,
           case when a.raw = '' then 0 else
               ts_rank_cd('{0.1,0.3,0.6,1.0}'::float4[], j.search_doc, a.tsq) * 10
             + (case when j.title ilike '%' || a.raw || '%' then 3 else 0 end)
             + (case when j.category = lower(a.raw) then 2 else 0 end)
             + word_similarity(a.raw, j.title)
           end as relevance
    from public.jugaads j, args a
    where j.status = 'approved'
      and (cat is null or cat = '' or j.category = cat)
      and (
        a.raw = ''
        or j.search_doc @@ a.tsq
        or j.search_text ilike '%' || a.raw || '%'
        or word_similarity(a.raw, j.search_text) > 0.6
      )
  )
  select m.rec, count(*) over () as total
  from matched m
  order by
    m.relevance desc,
    case when sort = 'new' then extract(epoch from (m.rec).created_at) end desc nulls last,
    case when sort = 'top' then (m.rec).upvotes end desc nulls last,
    case when sort = 'trending'
      then ((m.rec).upvotes + (m.rec).tried_count * 2)::numeric
           / power(greatest(extract(epoch from (now() - (m.rec).created_at)) / 3600, 0) + 2, 0.8)
    end desc nulls last,
    (m.rec).created_at desc,
    (m.rec).id
  limit least(lim, 120) offset greatest(off, 0);
$$;

grant execute on function public.search_jugaads_page to anon, authenticated;

-- Leaderboard. Aggregated, no personal data beyond a display name.
-- Signature changed (avatar_url added), so drop the old one first.
drop function if exists public.leaderboard(integer);
create or replace function public.leaderboard(lim integer default 25)
returns table (
  id uuid,
  display_name text,
  avatar_emoji text,
  avatar_url text,
  approved_count integer,
  upvotes_received integer,
  score integer
)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name, p.avatar_emoji, p.avatar_url, p.approved_count, p.upvotes_received,
         (p.approved_count * 10 + p.upvotes_received) as score
  from public.profiles p
  where p.approved_count > 0 or p.upvotes_received > 0
  order by score desc, p.approved_count desc, p.created_at asc
  limit least(lim, 100);
$$;

-- Aggregate counts for the category chips.
create or replace function public.category_counts()
returns table (category text, count bigint)
language sql stable security definer set search_path = public as $$
  select category, count(*) from public.jugaads
  where status = 'approved' group by category;
$$;

grant execute on function public.jugaad_of_the_day, public.search_jugaads,
                          public.count_jugaads, public.leaderboard, public.category_counts
  to anon, authenticated;

-- =====================================================================
--  Storage
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'jugaad-media', 'jugaad-media', true, 8388608,
  -- Photos only. Video is no longer accepted: a feed of clips exhausts the
  -- free egress tier in a few hundred page views, and .mov from an iPhone
  -- plays inconsistently on the Android phones most of this audience uses.
  -- The client refuses non-images too, but the bucket is the boundary that
  -- actually holds.
  array['image/jpeg','image/png','image/webp','image/gif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 8388608,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media is publicly readable" on storage.objects;
drop policy if exists "signed in users can upload" on storage.objects;
create policy "media is publicly readable" on storage.objects for select
  using (bucket_id = 'jugaad-media');
create policy "signed in users can upload" on storage.objects for insert
  to authenticated with check (bucket_id = 'jugaad-media');

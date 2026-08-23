-- =====================================================================
--  Jugaad.fyi — full schema. Paste into Supabase SQL Editor and run.
--  Safe to re-run.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  display_name     text not null default 'Anonymous Jugaadu',
  avatar_emoji     text not null default '🛠️',
  approved_count   integer not null default 0,
  upvotes_received integer not null default 0,
  created_at       timestamptz not null default now()
);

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

-- Every auth user (including anonymous ones) gets a profile.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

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

-- Deterministic per-day pick, same for everyone, no cron needed.
create or replace function public.jugaad_of_the_day()
returns setof public.jugaads
language sql stable security definer set search_path = public as $$
  select * from public.jugaads
  where status = 'approved'
  order by md5(id::text || current_date::text)
  limit 1;
$$;

-- Search + filter + sort in one round trip.
create or replace function public.search_jugaads(
  q     text default '',
  cat   text default null,
  sort  text default 'trending',
  lim   integer default 30,
  off   integer default 0
)
returns setof public.jugaads
language sql stable security definer set search_path = public as $$
  select j.*
  from public.jugaads j
  where j.status = 'approved'
    and (cat is null or cat = '' or j.category = cat)
    and (
      q is null or q = ''
      or j.title ilike '%' || q || '%'
      or j.description ilike '%' || q || '%'
      or exists (select 1 from unnest(j.problem_tags) t where t ilike '%' || q || '%')
    )
  order by
    case when sort = 'new' then extract(epoch from j.created_at) end desc nulls last,
    case when sort = 'top' then j.upvotes end desc nulls last,
    case when sort = 'trending'
      then (j.upvotes + j.tried_count * 2)::numeric
           / power(extract(epoch from (now() - j.created_at)) / 3600 + 2, 0.8)
    end desc nulls last,
    j.created_at desc
  limit least(lim, 60) offset off;
$$;

-- Leaderboard. Aggregated, no personal data beyond a display name.
create or replace function public.leaderboard(lim integer default 25)
returns table (
  id uuid,
  display_name text,
  avatar_emoji text,
  approved_count integer,
  upvotes_received integer,
  score integer
)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name, p.avatar_emoji, p.approved_count, p.upvotes_received,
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
                          public.leaderboard, public.category_counts
  to anon, authenticated;

-- =====================================================================
--  Storage
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'jugaad-media', 'jugaad-media', true, 8388608,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime','video/webm']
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

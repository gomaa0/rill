-- Rill Phase 1 schema.
-- Ownership rule used everywhere: profile_id set = personal, profile_id null = shared with the family.

create schema if not exists private;

-- Settings ------------------------------------------------------------------
create table private.settings (
  only_row boolean primary key default true check (only_row),
  owner_email text,                            -- the only account that may create the first family
  open_signup boolean not null default false   -- true: anyone who signs in may create a family
);
insert into private.settings default values;

-- Families and profiles ------------------------------------------------------
create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families on delete cascade,
  user_id uuid not null references auth.users on delete cascade, -- the login that controls this profile
  display_name text not null check (char_length(display_name) between 1 and 60),
  role text not null default 'member' check (role in ('admin','member')),
  kind text not null default 'adult' check (kind in ('adult','child')), -- 'child' unused in Phase 1
  locale text not null default 'en' check (locale in ('en','ar')),
  prefs jsonb not null default '{}',  -- layout, density, filters, playback choice
  last_visit_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, family_id)
);
create index on public.profiles (user_id);
create index on public.profiles (family_id);

create table public.family_invites (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin','member')),
  token_hash bytea not null unique,
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.family_invites (family_id);

-- YouTube catalogue: one row per channel or video, shared by everyone. Only the server writes here.
-- fetched_at drives the 30-day refresh that YouTube's policy requires.
create table public.channels (
  id text primary key check (id ~ '^UC[A-Za-z0-9_-]{22}$'),
  title text,
  handle text,
  avatar_url text,
  uploads_playlist_id text,
  fetched_at timestamptz,
  unavailable_at timestamptz
);
create index on public.channels (fetched_at nulls first);

create table public.videos (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{11}$'),
  channel_id text not null references public.channels,
  title text not null,
  description text,
  thumbnail_url text,
  published_at timestamptz not null,
  duration_s integer check (duration_s >= 0),
  format text not null default 'video' check (format in ('video','short','live','upcoming')),
  format_is_guess boolean not null default false, -- YouTube has no reliable Shorts flag
  embeddable boolean not null default true,
  made_for_kids boolean,
  fetched_at timestamptz not null default now(),
  unavailable_at timestamptz
);
create index on public.videos (channel_id, published_at desc, id desc);
create index on public.videos (published_at desc, id desc);
create index on public.videos (fetched_at);

create table private.channel_sync (
  channel_id text primary key references public.channels on delete cascade,
  next_check_at timestamptz not null default now(),
  last_ok_at timestamptz,
  last_error text,
  failures integer not null default 0
);
create index on private.channel_sync (next_check_at);

create table private.api_usage (
  day date not null,            -- Pacific Time day, when YouTube resets quota
  bucket text not null check (bucket in ('general','search')),
  used integer not null default 0,
  primary key (day, bucket)
);

create table private.seed_channels (
  channel_id text primary key references public.channels
);

-- Tracking ---------------------------------------------------------------------
-- A profile's own row wins over the family's shared row, so anyone can mute a shared channel.
-- removed_at is kept so re-seeding never brings back a channel somebody removed.
create table public.channel_subscriptions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families on delete cascade,
  profile_id uuid,
  channel_id text not null references public.channels,
  tracked boolean not null default true,
  notify text not null default 'digest' check (notify in ('off','digest','instant')),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  foreign key (profile_id, family_id) references public.profiles (id, family_id) on delete cascade,
  unique nulls not distinct (family_id, profile_id, channel_id)
);
create index on public.channel_subscriptions (channel_id);
create index on public.channel_subscriptions (profile_id);

-- Topics -------------------------------------------------------------------------
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families on delete cascade,
  profile_id uuid,
  parent_id uuid,
  name text not null check (char_length(name) between 1 and 80),
  name_ar text check (char_length(name_ar) between 1 and 80),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, family_id),
  foreign key (profile_id, family_id) references public.profiles (id, family_id) on delete cascade,
  foreign key (parent_id, family_id) references public.topics (id, family_id)
);
create unique index topics_sibling_name on public.topics
  (family_id, profile_id, parent_id, lower(name)) nulls not distinct where deleted_at is null;
create index on public.topics (parent_id);
create index on public.topics (profile_id);

create function private.check_topic_parent() returns trigger
language plpgsql security definer set search_path = '' as $$
declare parent public.topics;
begin
  if new.parent_id is null then return new; end if;
  -- One tree edit at a time per family, so two simultaneous moves can't form a loop.
  perform pg_advisory_xact_lock(hashtextextended(new.family_id::text, 1));
  select * into parent from public.topics where id = new.parent_id and deleted_at is null;
  if parent.id is null then raise exception 'parent topic not found' using errcode = '23503'; end if;
  -- A whole branch is either personal or family, so it is always clear who can see it.
  if parent.profile_id is distinct from new.profile_id then
    raise exception 'personal topics and family topics live in separate branches' using errcode = '23514';
  end if;
  if exists (
    with recursive up as (
      select parent.id, parent.parent_id
      union all
      select t.id, t.parent_id from public.topics t join up on t.id = up.parent_id
    ) cycle id set looped using path
    select 1 from up where up.id = new.id
  ) then raise exception 'a topic cannot be inside itself' using errcode = '23514'; end if;
  return new;
end $$;
create trigger check_topic_parent before insert or update of parent_id on public.topics
  for each row execute function private.check_topic_parent();

-- A video or a channel filed under a topic, personally or for the family.
create table public.topic_items (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families on delete cascade,
  profile_id uuid,
  topic_id uuid not null,
  video_id text references public.videos,
  channel_id text references public.channels,
  created_at timestamptz not null default now(),
  check (num_nonnulls(video_id, channel_id) = 1),
  foreign key (profile_id, family_id) references public.profiles (id, family_id) on delete cascade,
  foreign key (topic_id, family_id) references public.topics (id, family_id) on delete cascade,
  unique nulls not distinct (topic_id, profile_id, video_id, channel_id)
);
create index on public.topic_items (video_id) where video_id is not null;
create index on public.topic_items (channel_id) where channel_id is not null;
create index on public.topic_items (profile_id);
create index on public.topic_items (family_id);

-- Personal state: always private to the profile -----------------------------------
-- Each flag has its own column, so two devices changing different flags never overwrite each other.
create table public.video_states (
  profile_id uuid not null references public.profiles on delete cascade,
  video_id text not null references public.videos,
  watched_at timestamptz,
  watch_later_at timestamptz,
  interested_at timestamptz,
  favourite_at timestamptz,
  dismissed_at timestamptz,
  progress_s integer check (progress_s >= 0),
  primary key (profile_id, video_id)
);
create index on public.video_states (video_id);
create index on public.video_states (profile_id, watch_later_at desc) where watch_later_at is not null;
create index on public.video_states (profile_id, favourite_at desc) where favourite_at is not null;

create table public.watch_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles on delete cascade,
  video_id text not null references public.videos,
  source text not null check (source in ('player','external','manual')),
  started_at timestamptz not null default now(),
  seconds integer check (seconds >= 0)
);
create index on public.watch_events (profile_id, started_at desc);
create index on public.watch_events (video_id);

-- Collections and notes --------------------------------------------------------------
-- Watch Later, Interested, Watched, Favourites and Dismissed come from video_states; these are the custom ones.
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families on delete cascade,
  profile_id uuid,
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, family_id),
  foreign key (profile_id, family_id) references public.profiles (id, family_id) on delete cascade
);
create index on public.collections (family_id);
create index on public.collections (profile_id);

create table public.collection_items (
  collection_id uuid not null references public.collections on delete cascade,
  video_id text not null references public.videos,
  added_at timestamptz not null default now(),
  primary key (collection_id, video_id)
);
create index on public.collection_items (video_id);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null,
  profile_id uuid not null,
  video_id text not null references public.videos,
  body text not null check (char_length(body) between 1 and 20000),
  at_second integer check (at_second >= 0),
  shared boolean not null default false,
  updated_at timestamptz not null default now(),
  foreign key (profile_id, family_id) references public.profiles (id, family_id) on delete cascade
);
create index on public.notes (profile_id, video_id);
create index on public.notes (family_id, video_id) where shared;
create index on public.notes (video_id);

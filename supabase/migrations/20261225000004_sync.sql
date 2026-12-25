-- Everything the YouTube sync needs. Only the server (service_role) can call these, except my_channels.

-- Every known channel gets a place in the checking schedule.
create function private.schedule_channel() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into private.channel_sync (channel_id) values (new.id) on conflict do nothing;
  return null;
end $$;
create trigger schedule_channel after insert on public.channels for each row execute function private.schedule_channel();

create index on public.videos (fetched_at) where unavailable_at is null and duration_s is null and format in ('live','upcoming');

create table private.rate_limits (
  key text not null,
  hour timestamptz not null default date_trunc('hour', now()),
  used integer not null default 1,
  primary key (key, hour)
);

-- Reserves quota before a call is made. False means today's ceiling would be passed, so don't call.
create function public.take_quota(p_bucket text, p_units integer, p_ceiling integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_units > p_ceiling then return false; end if;
  insert into private.api_usage as u (day, bucket, used)
    values ((now() at time zone 'America/Los_Angeles')::date, p_bucket, p_units)
    on conflict (day, bucket) do update set used = u.used + p_units where u.used + p_units <= p_ceiling;
  return found;
end $$;

-- False once this key has been used p_max times in the current hour.
create function public.allow_action(p_key text, p_max integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from private.rate_limits where hour < now() - interval '1 day';
  insert into private.rate_limits as r (key) values (p_key)
    on conflict (key, hour) do update set used = r.used + 1 where r.used < p_max;
  return found;
end $$;

-- Takes the channels whose check is due. Two runs at once never get the same channel,
-- and if a run dies, its channels come back after 15 minutes.
create function public.claim_channels(p_limit integer)
returns table (channel_id text, uploads_playlist_id text, checked_before boolean)
language sql security definer set search_path = '' as $$
  update private.channel_sync cs set next_check_at = now() + interval '15 minutes'
  from public.channels c
  where c.id = cs.channel_id and cs.channel_id in (
    select s.channel_id from private.channel_sync s join public.channels ch on ch.id = s.channel_id
    where s.next_check_at <= now() and ch.uploads_playlist_id is not null and ch.unavailable_at is null
      and exists (select 1 from public.channel_subscriptions sub where sub.channel_id = s.channel_id and sub.tracked and sub.removed_at is null)
    order by s.next_check_at limit p_limit for update of s skip locked)
  returning cs.channel_id, c.uploads_playlist_id, cs.last_ok_at is not null
$$;

-- p_failed: {"channel id": "reason"}. Quiet channels are checked less often; failures wait longer each time.
create function public.finish_channels(p_ok text[], p_failed jsonb default '{}') returns void
language sql security definer set search_path = '' as $$
  update private.channel_sync cs set last_ok_at = now(), last_error = null, failures = 0,
    next_check_at = now() + case when exists (select 1 from public.videos v
      where v.channel_id = cs.channel_id and v.published_at > now() - interval '90 days') then interval '2 hours' else interval '12 hours' end
  where cs.channel_id = any (p_ok);
  update private.channel_sync cs set failures = cs.failures + 1, last_error = p_failed ->> cs.channel_id,
    next_check_at = now() + least(interval '1 hour' * power(2, least(cs.failures, 5)), interval '24 hours')
  where p_failed ? cs.channel_id;
$$;

create function public.unknown_videos(p_ids text[]) returns setof text
language sql stable security definer set search_path = '' as
$$ select distinct i from unnest(p_ids) i where not exists (select 1 from public.videos v where v.id = i) $$;

-- Details due for a refresh: well inside YouTube's 30-day limit, and hourly for live and upcoming videos.
create function public.stale_videos(p_limit integer) returns setof text
language sql stable security definer set search_path = '' as $$
  (select id from public.videos where unavailable_at is null and duration_s is null and format in ('live','upcoming')
    and fetched_at < now() - interval '1 hour' order by fetched_at limit p_limit)
  union
  (select id from public.videos where fetched_at < now() - interval '25 days' order by fetched_at limit p_limit)
  limit p_limit
$$;

-- The channels one profile follows: its own row wins over the family's.
create function public.my_channels(p_profile uuid) returns table (
  channel_id text, title text, handle text, avatar_url text, shared boolean,
  unavailable boolean, last_ok_at timestamptz, failing boolean, newest_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.title, c.handle, c.avatar_url, s.profile_id is null, c.unavailable_at is not null, y.last_ok_at, coalesce(y.failures > 0, false),
    (select max(v.published_at) from public.videos v where v.channel_id = c.id and v.unavailable_at is null)
  from (
    select distinct on (cs.channel_id) cs.* from public.channel_subscriptions cs join public.profiles p on p.id = p_profile
    where cs.profile_id = p.id or (cs.profile_id is null and cs.family_id = p.family_id)
    order by cs.channel_id, cs.profile_id nulls last
  ) s join public.channels c on c.id = s.channel_id left join private.channel_sync y on y.channel_id = c.id
  where s.tracked and s.removed_at is null and p_profile in (select private.my_profiles())
  order by lower(c.title) nulls last, c.id
$$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('take_quota','allow_action','claim_channels','finish_channels','unknown_videos','stale_videos','my_channels')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to %s', f, case when f::text like '%my_channels%' then 'authenticated' else 'service_role' end);
  end loop;
end $$;

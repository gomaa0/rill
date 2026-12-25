-- Actions that need more than a single-row change. Each one checks the caller itself.

-- The profile row including private preferences, for the caller's own profiles only.
create function public.my_profiles() returns setof public.profiles
language sql stable security definer set search_path = '' as
$$ select * from public.profiles where user_id = (select auth.uid()) order by created_at $$;

create function public.create_family(family_name text, display_name text, locale text default 'en') returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); fam uuid; admin_profile uuid; item jsonb; parent uuid;
  -- [path, Arabic name]; parents come first. "Favourites" is a built-in list, so it isn't repeated here.
  tree jsonb := '[
    [["Tech"],"تقنية"],
    [["Tech","Artificial Intelligence"],"الذكاء الاصطناعي"],
    [["Tech","Artificial Intelligence","Generative AI"],"الذكاء الاصطناعي التوليدي"],
    [["Tech","Artificial Intelligence","RAG"],null],
    [["Tech","Artificial Intelligence","AI Agents"],"وكلاء الذكاء الاصطناعي"],
    [["Tech","Artificial Intelligence","LLMs"],"النماذج اللغوية الكبيرة"],
    [["Tech","Artificial Intelligence","AI Engineering"],"هندسة الذكاء الاصطناعي"],
    [["Tech","Artificial Intelligence","Prompt Engineering"],"هندسة الأوامر"],
    [["Tech","Software Engineering"],"هندسة البرمجيات"],
    [["Tech","Software Engineering","Frontend"],"الواجهات الأمامية"],
    [["Tech","Software Engineering","Frontend","React"],null],
    [["Tech","Software Engineering","Frontend","Next.js"],null],
    [["Tech","Software Engineering","Backend"],"الواجهات الخلفية"],
    [["Tech","Software Engineering","Backend","Node.js"],null],
    [["Tech","Software Engineering","Backend","GraphQL"],null],
    [["Tech","Software Engineering","TypeScript"],null],
    [["Tech","Software Engineering","System Design"],"تصميم الأنظمة"],
    [["Tech","Software Engineering","Testing"],"الاختبار"],
    [["Tech","Software Engineering","DevOps"],null],
    [["Tech","Hot Topics"],"مواضيع ساخنة"],
    [["Religion"],"الدين"],
    [["Religion","Quran"],"القرآن"],
    [["Religion","Hadith"],"الحديث"],
    [["Religion","Seerah"],"السيرة"],
    [["Religion","Islamic Education"],"التربية الإسلامية"],
    [["Politics"],"السياسة"],
    [["Business"],"الأعمال"],
    [["Education"],"التعليم"],
    [["Personal Development"],"تطوير الذات"]
  ]';
  path text[]; ids jsonb := '{}'; new_id uuid; n integer := 0;
begin
  if uid is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(7261);
  if exists (select 1 from public.profiles p where p.user_id = uid) then
    raise exception 'you already belong to a family' using errcode = '23505'; end if;
  if not exists (select 1 from private.settings s where s.open_signup
      or (lower(s.owner_email) = lower(auth.jwt() ->> 'email') and not exists (select 1 from public.families))) then
    raise exception 'Rill is invite-only' using errcode = '42501'; end if;

  insert into public.families (name) values (family_name) returning id into fam;
  insert into public.profiles (family_id, user_id, display_name, role, locale)
    values (fam, uid, create_family.display_name, 'admin', create_family.locale) returning id into admin_profile;

  for item in select * from jsonb_array_elements(tree) loop
    n := n + 1;
    path := array(select jsonb_array_elements_text(item->0));
    parent := (ids ->> array_to_string(path[1:cardinality(path)-1], '/'))::uuid;
    insert into public.topics (family_id, parent_id, name, name_ar, position)
      values (fam, parent, path[cardinality(path)], item->>1, n) returning id into new_id;
    ids := ids || jsonb_build_object(array_to_string(path, '/'), new_id);
  end loop;

  insert into public.channel_subscriptions (family_id, channel_id) select fam, s.channel_id from private.seed_channels s;
  return fam;
end $$;

create function public.accept_invite(token text, display_name text, locale text default 'en') returns uuid
language plpgsql security definer set search_path = '' as $$
declare inv public.family_invites; uid uuid := auth.uid(); new_id uuid;
begin
  select * into inv from public.family_invites
    where token_hash = sha256(convert_to(token, 'utf8')) and accepted_at is null and expires_at > now() for update;
  if uid is null or inv.id is null or lower(inv.email) is distinct from lower(auth.jwt() ->> 'email') then
    raise exception 'this invite is not valid for your account' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles p where p.user_id = uid) then
    raise exception 'you already belong to a family' using errcode = '23505'; end if;
  insert into public.profiles (family_id, user_id, display_name, role, locale)
    values (inv.family_id, uid, accept_invite.display_name, inv.role, accept_invite.locale) returning id into new_id;
  update public.family_invites set accepted_at = now() where id = inv.id;
  return new_id;
end $$;

create function public.set_member_role(target uuid, new_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare fam uuid;
begin
  select family_id into fam from public.profiles where id = target and family_id in (select private.my_admin_families());
  if fam is null then raise exception 'only a family admin can do this' using errcode = '42501'; end if;
  perform 1 from public.families where id = fam for update;
  update public.profiles set role = new_role where id = target;
  if not exists (select 1 from public.profiles where family_id = fam and role = 'admin') then
    raise exception 'a family needs at least one admin' using errcode = '23514'; end if;
end $$;

-- Your own topics are yours to change; shared ones are removed or merged by an admin.
create function private.require_topic_owner(topic uuid) returns public.topics
language plpgsql stable security definer set search_path = '' as $$
declare t public.topics;
begin
  select * into t from public.topics where id = topic and deleted_at is null and (
    profile_id in (select private.my_profiles())
    or (profile_id is null and family_id in (select private.my_admin_families())));
  if t.id is null then raise exception 'topic not found, or only an admin can do this' using errcode = '42501'; end if;
  return t;
end $$;
revoke execute on function private.require_topic_owner(uuid) from public;

-- Hides the topic and everything below it. Its filed items stay, so undo is one call.
create function public.delete_topic(topic uuid) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare stamp timestamptz := clock_timestamp();
begin
  perform private.require_topic_owner(topic);
  with recursive down as (
    select topic as id union select t.id from public.topics t join down on t.parent_id = down.id
  ) update public.topics set deleted_at = stamp where id in (select id from down) and deleted_at is null;
  return stamp;
end $$;

create function public.restore_topic(topic uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.topics;
begin
  select * into t from public.topics where id = topic and deleted_at is not null and (
    profile_id in (select private.my_profiles())
    or (profile_id is null and family_id in (select private.my_admin_families())));
  if t.id is null then raise exception 'topic not found, or only an admin can do this' using errcode = '42501'; end if;
  if exists (select 1 from public.topics where id = t.parent_id and deleted_at is not null) then
    raise exception 'restore the parent topic first' using errcode = '23514'; end if;
  update public.topics set deleted_at = null where deleted_at = t.deleted_at and id in (
    with recursive down as (
      select topic as id union select c.id from public.topics c join down on c.parent_id = down.id
    ) select id from down);
end $$;

create function public.merge_topics(source uuid, target uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.topics := private.require_topic_owner(source); t public.topics;
begin
  select * into t from public.topics where id = target and deleted_at is null and family_id = s.family_id
    and (profile_id is null or profile_id in (select private.my_profiles()));
  if t.id is null or t.id = s.id then raise exception 'pick a different topic to merge into' using errcode = '23514'; end if;
  if s.profile_id is null and t.profile_id is not null then
    raise exception 'a shared topic can only merge into another shared topic' using errcode = '23514'; end if;
  -- Children first: the parent check refuses a target that sits inside the source.
  update public.topics set parent_id = target where parent_id = source and deleted_at is null;
  insert into public.topic_items (family_id, profile_id, topic_id, video_id, channel_id, created_at)
    select family_id, profile_id, target, video_id, channel_id, created_at from public.topic_items where topic_id = source
    on conflict do nothing;
  update public.topics set deleted_at = clock_timestamp() where id = source;
end $$;

-- One page of the home feed, newest first. Runs with the caller's own access.
-- backlog = published before the channel was followed; those never count as new or unwatched.
create function public.feed_page(
  p_profile uuid, p_from timestamptz default null, p_before timestamptz default 'infinity', p_before_id text default '~',
  p_limit integer default 30, p_topic uuid default null, p_channel text default null, p_unwatched boolean default false
) returns table (video_id text, channel_id text, published_at timestamptz, watched boolean, backlog boolean)
language sql stable security invoker set search_path = '' as $$
  with recursive wanted as (
    select t.id from public.topics t where t.id = p_topic and t.deleted_at is null
    union
    select t.id from public.topics t join wanted w on t.parent_id = w.id where t.deleted_at is null
  ), followed as materialized (
    -- "distinct on" keeps the profile's own row ahead of the family's
    select s.channel_id, s.created_at from (
      select distinct on (cs.channel_id) cs.channel_id, cs.created_at, cs.tracked and cs.removed_at is null as active
      from public.channel_subscriptions cs
      where (cs.profile_id = p_profile
          or (cs.profile_id is null and cs.family_id = (select pr.family_id from public.profiles pr where pr.id = p_profile)))
        and (p_channel is null or cs.channel_id = p_channel)
      order by cs.channel_id, cs.profile_id nulls last
    ) s where s.active and p_profile in (select private.my_profiles())
  ), topic_hits as materialized (
    select ti.video_id, ti.channel_id from public.topic_items ti join wanted w on w.id = ti.topic_id
    where ti.profile_id is null or ti.profile_id = p_profile
  )
  select v.id, v.channel_id, v.published_at, vs.watched_at is not null, v.published_at < f.created_at
  from followed f
  cross join lateral (
    select c.id, c.channel_id, c.published_at from public.videos c
    where c.channel_id = f.channel_id and c.unavailable_at is null
      and (c.published_at, c.id) < (p_before, p_before_id)
      and (not p_unwatched or c.published_at >= f.created_at)
      and (p_from is null or c.published_at >= p_from)
      and (p_topic is null or c.id in (select h.video_id from topic_hits h where h.video_id is not null)
        or c.channel_id in (select h.channel_id from topic_hits h where h.channel_id is not null))
      and not exists (select 1 from public.video_states d where d.profile_id = p_profile and d.video_id = c.id
        and (d.dismissed_at is not null or (p_unwatched and d.watched_at is not null)))
    order by c.published_at desc, c.id desc limit least(p_limit, 100)
  ) v
  left join public.video_states vs on vs.profile_id = p_profile and vs.video_id = v.id
  order by v.published_at desc, v.id desc limit least(p_limit, 100)
$$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('my_profiles','create_family','accept_invite','set_member_role','delete_topic','restore_topic','merge_topics','feed_page')
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- Who can see and change what. Every table has row level security; the grants below are the only ones.

create function private.my_profiles() returns setof uuid
language sql stable security definer set search_path = '' as
$$ select id from public.profiles where user_id = (select auth.uid()) $$;

create function private.my_families() returns setof uuid
language sql stable security definer set search_path = '' as
$$ select family_id from public.profiles where user_id = (select auth.uid()) $$;

create function private.my_admin_families() returns setof uuid
language sql stable security definer set search_path = '' as
$$ select family_id from public.profiles where user_id = (select auth.uid()) and role = 'admin' $$;

revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.my_profiles(), private.my_families(), private.my_admin_families() to authenticated;

do $$ declare t text; begin
  foreach t in array array['families','profiles','family_invites','channels','videos','channel_subscriptions',
    'topics','topic_items','video_states','watch_events','collections','collection_items','notes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;
grant usage on schema private to service_role;
grant select, insert, update, delete on all tables in schema private to service_role;

-- Families, profiles, invites
grant select, update (name) on public.families to authenticated;
create policy read on public.families for select to authenticated using (id in (select private.my_families()));
create policy rename on public.families for update to authenticated using (id in (select private.my_admin_families()));

-- prefs and last_visit_at stay out of this list: family members see names and roles only.
grant select (id, family_id, user_id, display_name, role, kind, locale, created_at) on public.profiles to authenticated;
grant update (display_name, locale, prefs, last_visit_at) on public.profiles to authenticated;
create policy read on public.profiles for select to authenticated using (family_id in (select private.my_families()));
create policy edit_own on public.profiles for update to authenticated using (user_id = (select auth.uid()));

grant select (id, family_id, email, role, expires_at, accepted_at, created_at), insert, delete
  on public.family_invites to authenticated;
create policy admin_read on public.family_invites for select to authenticated using (family_id in (select private.my_admin_families()));
create policy admin_add on public.family_invites for insert to authenticated with check (family_id in (select private.my_admin_families()));
create policy admin_remove on public.family_invites for delete to authenticated using (family_id in (select private.my_admin_families()));

-- Public YouTube details: any signed-in person can read, only the server writes
grant select on public.channels, public.videos to authenticated;
create policy read on public.channels for select to authenticated using (true);
create policy read on public.videos for select to authenticated using (true);

-- Personal-or-shared tables all follow the same rule
grant select, insert, update (tracked, notify, removed_at) on public.channel_subscriptions to authenticated;
grant select, insert, update (name, name_ar, parent_id, position) on public.topics to authenticated;
grant select, insert, delete on public.topic_items to authenticated;
grant select, insert, update (name, deleted_at) on public.collections to authenticated;
do $$ declare t text; rule text := '(profile_id in (select private.my_profiles()) or (profile_id is null and family_id in (select private.my_families())))';
begin
  foreach t in array array['channel_subscriptions','topics','collections'] loop
    execute format('create policy own_or_shared on public.%I for all to authenticated using (%s) with check (%s)', t, rule, rule);
  end loop;
  -- Filing something also requires being able to see the topic itself.
  execute format('create policy own_or_shared on public.topic_items for all to authenticated using (%s)
    with check (%s and topic_id in (select id from public.topics where deleted_at is null))', rule, rule);
end $$;

grant select, insert, delete on public.collection_items to authenticated;
create policy via_collection on public.collection_items for all to authenticated
  using (collection_id in (select id from public.collections)) with check (collection_id in (select id from public.collections));

-- Private to the profile, including from family admins
grant select, insert, update, delete on public.video_states to authenticated;
create policy own on public.video_states for all to authenticated
  using (profile_id in (select private.my_profiles())) with check (profile_id in (select private.my_profiles()));
grant select, insert, delete on public.watch_events to authenticated;
create policy own on public.watch_events for all to authenticated
  using (profile_id in (select private.my_profiles())) with check (profile_id in (select private.my_profiles()));

grant select, insert, update (body, at_second, shared, updated_at), delete on public.notes to authenticated;
create policy own on public.notes for all to authenticated
  using (profile_id in (select private.my_profiles())) with check (profile_id in (select private.my_profiles()));
create policy read_shared on public.notes for select to authenticated
  using (shared and family_id in (select private.my_families()));

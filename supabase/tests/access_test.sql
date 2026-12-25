-- Behaviour and privacy checks. Any failure stops the script.
\set ON_ERROR_STOP on
set client_min_messages = notice;
create schema t;
create function t.login(who text) returns void language sql security definer as $$
  select set_config('request.jwt.claims', json_build_object('sub', u.id, 'email', u.email)::text, false) from auth.users u where u.email = who $$;
create function t.ok(label text, cond boolean) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAILED: %', label; end if; raise notice 'ok  %', label; end $$;
create function t.refused(label text, stmt text) returns void language plpgsql as $$
declare state text;
begin
  begin execute stmt; exception when others then state := sqlstate; end;
  if state is null then raise exception 'FAILED (was allowed): %', label; end if;
  if state not in ('42501','23514','23505','23503') then raise exception 'FAILED (wrong error %): %', state, label; end if;
  raise notice 'ok  % (%)', label, state;
end $$;
grant usage on schema t to authenticated, anon;
create temp table v (k text primary key, id uuid); grant all on v to authenticated;

insert into auth.users values (gen_random_uuid(),'a@x.test'),(gen_random_uuid(),'b@x.test'),(gen_random_uuid(),'c@x.test');
insert into videos (id, channel_id, title, published_at) values
  ('vid00000001','UCruPFdKtGG8Oz5dvha6WWgA','one', now() - interval '1 hour'),
  ('vid00000002','UCruPFdKtGG8Oz5dvha6WWgA','two', now() - interval '2 days');

-- Admin creates the family
select t.login('a@x.test'); set role authenticated;
select t.refused('nobody can claim a new install before the owner is set', $$select create_family('x','x')$$);
reset role; update private.settings set owner_email = 'A@x.test';
select t.login('c@x.test'); set role authenticated;
select t.refused('only the owner can create the first family', $$select create_family('x','x')$$);
select t.login('a@x.test');
insert into v select 'fam', create_family('Test family','Admin');
insert into v select 'A', id from my_profiles();
select t.ok('29 starter topics', (select count(*) = 29 from topics));
select t.ok('seed channel is tracked', (select count(*) = 1 from channel_subscriptions where tracked));
select t.refused('second family for the same login', $$select create_family('x','x')$$);
insert into family_invites (family_id, email, token_hash) select id, 'b@x.test', sha256('secret') from v where k='fam';

-- Stranger
select t.login('c@x.test');
select t.refused('sign-up is invite-only', $$select create_family('x','x')$$);
select t.refused('invite only works for its email', $$select accept_invite('secret','C')$$);
select t.ok('stranger sees no family data', (select count(*) from topics) + (select count(*) from profiles) + (select count(*) from channel_subscriptions) = 0);
select t.ok('stranger gets an empty feed', (select count(*) = 0 from feed_page((select id from v where k='A'))));

-- Member joins
select t.login('b@x.test');
insert into v select 'B', accept_invite('secret','Member');
select t.refused('invite cannot be reused', $$select accept_invite('secret','B')$$);
select t.ok('member sees shared topics', (select count(*) = 29 from topics));
select t.refused('member cannot make themself admin', $$select set_member_role((select id from v where k='B'),'admin')$$);
select t.refused('member cannot edit role directly', $$update profiles set role='admin'$$);
select t.refused('member cannot read private preferences', $$select prefs from profiles$$);
select t.refused('member cannot write the catalogue', $$update videos set title='x'$$);
select t.refused('member cannot delete a shared topic', $$select delete_topic((select id from topics where name='Tech'))$$);

-- Private state stays private, both ways
insert into video_states (profile_id, video_id, watched_at) select id, 'vid00000001', now() from v where k='B';
insert into watch_events (profile_id, video_id, source) select id, 'vid00000001', 'player' from v where k='B';
insert into notes (family_id, profile_id, video_id, body, shared) select f.id, b.id, 'vid00000001', x.body, x.shared
  from v f, v b, (values ('mine',false),('ours',true)) x(body, shared) where f.k='fam' and b.k='B';
insert into topics (family_id, profile_id, name) select f.id, b.id, 'Private B' from v f, v b where f.k='fam' and b.k='B';
insert into v select 'privB', id from topics where name='Private B';
insert into topic_items (family_id, profile_id, topic_id, video_id) select f.id, b.id, t.id, 'vid00000002'
  from v f, v b, topics t where f.k='fam' and b.k='B' and t.name='RAG';
select t.ok('a parent topic includes everything below it',
  (select array_agg(video_id) = array['vid00000002'] from feed_page((select id from v where k='B'), p_topic => (select id from topics where name='Tech'))));
select t.ok('videos from before following are backlog, not unwatched', (select bool_and(backlog) from feed_page((select id from v where k='B'))) and not exists (select from feed_page((select id from v where k='B'), p_unwatched => true)));
reset role; update channel_subscriptions set created_at = now() - interval '9 days'; set role authenticated;
select t.ok('unwatched filter', (select array_agg(video_id) = array['vid00000002'] from feed_page((select id from v where k='B'), p_unwatched => true)));

select t.login('a@x.test');
select t.ok('admin cannot see member history or watched state', (select count(*) from watch_events) + (select count(*) from video_states) = 0);
select t.ok('admin sees only the shared note', (select array_agg(body) = array['ours'] from notes));
select t.ok('admin cannot see a personal topic or personal filing', not exists (select from topics where name='Private B') and not exists (select from topic_items));
select t.refused('admin cannot file into a member''s personal topic', $$insert into topic_items (family_id, topic_id, video_id) select f.id, t.id, 'vid00000001' from v f, v t where f.k='fam' and t.k='privB'$$);
select t.refused('admin cannot write as a member', $$insert into video_states (profile_id, video_id) select id, 'vid00000002' from v where k='B'$$);
select t.ok('admin feed unaffected by member''s watched state', (select count(*) = 2 and not bool_or(watched) from feed_page((select id from v where k='A'))));
select t.refused('last admin cannot step down', $$select set_member_role((select id from v where k='A'),'member')$$);

-- Topic tree rules
select t.refused('a topic cannot go inside its own descendant', $$update topics set parent_id=(select id from topics where name='React') where name='Tech'$$);
select t.refused('no duplicate names side by side', $$insert into topics (family_id, name) select id, 'tech' from v where k='fam'$$);
select t.refused('a shared topic cannot sit under a personal one', $$update topics set parent_id=(select id from v where k='privB') where name='Politics'$$);
select t.refused('a personal topic cannot sit under a family one', $$insert into topics (family_id, profile_id, parent_id, name) select f.id, a.id, (select id from topics where name='Politics'), 'mine' from v f, v a where f.k='fam' and a.k='A'$$);
select t.refused('cannot merge a topic into its own child', $$select merge_topics((select id from topics where name='Tech'),(select id from topics where name='RAG'))$$);
insert into v select 'llm', id from topics where name='LLMs';
select merge_topics((select id from topics where name='RAG'), (select id from v where k='llm'));
select t.login('b@x.test');
select t.ok('merging a shared topic carries members'' personal filing', exists (select from topic_items where topic_id=(select id from v where k='llm') and video_id='vid00000002'));

-- Delete and undo
select t.login('a@x.test');
insert into v select 'tech', id from topics where name='Tech';
select delete_topic((select id from v where k='tech'));
select t.ok('delete hides the whole branch', (select count(*) = 9 from topics where deleted_at is null));
select restore_topic((select id from v where k='tech'));
select t.ok('undo restores it, but not the merged topic', (select count(*) = 28 from topics where deleted_at is null));

-- Muting and re-seeding
select t.login('b@x.test');
insert into channel_subscriptions (family_id, profile_id, channel_id, tracked) select f.id, b.id, 'UCruPFdKtGG8Oz5dvha6WWgA', false from v f, v b where f.k='fam' and b.k='B';
select t.ok('a member can mute a shared channel', (select count(*) = 0 from feed_page((select id from v where k='B'))));
select t.login('a@x.test');
select t.ok('...without affecting others', (select count(*) = 2 from feed_page((select id from v where k='A'))));
update channel_subscriptions set removed_at = now() where profile_id is null;
reset role;
\i seed.sql
set role authenticated;
select t.ok('re-seeding does not restore a removed channel', (select count(*) = 0 from feed_page((select id from v where k='A'))));
reset role;
set role anon;
select t.refused('signed-out visitors can read nothing', $$select * from public.videos$$);
reset role;

-- Sync helpers
select t.login('a@x.test'); set role authenticated;
select t.refused('people cannot touch the quota counter', $$select take_quota('general', 1, 10)$$);
select t.refused('people cannot claim sync work', $$select * from claim_channels(1)$$);
update channel_subscriptions set removed_at = null where profile_id is null;
select t.ok('admin sees the shared channel', (select count(*) = 1 from my_channels((select id from v where k='A'))));
select t.ok('nobody can list another profile''s channels', (select count(*) = 0 from my_channels((select id from v where k='B'))));
select t.login('b@x.test');
select t.ok('a muted channel is not listed', (select count(*) = 0 from my_channels((select id from v where k='B'))));
reset role;
grant usage on schema t to service_role; grant execute on all functions in schema t to service_role;
set role service_role;
select t.ok('quota is reserved up to the ceiling', take_quota('search', 6, 10) and take_quota('search', 4, 10) and not take_quota('search', 1, 10));
select t.ok('actions are limited per hour', allow_action('k', 2) and allow_action('k', 2) and not allow_action('k', 2) and allow_action('other', 2));
update channels set uploads_playlist_id = 'UUruPFdKtGG8Oz5dvha6WWgA' where id = 'UCruPFdKtGG8Oz5dvha6WWgA';
select t.ok('a due channel is claimed once', (select count(*) = 1 from claim_channels(10)) and (select count(*) = 0 from claim_channels(10)));
select finish_channels('{}', '{"UCruPFdKtGG8Oz5dvha6WWgA":"boom"}');
select t.ok('a failed channel waits before the next try', (select failures = 1 and next_check_at > now() + interval '50 minutes' from private.channel_sync where channel_id = 'UCruPFdKtGG8Oz5dvha6WWgA'));
select finish_channels('{UCruPFdKtGG8Oz5dvha6WWgA}');
select t.ok('a good check clears the failure', (select failures = 0 and last_error is null and last_ok_at is not null from private.channel_sync where channel_id = 'UCruPFdKtGG8Oz5dvha6WWgA'));
reset role;

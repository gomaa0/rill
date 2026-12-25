-- Run after run.sh, on rill_test: 500 tracked channels, 100,000 videos, 20,000 watched.
\set ON_ERROR_STOP on
insert into channels (id) select 'UC' || lpad(g::text, 22, '0') from generate_series(1,500) g;
insert into videos (id, channel_id, title, published_at) select 's' || lpad(g::text, 10, '0'), 'UC' || lpad((g % 500 + 1)::text, 22, '0'), 'Video ' || g, now() - g * interval '9 minutes' from generate_series(1,100000) g;
insert into channel_subscriptions (family_id, channel_id) select f.id, c.id from families f, channels c on conflict do nothing;
insert into topic_items (family_id, topic_id, channel_id) select t.family_id, t.id, c.id from topics t, channels c where t.name='GraphQL' and right(c.id,1)='3' on conflict do nothing;
insert into video_states (profile_id, video_id, watched_at) select p.id, 's' || lpad((g*2)::text, 10, '0'), now() from profiles p, generate_series(1,20000) g where p.role='admin';
analyze;
select id as pid from profiles where role='admin' \gset
select id as tid from topics where name='Tech' \gset
select set_config('request.jwt.claims', json_build_object('sub', user_id)::text, false) from profiles where role='admin';
set role authenticated;
\timing on
select count(*) as first_page from feed_page(:'pid');
select count(*) as first_page_again from feed_page(:'pid');
select count(*) as unwatched from feed_page(:'pid', p_unwatched => true);
select count(*) as topic_with_subtopics from feed_page(:'pid', p_topic => :'tid');
select count(*) as deep_page from feed_page(:'pid', p_before => now() - interval '400 days');

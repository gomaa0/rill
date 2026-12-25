-- Channels every new family starts with. Add ids to the list below before deployment;
-- titles and avatars are fetched on first sync.
-- Safe to run repeatedly, and it never touches families that already exist.
create temporary table wanted (id text primary key);
insert into wanted values
  ('UCruPFdKtGG8Oz5dvha6WWgA'); -- Tristen O'Brien

insert into public.channels (id) select id from wanted on conflict do nothing;
insert into private.seed_channels (channel_id) select id from wanted on conflict do nothing;
insert into private.channel_sync (channel_id) select id from wanted on conflict do nothing;
drop table wanted;

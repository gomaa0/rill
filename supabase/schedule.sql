-- Runs the YouTube sync every 10 minutes. Set this up once per project, after the app is online.

-- Step 1: store the address and the secret. Replace both values; the secret must match CRON_SECRET in Vercel.
-- Run this in the SQL editor and don't save it to a file.
--   select vault.create_secret('https://your-app.vercel.app', 'app_url');
--   select vault.create_secret('your CRON_SECRET', 'cron_secret');

-- Step 2: run everything below. Running it again just replaces the job.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('rill-sync', '*/10 * * * *', $$
  select net.http_get(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'app_url') || '/api/cron/sync',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    timeout_milliseconds := 60000);
$$);

-- To see how recent runs went:   select status_code, content, created from net._http_response order by id desc limit 5;
-- To stop:                       select cron.unschedule('rill-sync');

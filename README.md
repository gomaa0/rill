# Rill

A calm place for the YouTube videos a family chooses: tracked channels, topics and personal libraries, in English and Arabic.

**Status:** early build. Sign-in, family setup, invites, roles, starter topics, both languages and both themes work. Channel import and YouTube sync are built but have only been tested against a stand-in for YouTube, not the real service. The feed, the player and Quick Add come next; see [docs/plan.md](docs/plan.md).

Built with Next.js, TypeScript and Supabase (Postgres and sign-in).

## Run it on your computer

Needs Node 22 or later and Docker.

1. Run `npm install`, then `npm run db:start`.
2. Copy `.env.example` to `.env.local` and paste in the publishable key that the last command printed.
3. Choose who may create the family (see "The owner" below). The local database is at `postgresql://postgres:postgres@127.0.0.1:54322/postgres`.
4. Run `npm run dev` and open http://localhost:3000. Sign-in emails arrive at http://127.0.0.1:54324, not in a real inbox.

## The owner

Until an owner is set, nobody can create a family. In Supabase's SQL editor, run this with the owner's email:

```sql
update private.settings set owner_email = 'you@example.com';
```

Everyone else joins through an invite link from Settings. Each link works once, for one email address, for 7 days. To let anyone create a family later, set `open_signup = true` in the same table.

## Put it online

1. **Supabase:** create a project. Run `npx supabase login`, `npx supabase link`, then `npx supabase db push --include-seed`. Set the owner as above.
2. **Sign-in emails:** under Authentication, set the code length to 6 and put the contents of `supabase/templates/code.html` in both the "Magic link or OTP" and "Confirm sign up" templates. Supabase's built-in email is meant for testing, so connect your own email sender before inviting people.
3. **Vercel:** import this repository and add every variable from `.env.example`. The YouTube key comes from Google Cloud: enable "YouTube Data API v3", create an API key, and restrict it to that API.
4. In Supabase, set the Site URL to the Vercel address.
5. **Scheduled sync:** in Supabase's SQL editor, follow the two steps in `supabase/schedule.sql`. It checks for due channels every 10 minutes.

Never put a Supabase secret key, or any other secret, in a variable that starts with `NEXT_PUBLIC_`: those are sent to the browser.

These steps haven't been run against a hosted project yet; only the local stack has been tested.

## How YouTube is used

Only the server calls YouTube, only through the official Data API, and every call is counted before it is made. Scheduled checks stop at 8,500 units a day and people's additions at 9,800, under the default 10,000. Channels are checked every 2 hours, or every 12 if they've posted nothing for 90 days. Details are refreshed every 25 days, and a video that YouTube no longer returns loses its stored details.

YouTube doesn't say which videos are Shorts, so Rill guesses: anything up to 3 minutes.

## Tests

| Command | Checks | Needs |
|---|---|---|
| `npm run typecheck` | Types | |
| `npm test` | Links, imports, YouTube details, text and topic rules | |
| `npm run test:db` | Who can read and change what | A spare Postgres server, set through `PGHOST`, `PGPORT` and `PGUSER` |
| `npm run test:e2e` | Sign-in, family, invites, channel import, sync, quota, Arabic, layout | `npm run db:start`, `npm run build`, `psql`, and `npx playwright install chromium` |

The end-to-end tests erase the families and accounts in the **local** database.

## Layout

`app/` pages and server actions · `components/` interface · `lib/` shared code and translations · `supabase/` database, access rules, email template · `docs/` plan and design decisions

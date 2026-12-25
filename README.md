# Rill

A calm place for the YouTube videos a family chooses: tracked channels, topics and personal libraries, in English and Arabic.

**Status:** early build. Sign-in, family setup, invites, roles, starter topics, both languages and both themes work. YouTube sync, the feed, the player and Quick Add come next; see [docs/plan.md](docs/plan.md).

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
3. **Vercel:** import this repository and add the two variables from `.env.example`, using the project's URL and publishable key.
4. In Supabase, set the Site URL to the Vercel address.

Never put a Supabase secret key, or any other secret, in a variable that starts with `NEXT_PUBLIC_`: those are sent to the browser.

These steps haven't been run against a hosted project yet; only the local stack has been tested.

## Tests

| Command | Checks | Needs |
|---|---|---|
| `npm run typecheck` | Types | |
| `npm test` | Text, input and topic rules | |
| `npm run test:db` | Who can read and change what | A spare Postgres server, set through `PGHOST`, `PGPORT` and `PGUSER` |
| `npm run test:e2e` | Sign-in, family, invites, roles, Arabic, layout | `npm run db:start`, `npm run build`, `psql`, and `npx playwright install chromium` |

The end-to-end tests erase the families and accounts in the **local** database.

## Layout

`app/` pages and server actions · `components/` interface · `lib/` shared code and translations · `supabase/` database, access rules, email template · `docs/` plan and design decisions

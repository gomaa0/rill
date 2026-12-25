# Rill: plan for Phase 1

"Rill" is a working title. Family first, public later; adults only for now; English and Arabic from day one.

## Architecture
- **App:** one Next.js + TypeScript project on Vercel, installable as a PWA. A versioned `/api/v1` serves the web app now and native apps later.
- **Data and login:** Supabase Postgres. Sign-in is an emailed code. Every table has access rules in the database itself, so a bug in the app can't expose another family's or person's data.
- **YouTube:** only the server talks to it, only through the official Data API v3. The key never reaches the browser.
- **AI (Phase 2):** behind one small interface, starting with Gemini, with a monthly spending cap.

## Data model (`supabase/migrations`, tested)
| Area | Tables | Rule |
|---|---|---|
| Family | families, profiles, family_invites | Invite-only until `open_signup` is turned on |
| YouTube | channels, videos | One row per real channel or video; server writes only |
| Tracking | channel_subscriptions | Shared or personal; your own row overrides the family's, so you can mute a shared channel |
| Topics | topics, topic_items | Unlimited nesting; a branch is wholly family or wholly personal; items can sit in many topics |
| Personal | video_states, watch_events, notes | Private to the profile, including from admins; a note can be shared |
| Collections | collections, collection_items | Custom only; Watch Later, Interested, Watched, Favourites and Dismissed come from video_states |

Deleting a topic hides its whole branch and can be undone. Videos are never deleted with it.
AI summaries, notifications and children's profiles are later migrations; nothing here blocks them.

## YouTube strategy
| Job | Method | Default daily limit |
|---|---|---|
| Resolve links and channels, details in batches of up to 50 | channels.list, videos.list | shares 10,000 units |
| New uploads | playlistItems.list on each channel's uploads list, 1 unit per check | shares 10,000 units |
| Topic search (Phase 2) | search.list, cached | 100 searches |

- 200 channels checked every 2 hours is about 2,400 units a day, plus details for new videos.
- Details are refreshed within 30 days, as YouTube's policy requires.
- YouTube is credited on every screen that shows its content.

## Milestones
1. **Foundation (built Dec 25, 2026; not deployed yet):** project, sign-in, family setup, invites, both languages and themes.
2. **YouTube sync (built Dec 25, 2026; not yet run against the real YouTube):** link detection, channel import, seed channel, scheduled checks, quota guard.
3. **Home and player:** feed by date and channel, filters, both playback options.
4. **Quick Add, topics, library, channels.**
5. **Install and hardening:** PWA, Android sharing, iPhone Shortcut, offline library, end-to-end tests, deployment guide.

Phase 2 adds Discover, recommendations and AI. Phase 3 adds notifications, digests and children's profiles.

## Needed from the owner
- A GitHub repository (now), Supabase and Vercel projects (milestone 1), a YouTube Data API key (milestone 2).

## Still to verify on real devices
iPhone sign-in inside the installed app, the iPhone Shortcut, and the Google Takeout subscriptions file format.

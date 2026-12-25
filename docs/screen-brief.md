# Rill Phase 1: planned screens (input for UX review)

Rill is a private PWA for one family (public later) that tracks chosen YouTube channels and files videos into nested topics. Nothing is built yet.

## Owner's decisions (Dec 25, 2026)
- Family now, public later. Adults only for now; the data model leaves room for children's profiles.
- English AND Arabic interface in Phase 1, with full right-to-left layout. Name stays "Rill" (easy to change).
- Next.js + TypeScript on Vercel, Supabase (Postgres, login, scheduled jobs), Gemini for AI in Phase 2.

## Phase 1 scope
Login and family profiles, channel seeding, Quick Add, nested topics, feed by date and by channel, personal and shared library, channel management, YouTube sync, in-app and external playback, PWA install.
Not in Phase 1: live search, recommendations, summaries, briefing, push notifications, children's profiles.

## Owner's requirements that shape the UI (condensed from the original request)
- Five sections: Home, Discover, Library, Channels, Settings. Bottom navigation on mobile, sidebar on desktop, persistent Quick Add.
- Home by date: Today, Yesterday, Earlier this week, Last week, Earlier this month, Last month, Older. Newest section open, older ones collapsed; total and unwatched counts on each.
- Home by channel: compact expandable rows, 2-3 recent videos each, sideways browsing, View all, searchable channel picker.
- Filters: all, new since last visit, unwatched, watched, saved, favourites, topic, channel, date, duration, type (Shorts, live, regular). Remembered per profile.
- Quick Add: paste or share a link -> choose topics and preferences -> save. Detects videos, Shorts, live, channels, handles, several links at once. No needless confirmation steps. For a video: topics, Watch Later/Interested, watched, favourite, note, track its channel, personal or shared. For a channel: topics, track, notifications, personal or shared.
- Topics: unlimited nesting; an item can be in several; choosing a parent includes everything below it. Tree, breadcrumbs, scrollable tabs, search, multi-select. Create, rename, move, merge, delete.
- Video card: thumbnail, title, channel name and avatar, date, duration, topic tags, new / watched / saved state. Actions: play, save, favourite, watched, dismiss with Undo, edit topics, find similar, AI summary. Optional swipe with button alternatives. Compact and comfortable modes.
- Playback: YouTube embedded player (progress, notes, related) or open in YouTube; preference remembered; feed position kept on return.
- Channels: directory with avatar, topics, latest upload, new/unwatched counts, tracking, notifications; search, sort, filter, bulk edit; detail page.
- Library: Watch Later, Interested, Watched, Favourites, Dismissed, custom and shared collections, notes.
- Fast profile switching; viewing history private by default. Last sync time, sync progress and errors visible.
- "Avoid oversized headers, unnecessary decorations, excessive card padding, and long scrolling." Must stay easy with hundreds of channels and thousands of videos.
- "Exceptionally user-friendly, professional, visually attractive, intuitive, fast." "Distinctive, premium, modern visual identity."

## Planned screens
1. **Home, by date** (phone + desktop). Slim top bar: profile avatar, segmented Date | Channel, filter button, sync age. One row of scrollable topic chips. Collapsible date sections; compact rows on phone.
2. **Home, by channel** (phone). One collapsed line per channel with unwatched count; open ones show a sideways strip of 3 videos + View all.
3. **Quick Add** (phone bottom sheet, desktop dialog). Paste field, instant preview, topic picker with recents, one row of toggles, Save.
4. **Topics / Library** (phone). Collections on top, then the topic tree with counts; breadcrumbs inside a topic.
5. **Channels** (phone + desktop). Dense searchable list, multi-select for bulk topic edits.
6. **Player** (phone). Embedded player, title, actions, note, more from the channel.
7. **Discover in Phase 1**: does it show at all before live search exists?
8. **Arabic Home** (phone): mirrored version of screen 1.
9. **Onboarding**: sign in, name family, first profile, add channels.

## Constraints
- YouTube rules: YouTube must be visibly credited wherever its content shows; its search results can't be mixed with other sources; nothing may cover or alter the embedded player; no offline video; no incentives for watching.
- iPhones cannot share from the YouTube app into a web app (paste or an Apple Shortcut instead); Android can.
- Whether a video is a Short may only be inferable from duration, so that label can be wrong.
- Exact watch progress only exists for in-app playback.

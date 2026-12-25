# Rill Phase 1: UX review

Reviewed from the plan; no screens exist. Sizes assume a 390x844 phone with 47 px top and 34 px bottom safe areas. Items marked † need checking on a real device or against YouTube's current terms.

## Verdict

- **Home by date is the right front door.** Capped sections and folded channel bursts keep it short; without them, 200 channels make "Today" endless.
- **Discover should not appear in Phase 1.** A tab that can't search is a broken promise.
- **Quick Add asks too much.** Eight choices for a video. Preset them from the link, show topics and Save, fold the rest.
- **The topic tree will fail on a phone.** By level four, indentation eats the title. Drill down one level at a time; keep the tree for desktop.
- **Profile switching conflicts with private history.** If one login opens every profile, nothing is private. Settle this before the database is built.

## Information architecture

| Thing | Where it lives |
|---|---|
| Phone nav, Phase 1 | Home · Library · Channels, plus a filled Add button |
| Phone nav, Phase 2 | Discover joins, after Home |
| Desktop sidebar | Same sections, Add at top, topic tree below, Settings at the bottom |
| Settings | Profile sheet, opened from the avatar; too rarely used for a phone tab |
| Topics | Library to browse and edit; chips on Home to filter |
| Search | Icon in every top bar. Searches your videos, channels, topics and notes, labelled "In your library" |
| Sync status | "↻ 4 min" in Home's top bar; tap for last sync, next sync and failed channels |
| Profiles | Avatar → pick a name: two taps. A toast confirms "You're Mona" |

**Profiles:** each adult has their own login. A shared iPad can hold several signed-in people, each with an optional PIN. The switcher lists only people signed in on that device.

**Topic ownership:** a top-level topic is either "Mine" or "Family", and everything under it follows. Mixed branches would blur what's private.

## Changes, by priority

| P | Area | Change | Why |
|---|---|---|---|
| P0 | Sign-in | Emailed 6-digit code, not a magic link | On iPhone a link opens Safari, whose login is separate from the installed app † |
| P0 | Profiles | Separate logins, optional PIN | Makes "private by default" true |
| P0 | Nav | Hide Discover; Settings behind the avatar | No dead tabs |
| P0 | Home | Show 12 rows per section, then "Show 20 more"; fold 3+ uploads from one channel into one row | Compact at hundreds of channels |
| P0 | Counts | Videos published before a channel was added are never "new" or "unwatched" | Importing 200 channels would otherwise show thousands unwatched |
| P0 | Quick Add | Topics optional; no topic means "To sort" | Saving is never blocked |
| P0 | Arabic | Build both directions from the first component | Costly to retrofit |
| P1 | Topics | New videos inherit their channel's topics | Most filing disappears, without AI |
| P1 | Saved states | One Save button = Watch Later; Interested only in the list picker | Four near-identical states confuse |
| P1 | Topics | Drop the seeded "Favourites" topic | Duplicates the collection |
| P1 | Shorts | Filter by "Under 3 min", not "Shorts" | Duration is a fact; the label is a guess |
| P1 | Import | Accept the subscriptions CSV from Google Takeout † | Fastest route to hundreds of channels |
| P2 | Gestures | Swipe to save or dismiss | Clashes with the back gesture and side strips; the menu covers it |

## Screens

Every touch target is at least 44x44 and never overlaps another. Visible icons are 20–24 px; chips look 32 px tall.

### Home, by date

**First view, in order**
1. Top bar, 48 px: avatar (32), Date | Channel switch, sync age, search, filter.
2. Topic chips, 44 px: All, then top-level topics. Active filters appear first, each with ×.
3. "Today 14 · 9 unwatched", 44 px, sticky, with the YouTube credit at the far end.
4. Seven video rows.
5. Bottom nav, 56 px plus safe area.

**Primary action:** tap a row to play. Add is the only filled button.

**Compact row, 80 px**

| Part | Spec |
|---|---|
| Thumbnail | 112x63, radius 8, nothing drawn on it † |
| Title | 2 lines, 13.5/18 semibold; muted once watched |
| Meta | 1 line, 12 px: channel · 2 h · 12:45 |
| State | Rose dot = new; "✓ Watched" and "Saved" as text or labelled icon |
| Menu | ⋯, 44x44 |

The channel avatar and topic tags would cost a title line, so they appear only in comfortable mode (full-width thumbnail, 15.5 title). On desktop that is the default, as a four-column grid.

**Behind ⋯:** Save, Favourite, Mark watched, Edit topics, Add to collection, Open in YouTube, Dismiss (with Undo). The filter sheet holds status, topic, channel, date, duration and type, with a live "Show 23 videos" button.

**Section rules:** hide empty sections; open only the newest; split Older by month. "New since last visit" resets after 30 minutes away, not on every reopen.

### Home, by channel

**First view:** the same top bar and chips, then "Find a channel" (44 px), the first channel open, and about six collapsed channels.

- **Primary action:** open a channel's strip.
- Collapsed row, 56 px: avatar 36, name, "3 new · 2 h ago", chevron.
- Open strip: three 156x88 thumbnails with two-line titles, then a View all tile. The third card peeks in to show it scrolls.
- Channels with new videos come first. The rest fold into one line: "168 channels with nothing new".

### Library

**First view:** top bar; "To sort 3" (only when needed); a 2x2 grid of 56 px tiles (Watch Later, Interested, Favourites, Watched); "All collections" (custom, shared, Dismissed); then top-level topics as 52 px rows with counts.

- Inside a topic: breadcrumb, subtopic chips, then videos, with a Videos | Channels switch. Parent counts include everything below, counted once.
- Rename, move, merge and delete sit in the topic's ⋯. Deleting moves subtopics up a level, never deletes videos, and offers Undo.

**Primary action:** open a collection or topic.

### Channels

**First view:** top bar, search, one row of sort and filter chips, then eight 64 px rows: avatar 40, name, "RAG, Testing · 2 h ago", new count, ⋯.

- "Select" in the top menu swaps the bottom nav for Topics · Pause · Stop tracking.
- Stopping keeps saved videos and notes.
- Channel page: header under 96 px, a "Tracked" button showing the current state, then Recent | Saved | Watched.

**Primary action:** open a channel.

### Player

**First view:** embedded player (390x219) with nothing on top of it; title; channel row; Mark watched, Save, Favourite, Open in YouTube; note field; the first "More from this channel" rows. Bottom nav is hidden.

**Primary action:** Mark watched, filled. It becomes an outlined "Watched ✓" at 90% played.

- Notes save as you type. On desktop they sit beside the player.
- "Always open in YouTube" sits under the player and is remembered.
- On return from YouTube, restore scroll and filters from storage (iPhone may reload the app), then ask once: "Finished it? Mark watched".

### Onboarding

1. On iPhone: add to Home Screen first, then sign in there. Offer "Continue in browser".
2. Language, email, code.
3. Your name. The family name is prefilled.
4. Add channels: paste links or import a file. The seed channel is listed and can be removed. "Skip" is visible.

Home opens once the first channel loads; the rest show "18 of 200 channels".

### States

| State | What people see |
|---|---|
| Loading | Saved rows at once; skeletons only on first run |
| Empty Home | "Add a channel and its latest videos show up here." [Add a channel] |
| No matches | "No videos match these filters." [Clear filters] |
| Offline | "Offline · updated 8:12 AM". Saved lists stay readable; editing and playback say they need a connection |
| Daily YouTube limit | "YouTube's daily limit is reached. Showing videos from 8:12 AM." with the next try time |
| Some channels failed | Amber sync label; the sheet names them, with Retry |
| Video removed | Row stays with your note: "No longer on YouTube" |
| Embedding blocked | "This video only plays on YouTube." [Open in YouTube] |

## Quick Add

One sheet. **Always visible:** preview, suggested topics (the channel's, then recent), Save. **Under "More options":** favourite, watched, note, collection, Only me | Family. The default is Only me.

| Case | Steps | Taps |
|---|---|---|
| Video, iPhone | Add → Paste → allow the iOS paste prompt → Save | 4 |
| Video, Android paste | Add → Paste → Save | 3, plus a one-time permission |
| Video, Android share | Share → Rill → Save | 3 |
| Video, iPhone Shortcut | Share → Save to Rill | 2; lands in To sort |
| Channel or several links | Same as a video | Same |

Each extra topic is one tap. Counts start with the link copied, or at YouTube's Share button.

- **Video defaults:** Watch Later on, "Track this channel" off. The button reads "Save video".
- **Channel defaults:** tracking on. The button reads "Track channel".
- **Several links:** one row each with its status, topics applied to all, button "Save 6". Bad lines stay editable and don't block the rest.
- **iPhone Shortcut:** it should send the link to Rill's server with a revocable personal key. Opening a web link would land in Safari, not the installed app †.
- **Duplicates:** not an error. Show "Already in Tech, Watch Later" with "Update". Mention someone else's copy only if it's shared.
- **Errors:** "That isn't a YouTube link", "This video is private or removed", "Playlists aren't supported yet". Keep the pasted text every time.
- **Offline:** keep the pasted text and say "Connect to save". Offline saving can wait for Phase 3.

## Visual system

**Keep:** plum shell, warm paper, one rose accent, Inter Tight and Inter, the radii, the type sizes.

**Distinctive within it:** a rill is a small stream, so give Rill one signature, **the stream line**. A 2 px line runs down the starting edge of the feed: rose beside videos new since your last visit, neutral after that, meeting at "You were here". It carries information, so it isn't decoration. Reuse it only in the logo and sync animation; thumbnails supply the remaining colour.

**Primary buttons:** the playbook names both plum and rose. Use rose; plum disappears in dark mode.

**Dark mode:** use plum text on light rose (8.6:1; white is only 2.2:1). Shell and background are nearly identical, so separate them with a 1 px border.

**Colour roles:** rose on warm paper is 4.2:1, so keep small rose text on white. Amber is for sync trouble only. Dusk stays reserved for AI.

**Arabic typeface:** Inter has no Arabic. Add IBM Plex Sans Arabic in 400, 500 and 600, self-hosted: a necessary exception to "no new fonts". Set row titles at 15/22, which still fits 80 px. No letter-spacing or italics.

## Arabic and right-to-left

| Mirrors | Stays as is |
|---|---|
| Nav order, sidebar side, thumbnail side | Player and its controls |
| Back arrows, chevrons, breadcrumbs | Play icon, YouTube logo |
| Chip rows and video strips (start at the right) | Progress bars, to match the player |
| Stream line, swipe directions | Durations (12:45), links, handles |

- **Mixed titles:** take text direction from each title, but align to the interface. Otherwise English titles drift away from their thumbnails. Isolate channel names inside sentences.
- **Numerals:** 0–9 in both languages, matching YouTube titles and durations.
- **Dates:** Gregorian, "25 ديسمبر". The week start is a setting, because it changes what "Earlier this week" contains.
- **Plurals:** Arabic needs six forms. Test every count with 0, 1, 2, 3, 11 and 100: فيديو واحد، فيديوهان، 3 فيديوهات، 11 فيديو.
- **Search:** treat أ إ آ ا as equal, likewise ة/ه and ى/ي, and ignore vowel marks.
- **Language:** set per profile. Seeded topics ship in both languages; topics people create stay as typed.

## Pushback and what to defer

- **Five phone tabs from day one:** no. Four at most, once Discover works.
- **Unlimited nesting:** support it, but past four levels suggest adding a second topic instead.
- **Unwatched totals:** per section, never as a nav badge.
- **Defer:** swipe gestures, bulk edit outside Channels, custom date ranges, related channels, JSON import (links and CSV cover it).

## New taste rules

- **No dead controls.** A feature that isn't built has no tab, bell or menu item.
- **Defaults before questions.** Preset what the link already tells us; ask only for what it can't.
- **Backlog isn't news.** Only uploads after you start following count as new.
- **Content sets direction, interface sets alignment.**

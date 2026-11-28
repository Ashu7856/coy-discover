# Coy · Discover tab

A swipe-based **Discover** tab (Tinder/Bumble style) built as a standalone app for the Coy SDE Intern assignment. A tab bar has a blank **Home** tab (standing in for Coy's existing experience) and the new **Discover** tab.

**Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS · Framer Motion · Next.js Route Handlers · JSON-file storage · Vitest

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests for the matching logic
```

No setup or env vars needed. Data is saved to `data/db.json`, which is created on the first swipe. The file is git-ignored. Delete it, or use **Reset demo** on the empty state, to start over.

## Features

- **30 seeded profiles** (`lib/profiles.ts`) with name, age, photo, bio, city, college and interests. 10 of them have already liked the user, so matches happen during a demo.
- **Swipe:** one card at a time. Drag right to like and left to pass on mobile, or use the ✕ / ♥ buttons (and ← / → keys) on desktop. The card tilts as you drag, shows LIKE / NOPE stamps, flies off on release, and a toast confirms each swipe.
- **A swiped profile never appears again.** The server filters it out of `/feed`, and a repeat `POST /swipe` is rejected with `409`.
- **Empty state** when no profiles are left.
- **"It's a match!"** screen appears the moment a like is mutual. A **Matches** view lists all mutual matches.
- Swipes and matches **persist across page reloads and server restarts**.

## API

The routes live in `app/api/*`. They are also served at the exact paths from the brief through rewrites in `next.config.ts`.

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/feed` | – | `{ profiles: PublicProfile[] }` (not yet swiped) |
| POST | `/swipe` | `{ profileId, action: "like" \| "pass" }` | `{ matched: false }` or `{ matched: true, match }` · `400` bad input · `404` unknown profile · `409` already swiped |
| GET | `/matches` | – | `{ matches: { profile, matchedAt }[] }` (mutual only) |
| POST | `/api/reset` | – | demo helper: clears all swipes |

## Privacy: never reveal who liked you

This is Coy's core promise, so it is enforced on the server, not just hidden in the UI:

1. **The secret stays on the server.** `likedYou` exists only in the server-side seed. Every response is built with `toPublicProfile()`, an *allowlist* of public fields, so any secret field added later is private by default. A test checks that feed items contain exactly the public keys.
2. **Matching happens on the server.** The client never learns whether someone liked it. It only learns, *after* it likes someone, whether that like was mutual.
3. **Responses can't be told apart.** A pass and a one-sided like both return exactly `{ matched: false }`.
4. **Feed order doesn't leak.** If people who liked you always came first, the ordering itself would reveal them. The feed uses a stable shuffle keyed on profile id, which has nothing to do with likes (tested).
5. **`/matches` returns mutual matches only.** There is no "liked you" count or list anywhere.

## Code map

```
app/
  layout.tsx              phone-width shell + tab bar
  page.tsx                Home (blank placeholder)
  components/TabBar.tsx   bottom navigation
  components/Photo.tsx    image with initial-letter fallback
  discover/
    page.tsx              Discover route
    DiscoverDeck.tsx      feed loading, optimistic swipes, toasts, empty state
    SwipeCard.tsx         draggable card (Framer Motion)
    MatchModal.tsx        "It's a match!" screen
    matches/page.tsx      Matches view
  api/{feed,swipe,matches,reset}/route.ts
lib/
  matching.ts             pure business logic (feed, swipe, matches)
  matching.test.ts        15 unit tests
  store.ts                JSON persistence: atomic writes + write queue
  profiles.ts             seed data
  types.ts, api.ts
```

## Design decisions

- **Pure logic, thin routes.** All rules live in `lib/matching.ts` as pure functions that take state and return new state. Route handlers only parse input, call them and persist. This keeps the logic easy to unit-test without a server.
- **Safe writes.** `store.ts` writes to a temp file and then renames it, so a crash can't leave half-written JSON. It also serialises read-modify-write through a promise queue, so rapid swipes can't overwrite each other. This was checked by firing 5 concurrent `POST /swipe` requests.
- **Optimistic UI.** The next card shows instantly while the request is in flight. If the request fails, the card is restored and an error toast appears.
- **Storage choice.** A JSON file keeps the demo zero-setup. For production, `store.ts` is the only file that would change, for example to Postgres or Mongo with a unique `(userId, profileId)` index on swipes. Serverless hosts such as Vercel have no persistent disk, so a real database would be needed there.
- Placeholder photos come from randomuser.me. If they can't load, a coloured initial is shown instead.

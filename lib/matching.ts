/**
 * Pure business logic for feed, swipes and matches.
 * No I/O here, so every rule is unit-tested in lib/matching.test.ts.
 */
import type {
  Match,
  PublicProfile,
  SeedProfile,
  SwipeAction,
  UserState,
} from "./types";

export const emptyState = (): UserState => ({ swipes: {}, matches: {} });

/**
 * Allowlist copy of the fields the client may see. Using an allowlist (not
 * `delete profile.likedYou`) means any secret field added later stays
 * private by default.
 */
export function toPublicProfile(p: SeedProfile): PublicProfile {
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    photo: p.photo,
    bio: p.bio,
    city: p.city,
    college: p.college,
    interests: [...p.interests],
  };
}

/** FNV-1a hash, used to give the feed a stable order unrelated to likes. */
function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Profiles the user hasn't swiped on yet.
 *
 * Order is a stable pseudo-random shuffle keyed on the profile id. It must
 * NOT depend on `likedYou`: if people who liked you were always shown first,
 * the order itself would leak who liked you.
 */
export function buildFeed(
  profiles: readonly SeedProfile[],
  state: UserState,
  salt = "coy",
): PublicProfile[] {
  return profiles
    .filter((p) => !(p.id in state.swipes))
    .sort((a, b) => hash(salt + a.id) - hash(salt + b.id))
    .map(toPublicProfile);
}

export type SwipeResult =
  | { ok: true; state: UserState; matched: boolean; match?: Match }
  | { ok: false; status: 400 | 404 | 409; error: string };

export function isSwipeAction(x: unknown): x is SwipeAction {
  return x === "like" || x === "pass";
}

/**
 * Record a like/pass. Returns a new state (input is not mutated).
 *
 * A match happens only when the user likes someone whose `likedYou` is true.
 * Every other outcome (pass, or a one-sided like) returns the exact same
 * `{ matched: false }` shape, so the response never hints at a hidden like.
 */
export function applySwipe(
  state: UserState,
  profilesById: ReadonlyMap<string, SeedProfile>,
  profileId: unknown,
  action: unknown,
  now: Date = new Date(),
): SwipeResult {
  if (typeof profileId !== "string" || !isSwipeAction(action)) {
    return { ok: false, status: 400, error: "Send { profileId: string, action: 'like' | 'pass' }" };
  }
  const profile = profilesById.get(profileId);
  if (!profile) {
    return { ok: false, status: 404, error: "Profile not found" };
  }
  if (profileId in state.swipes) {
    return { ok: false, status: 409, error: "Already swiped on this profile" };
  }

  const at = now.toISOString();
  const next: UserState = {
    swipes: { ...state.swipes, [profileId]: { action, at } },
    matches: { ...state.matches },
  };

  const matched = action === "like" && profile.likedYou;
  if (!matched) return { ok: true, state: next, matched: false };

  next.matches[profileId] = { matchedAt: at };
  return {
    ok: true,
    state: next,
    matched: true,
    match: { profile: toPublicProfile(profile), matchedAt: at },
  };
}

/** Mutual matches only, newest first. */
export function listMatches(
  state: UserState,
  profilesById: ReadonlyMap<string, SeedProfile>,
): Match[] {
  return Object.entries(state.matches)
    .flatMap(([id, m]) => {
      const p = profilesById.get(id);
      return p ? [{ profile: toPublicProfile(p), matchedAt: m.matchedAt }] : [];
    })
    .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));
}

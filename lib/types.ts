export type SwipeAction = "like" | "pass";

/** What the client is allowed to see about another user. */
export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  college: string;
  interests: string[];
}

/**
 * Server-only record. `likedYou` is the secret half of a match and must
 * never leave the server unless the match is mutual.
 */
export interface SeedProfile extends PublicProfile {
  likedYou: boolean;
}

export interface SwipeRecord {
  action: SwipeAction;
  at: string; // ISO timestamp
}

export interface MatchRecord {
  matchedAt: string; // ISO timestamp
}

/** Everything we persist for the single logged-in user. */
export interface UserState {
  swipes: Record<string, SwipeRecord>;
  matches: Record<string, MatchRecord>;
}

export interface Match {
  profile: PublicProfile;
  matchedAt: string;
}

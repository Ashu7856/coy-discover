import { describe, expect, it } from "vitest";
import { applySwipe, buildFeed, emptyState, listMatches } from "./matching";
import { PROFILES, PROFILES_BY_ID } from "./profiles";
import type { UserState } from "./types";

const liker = PROFILES.find((p) => p.likedYou)!;
const nonLiker = PROFILES.find((p) => !p.likedYou)!;

function swipe(state: UserState, id: string, action: "like" | "pass") {
  const r = applySwipe(state, PROFILES_BY_ID, id, action, new Date("2026-01-01T00:00:00Z"));
  if (!r.ok) throw new Error(r.error);
  return r;
}

describe("seed data", () => {
  it("has at least 30 profiles with unique ids", () => {
    expect(PROFILES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(PROFILES.map((p) => p.id)).size).toBe(PROFILES.length);
  });

  it("has some profiles that already liked the user", () => {
    expect(PROFILES.some((p) => p.likedYou)).toBe(true);
  });
});

describe("buildFeed", () => {
  it("returns every profile when nothing has been swiped", () => {
    expect(buildFeed(PROFILES, emptyState())).toHaveLength(PROFILES.length);
  });

  it("never returns a profile that was already swiped (like or pass)", () => {
    let s = emptyState();
    s = swipe(s, liker.id, "like").state;
    s = swipe(s, nonLiker.id, "pass").state;
    const ids = buildFeed(PROFILES, s).map((p) => p.id);
    expect(ids).not.toContain(liker.id);
    expect(ids).not.toContain(nonLiker.id);
    expect(ids).toHaveLength(PROFILES.length - 2);
  });

  it("never exposes likedYou or any non-public field", () => {
    const allowed = ["age", "bio", "city", "college", "id", "interests", "name", "photo"];
    for (const p of buildFeed(PROFILES, emptyState())) {
      expect(Object.keys(p).sort()).toEqual(allowed);
    }
    expect(JSON.stringify(buildFeed(PROFILES, emptyState()))).not.toContain("likedYou");
  });

  it("does not put people who liked you at the top", () => {
    const feed = buildFeed(PROFILES, emptyState());
    const likerCount = PROFILES.filter((p) => p.likedYou).length;
    const topIds = new Set(feed.slice(0, likerCount).map((p) => p.id));
    const likerIds = PROFILES.filter((p) => p.likedYou).map((p) => p.id);
    expect(likerIds.every((id) => topIds.has(id))).toBe(false);
  });

  it("has a stable order across calls", () => {
    expect(buildFeed(PROFILES, emptyState())).toEqual(buildFeed(PROFILES, emptyState()));
  });
});

describe("applySwipe", () => {
  it("matches when the user likes someone who liked them", () => {
    const r = swipe(emptyState(), liker.id, "like");
    expect(r.matched).toBe(true);
    expect(r.match?.profile.id).toBe(liker.id);
    expect(r.state.matches[liker.id]).toBeDefined();
  });

  it("does not match a one-sided like", () => {
    const r = swipe(emptyState(), nonLiker.id, "like");
    expect(r.matched).toBe(false);
    expect(r.state.matches).toEqual({});
  });

  it("does not match when the user passes on someone who liked them", () => {
    const r = swipe(emptyState(), liker.id, "pass");
    expect(r.matched).toBe(false);
    expect(r.match).toBeUndefined();
  });

  it("does not mutate the input state", () => {
    const s = emptyState();
    swipe(s, liker.id, "like");
    expect(s).toEqual(emptyState());
  });

  it("rejects a second swipe on the same profile", () => {
    const s = swipe(emptyState(), nonLiker.id, "pass").state;
    const r = applySwipe(s, PROFILES_BY_ID, nonLiker.id, "like");
    expect(r).toMatchObject({ ok: false, status: 409 });
  });

  it("rejects unknown profiles and bad input", () => {
    expect(applySwipe(emptyState(), PROFILES_BY_ID, "nope", "like")).toMatchObject({ ok: false, status: 404 });
    expect(applySwipe(emptyState(), PROFILES_BY_ID, liker.id, "superlike")).toMatchObject({ ok: false, status: 400 });
    expect(applySwipe(emptyState(), PROFILES_BY_ID, 42, "like")).toMatchObject({ ok: false, status: 400 });
  });
});

describe("listMatches", () => {
  it("lists only mutual matches", () => {
    let s = emptyState();
    for (const p of PROFILES) s = swipe(s, p.id, "like").state;
    const ids = listMatches(s, PROFILES_BY_ID).map((m) => m.profile.id).sort();
    expect(ids).toEqual(PROFILES.filter((p) => p.likedYou).map((p) => p.id).sort());
  });

  it("does not list someone who liked you until you like them back", () => {
    const s = swipe(emptyState(), nonLiker.id, "like").state;
    expect(listMatches(s, PROFILES_BY_ID)).toEqual([]);
  });
});

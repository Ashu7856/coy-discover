// Client-side helpers for the backend APIs.
import type { Match, PublicProfile, SwipeAction } from "./types";

async function json<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? `Request failed (${res.status})`), {
      status: res.status,
    });
  }
  return data as T;
}

export const api = {
  feed: () =>
    fetch("/feed", { cache: "no-store" }).then((r) => json<{ profiles: PublicProfile[] }>(r)),

  swipe: (profileId: string, action: SwipeAction) =>
    fetch("/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, action }),
    }).then((r) => json<{ matched: boolean; match?: Match }>(r)),

  matches: () =>
    fetch("/matches", { cache: "no-store" }).then((r) => json<{ matches: Match[] }>(r)),

  reset: () => fetch("/api/reset", { method: "POST" }).then((r) => json<{ ok: true }>(r)),
};

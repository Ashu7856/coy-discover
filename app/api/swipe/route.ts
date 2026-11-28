import { applySwipe, type SwipeResult } from "@/lib/matching";
import { PROFILES_BY_ID } from "@/lib/profiles";
import { updateState } from "@/lib/store";

// POST /swipe { profileId, action: "like" | "pass" } → { matched, match? }
export async function POST(request: Request) {
  let body: { profileId?: unknown; action?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON" }, { status: 400 });
  }

  const result: SwipeResult = await updateState((state) => {
    const r = applySwipe(state, PROFILES_BY_ID, body.profileId, body.action);
    return { state: r.ok ? r.state : null, result: r };
  });

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json(
    result.matched ? { matched: true, match: result.match } : { matched: false },
  );
}

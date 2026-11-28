import { connection } from "next/server";
import { buildFeed } from "@/lib/matching";
import { PROFILES } from "@/lib/profiles";
import { readState } from "@/lib/store";

// GET /feed — profiles the user has not swiped on yet (public fields only).
export async function GET() {
  await connection(); // always run per request, never prerender
  const state = await readState();
  const profiles = buildFeed(PROFILES, state);
  return Response.json({ profiles }, { headers: { "Cache-Control": "no-store" } });
}

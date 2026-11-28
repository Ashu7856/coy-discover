import { connection } from "next/server";
import { listMatches } from "@/lib/matching";
import { PROFILES_BY_ID } from "@/lib/profiles";
import { readState } from "@/lib/store";

// GET /matches — mutual matches only, newest first.
export async function GET() {
  await connection();
  const state = await readState();
  const matches = listMatches(state, PROFILES_BY_ID);
  return Response.json({ matches }, { headers: { "Cache-Control": "no-store" } });
}

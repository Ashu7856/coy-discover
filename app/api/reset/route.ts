import { resetState } from "@/lib/store";

// POST /reset — demo helper: clears all swipes and matches.
export async function POST() {
  await resetState();
  return Response.json({ ok: true });
}

/**
 * Tiny JSON-file persistence for the single logged-in user.
 * - Writes are atomic (write temp file, then rename) so a crash mid-write
 *   can't corrupt the data.
 * - Writes are serialised through a promise queue so two quick swipes
 *   can't overwrite each other.
 */
import { promises as fs } from "fs";
import path from "path";
import { emptyState } from "./matching";
import type { UserState } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

let queue: Promise<unknown> = Promise.resolve();

export async function readState(): Promise<UserState> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return { swipes: parsed.swipes ?? {}, matches: parsed.matches ?? {} };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return emptyState();
    throw err;
  }
}

async function writeState(state: UserState): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(state, null, 2));
  await fs.rename(tmp, DB_PATH);
}

/**
 * Read-modify-write under the queue. `fn` returns the new state (or null to
 * skip writing) plus whatever result the caller needs.
 */
export function updateState<T>(
  fn: (state: UserState) => { state: UserState | null; result: T },
): Promise<T> {
  const run = queue.then(async () => {
    const { state, result } = fn(await readState());
    if (state) await writeState(state);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function resetState(): Promise<void> {
  return updateState(() => ({ state: emptyState(), result: undefined }));
}

// Server-only access to the game state in Supabase.
// The whole State is one versioned row (`app_state`, id "current"). Every write names the
// version it started from; if someone else saved in between, the write is retried on the
// fresh state, so no change is ever overwritten. Old versions are kept by a DB trigger.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalize } from "../normalize";
import { seedState } from "../seed";
import type { State } from "../types";

// Market times, result days and withdraw windows are all Indian time.
process.env.TZ = process.env.TZ || "Asia/Kolkata";

const ROW_ID = "current";
let client: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || key.length < 40) {
    throw new Error("Server is missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY");
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export interface Snapshot {
  state: State;
  version: number;
}

export async function readState(): Promise<Snapshot> {
  const { data, error } = await db().from("app_state").select("state, version").eq("id", ROW_ID).maybeSingle();
  if (error) throw new Error(`Database read failed: ${error.message}`);
  if (data) return { state: normalize(data.state as State), version: Number(data.version) };

  // First start on an empty database: create the initial state once.
  const fresh = normalize(seedState());
  const { error: insErr } = await db().from("app_state").insert({ id: ROW_ID, state: fresh, version: 1 });
  if (insErr && !/duplicate key/i.test(insErr.message)) throw new Error(`Database init failed: ${insErr.message}`);
  return readState();
}

/** Save `next` only if the stored version is still `baseVersion`. Returns the new version, or null on conflict. */
export async function writeState(next: State, baseVersion: number): Promise<number | null> {
  const { data, error } = await db()
    .from("app_state")
    .update({ state: next, version: baseVersion + 1, updated_at: new Date().toISOString() })
    .eq("id", ROW_ID)
    .eq("version", baseVersion)
    .select("version");
  if (error) throw new Error(`Database write failed: ${error.message}`);
  return data && data.length ? Number(data[0].version) : null;
}

/**
 * Run `fn` on the latest state and save the result atomically.
 * `fn` may throw (e.g. GameError) to abort without saving anything.
 */
export async function mutate<R>(fn: (draft: State) => R): Promise<{ result: R; state: State; version: number }> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const snap = await readState();
    const draft = structuredClone(snap.state);
    const result = fn(draft);
    const version = await writeState(draft, snap.version);
    if (version !== null) return { result, state: draft, version };
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
  }
  throw new Error("Server is busy, please try again");
}

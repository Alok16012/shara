// One-time copy of the saved game state (JSON file) into the new Supabase `app_state` row.
// Usage: node --env-file=.env scripts/migrate-state.mjs path/to/old_state.json
// Refuses to overwrite a row that already exists.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const file = process.argv[2];
if (!file) throw new Error("Pass the state JSON file");
const state = JSON.parse(readFileSync(file, "utf8"));
if (!Array.isArray(state.users) || !Array.isArray(state.games) || !state.settings) throw new Error("Not a game state file");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || key.length < 40) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env");
const db = createClient(url, key, { auth: { persistSession: false } });

const { data: existing, error: readErr } = await db.from("app_state").select("version").eq("id", "current").maybeSingle();
if (readErr) throw new Error(readErr.message);
if (existing) {
  console.log(`app_state already has data (version ${existing.version}); nothing changed.`);
  process.exit(0);
}
const { error } = await db.from("app_state").insert({ id: "current", state, version: 1 });
if (error) throw new Error(error.message);
const count = (k) => (state[k] || []).length;
console.log(`Migrated: users ${count("users")}, bids ${count("bids")}, txns ${count("txns")}, results ${count("results")}, games ${count("games")}, notices ${count("notices")}, admins ${count("admins")}, audit ${count("audit")}`);

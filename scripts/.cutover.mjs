// Copy the live state from the OLD Supabase project into the NEW one (replaces local test data).
// Usage: node scripts/.cutover.mjs [--dry]
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = (f) => Object.fromEntries(readFileSync(f, "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]));
const O = env(".env.backup-old-supabase"), N = env(".env");
if (O.NEXT_PUBLIC_SUPABASE_URL === N.NEXT_PUBLIC_SUPABASE_URL) throw new Error("old and new are the same project");
if (!N.NEXT_PUBLIC_SUPABASE_URL.includes("hjoyyujvkjzjtuzqztoq")) throw new Error("new project is not sara777");
const old = createClient(O.NEXT_PUBLIC_SUPABASE_URL, O.SUPABASE_SERVICE_ROLE_KEY || O.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const neu = createClient(N.NEXT_PUBLIC_SUPABASE_URL, N.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await old.from("wordgame_state").select("state, updated_at").eq("id", "current").maybeSingle();
if (error || !data?.state?.users) throw new Error("could not read old state: " + (error?.message || "empty"));
const s = data.state;
const c = (k) => (s[k] || []).length;
console.log(`old state (updated ${data.updated_at}): users ${c("users")}, bids ${c("bids")}, txns ${c("txns")}, results ${c("results")}, games ${c("games")}, admins ${c("admins")}, seq ${s.seq}`);
if (process.argv.includes("--dry")) process.exit(0);
for (const [t, col] of [["app_state_history", "id"], ["app_state", "id"], ["otp_codes", "mobile"]]) {
  const { error: e } = await neu.from(t).delete().not(col, "is", null);
  if (e) throw new Error(`clear ${t}: ${e.message}`);
}
const { error: insErr } = await neu.from("app_state").insert({ id: "current", state: s, version: 1 });
if (insErr) throw new Error(insErr.message);
console.log("copied into new database (version 1)");

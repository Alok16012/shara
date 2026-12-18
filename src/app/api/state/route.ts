// Read-only public data for the website (markets, results, settings). No player data, no writes.
import { NextResponse } from "next/server";
import { readState } from "../../lib/server/db";
import { publicView } from "../../lib/server/view";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const { state } = await readState();
    return NextResponse.json({ ok: true, state: publicView(state) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message || "Failed to load state" }, { status: 500 });
  }
}

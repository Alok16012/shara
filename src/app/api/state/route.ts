import { NextResponse } from "next/server";
import { getSupabaseAdmin, supabase } from "../../lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const client = getSupabaseAdmin() || supabase;
    const { data, error } = await client
      .from("wordgame_state")
      .select("state")
      .eq("id", "current")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, state: data?.state ?? null });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Failed to load state" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const state = body?.state;
    if (!state || !Array.isArray(state.users)) {
      return NextResponse.json({ ok: false, error: "Invalid state payload" }, { status: 400 });
    }

    const client = getSupabaseAdmin() || supabase;
    const { error } = await client.from("wordgame_state").upsert({
      id: "current",
      state,
      version: state.v ?? 5,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Failed to save state" }, { status: 500 });
  }
}

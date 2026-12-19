// The one API the app and admin panel talk to. Every change runs the same game rules
// (lib/engine.ts) on the server against the latest saved state, then saves atomically.
import { NextResponse } from "next/server";
import {
  autoUpiDeposit,
  GameError,
  loginAdmin,
  loginUser,
  nid,
  placeBids,
  registerUser,
  requestFund,
  requestWithdraw,
  resetUserPassword,
  updateUser,
  type BidInput,
} from "../../lib/engine";
import { hhmm, ymd } from "../../lib/format";
import { normalize } from "../../lib/normalize";
import { mutate, readState, writeState } from "../../lib/server/db";
import { checkOtp, sendOtp } from "../../lib/server/otp";
import { readToken, signToken } from "../../lib/server/session";
import { playerView } from "../../lib/server/view";
import type { PayMethod, State, User } from "../../lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ok = (body: Record<string, unknown>) => NextResponse.json({ ok: true, ...body });
const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

const userToken = (req: Request) => readToken(req.headers.get("x-user-token"), "user");
const adminToken = (req: Request) => readToken(req.headers.get("x-admin-token"), "admin");
const cleanMobile = (m: unknown) => String(m ?? "").replace(/\D/g, "").slice(-10);
const str = (v: unknown) => String(v ?? "");
const num = (v: unknown) => Number(v) || 0;

/** Fields a player may change on their own profile. */
const SELF_FIELDS: (keyof User)[] = ["name", "email", "bank", "paytm", "phonepe", "gpay", "upi"];

function adminCanUse(s: State, adminId: number) {
  const a = s.admins.find((x) => x.id === adminId);
  return Boolean(a && a.active);
}

export async function GET(req: Request) {
  try {
    const { state, version } = await readState();
    const admin = adminToken(req);
    if (admin && adminCanUse(state, admin.id)) return ok({ state, version, role: "admin" });
    const user = userToken(req);
    const uid = user && state.users.some((u) => u.id === user.id) ? user.id : null;
    return ok({ state: playerView(state, uid), version, role: uid ? "user" : "guest", uid });
  } catch (e) {
    return bad((e as Error).message, 500);
  }
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request");
  }
  const action = str(body.action);

  try {
    // ---------- public: OTP, register, login ----------
    if (action === "sendOtp") {
      const mobile = cleanMobile(body.mobile);
      if (!/^[6-9]\d{9}$/.test(mobile)) return bad("Please enter a valid 10-digit mobile number");
      const { state } = await readState();
      const exists = state.users.some((u) => u.mobile === mobile);
      if (body.forgot && !exists) return bad("Mobile number is not registered");
      const otpEnabled = state.settings.otpEnabled !== false;
      if (otpEnabled) await sendOtp(mobile, state.settings);
      return ok({ exists, otpEnabled });
    }

    if (action === "verifyOtp") {
      const mobile = cleanMobile(body.mobile);
      await checkOtp(mobile, str(body.otp).trim());
      return ok({ ticket: signToken("otp", 0, mobile) });
    }

    if (action === "register") {
      // Registration without OTP: name, mobile and password. The same mobile or the same
      // name cannot be registered twice (registerUser checks both).
      const mobile = cleanMobile(body.mobile);
      const name = str(body.name).trim();
      const password = str(body.password);
      if (name.length < 3) return bad("Please enter your full name");
      if (password.length < 4) return bad("Password must be at least 4 characters");
      const out = await mutate((d) => registerUser(d, name, mobile, password));
      return ok({ uid: out.result, isNew: true, token: signToken("user", out.result), state: playerView(out.state, out.result), version: out.version });
    }

    if (action === "setMpin") {
      // Reset the password of an existing number (or register one) after a verified OTP.
      // Always needs the OTP ticket: without it anyone could take over an account.
      const mobile = cleanMobile(body.mobile);
      const mpin = str(body.mpin);
      const t = readToken(str(body.ticket), "otp");
      if (!t || t.m !== mobile) return bad("OTP verification expired. Please verify OTP again.");
      const out = await mutate((d) => {
        const existing = d.users.some((u) => u.mobile === mobile);
        if (!existing) return { id: registerUser(d, `Player ${mobile.slice(-4)}`, mobile, mpin), isNew: true };
        resetUserPassword(d, mobile, mpin);
        return { id: loginUser(d, mobile, mpin), isNew: false };
      });
      return ok({ uid: out.result.id, isNew: out.result.isNew, token: signToken("user", out.result.id), state: playerView(out.state, out.result.id), version: out.version });
    }

    if (action === "login") {
      const mobile = cleanMobile(body.mobile);
      const out = await mutate((d) => loginUser(d, mobile, str(body.mpin)));
      return ok({ uid: out.result, token: signToken("user", out.result), state: playerView(out.state, out.result), version: out.version });
    }

    if (action === "adminLogin") {
      const out = await mutate((d) => loginAdmin(d, str(body.username), str(body.password)));
      const { password: _pw, ...admin } = out.result;
      return ok({ admin, token: signToken("admin", out.result.id), state: out.state, version: out.version });
    }

    // ---------- admin: save the whole state, only on top of the latest version ----------
    if (action === "adminCommit") {
      const t = adminToken(req);
      const snap = await readState();
      if (!t || !adminCanUse(snap.state, t.id)) return bad("Admin login required", 401);
      const next = body.state as State;
      if (!next || !Array.isArray(next.users) || !Array.isArray(next.games) || !next.settings) return bad("Invalid state");
      if (num(body.base) !== snap.version) return NextResponse.json({ ok: false, conflict: true, state: snap.state, version: snap.version }, { status: 409 });
      const version = await writeState(normalize(next), snap.version);
      if (version === null) {
        const fresh = await readState();
        return NextResponse.json({ ok: false, conflict: true, state: fresh.state, version: fresh.version }, { status: 409 });
      }
      return ok({ version });
    }

    // ---------- logged-in player actions ----------
    const t = userToken(req);
    if (!t) return bad("Please login again", 401);
    const uid = t.id;

    const run = async <R,>(fn: (d: State) => R) => {
      const out = await mutate((d) => {
        const u = d.users.find((x) => x.id === uid);
        if (!u) throw new GameError("Session expired. Please login again.");
        return fn(d);
      });
      return ok({ value: out.result ?? null, state: playerView(out.state, uid), version: out.version });
    };

    switch (action) {
      case "logout":
        return await run((d) => {
          const u = d.users.find((x) => x.id === uid);
          if (u) u.loggedIn = false;
        });
      case "placeBids":
        return await run((d) => placeBids(d, uid, num(body.gameId), (body.items as BidInput[]) || []));
      case "autoUpiDeposit":
        return await run((d) => autoUpiDeposit(d, uid, num(body.amount), str(body.app), str(body.txnId)));
      case "requestFund":
        return await run((d) => requestFund(d, uid, num(body.amount), str(body.mode) || "Manual"));
      case "requestWithdraw":
        return await run((d) => requestWithdraw(d, uid, num(body.amount), str(body.method) as PayMethod, str(body.account)));
      case "updateProfile": {
        const patch: Partial<User> = {};
        const src = (body.patch || {}) as Partial<User>;
        for (const k of SELF_FIELDS) if (src[k] !== undefined) (patch as Record<string, unknown>)[k] = src[k];
        return await run((d) => {
          if (typeof patch.name === "string") {
            const key = (n: string) => n.trim().toLowerCase().replace(/\s+/g, " ");
            if (!patch.name.trim()) throw new GameError("Please enter your name");
            if (d.users.some((u) => u.id !== uid && key(u.name || "") === key(patch.name as string))) throw new GameError("This name is already registered. Please use a different name.");
            patch.name = patch.name.trim();
          }
          updateUser(d, uid, patch);
        });
      }
      case "changeMpin":
        return await run((d) => {
          const u = d.users.find((x) => x.id === uid)!;
          if (str(body.old) !== u.password) throw new GameError("Old password is incorrect");
          if (str(body.next).length < 4) throw new GameError("New password must be at least 4 characters");
          updateUser(d, uid, { password: str(body.next) });
        });
      case "submitIdea":
        return await run((d) => {
          const u = d.users.find((x) => x.id === uid)!;
          d.ideas.push({
            id: nid(d),
            userId: u.id,
            userName: u.name || "Student / User",
            userMobile: u.mobile || "",
            note: str(body.note).trim(),
            category: str(body.category),
            date: ymd(),
            time: hhmm(),
          });
        });
      default:
        return bad(`Unknown action: ${action}`);
    }
  } catch (e) {
    if (e instanceof GameError) return bad(e.message);
    console.error(`[api/app] ${action} failed:`, e);
    return bad((e as Error).message || "Something went wrong", 500);
  }
}

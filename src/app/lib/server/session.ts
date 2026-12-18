// Signed login tokens for players and admins (HMAC, no DB lookup needed).
import crypto from "node:crypto";

export type TokenKind = "user" | "admin" | "otp";
export interface TokenData {
  k: TokenKind;
  id: number; // user id / admin id (0 for otp tickets)
  m?: string; // mobile (otp tickets)
  exp: number;
}

const DAY = 24 * 60 * 60 * 1000;
const TTL: Record<TokenKind, number> = { user: 60 * DAY, admin: 7 * DAY, otp: 10 * 60 * 1000 };

function secret() {
  const s = process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s || s.length < 32) throw new Error("Server is missing SESSION_SECRET");
  return s;
}

export function signToken(k: TokenKind, id: number, m?: string) {
  const body = Buffer.from(JSON.stringify({ k, id, m, exp: Date.now() + TTL[k] } satisfies TokenData)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function readToken(token: string | null | undefined, kind: TokenKind): TokenData | null {
  if (!token || typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const d = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as TokenData;
    if (d.k !== kind || typeof d.exp !== "number" || d.exp < Date.now()) return null;
    return d;
  } catch {
    return null;
  }
}

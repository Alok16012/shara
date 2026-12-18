"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GameError } from "./engine";
import { normalize } from "./normalize";
import { seedState, STATE_VERSION } from "./seed";
import type { State } from "./types";

// The server (Supabase behind /api/app) is the only source of truth.
// - Players: every change is a named action the server runs with the game rules and saves.
//   The server only ever sends a player their own records.
// - Admin panel: changes run here for instant feedback, then the whole state is saved on top of
//   the latest version; if someone else saved first, the change is re-applied on the fresh state.
// localStorage only keeps a cache for a fast first paint.

const KEY = "wordgame_state_v1";
export const USER_TOKEN_KEY = "wg_token";
export const ADMIN_TOKEN_KEY = "wg_admin_token";
const POLL_MS = 8000;

export type ActResult<R = unknown> = { ok: true; value: R; [k: string]: unknown } | { ok: false; error: string };

interface Store {
  state: State;
  /** Admin panel only: run a mutation, show it at once and save it to the server. */
  update: <R>(fn: (draft: State) => R) => R;
  /** Admin panel only: like update, but returns { error } for a GameError instead of throwing. */
  attempt: <R>(fn: (draft: State) => R) => { ok: true; value: R } | { ok: false; error: string };
  /** Ask the server to run an action (player app, logins). */
  act: <R = unknown>(action: string, payload?: Record<string, unknown>) => Promise<ActResult<R>>;
  reset: () => void;
  reloadFromCloud: () => Promise<State | null>;
  isCloudSynced: boolean;
  isAdmin: boolean;
  /** Who the server says we are: "admin", "user" or "guest". */
  role: string;
}

const Ctx = createContext<Store | null>(null);

function tokens() {
  try {
    return { user: localStorage.getItem(USER_TOKEN_KEY) || "", admin: localStorage.getItem(ADMIN_TOKEN_KEY) || "" };
  } catch {
    return { user: "", admin: "" };
  }
}

function headers(admin: boolean): HeadersInit {
  const t = tokens();
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (admin && t.admin) h["x-admin-token"] = t.admin;
  if (!admin && t.user) h["x-user-token"] = t.user;
  return h;
}

function loadCache(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s?.v === STATE_VERSION && Array.isArray(s.users)) return normalize(s);
    }
  } catch {}
  return normalize(seedState());
}

function saveCache(s: State, admin: boolean) {
  // The admin panel's full state is never cached on the device.
  if (admin) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

export function StoreProvider({
  children,
  fallback = null,
  admin = false,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  admin?: boolean;
}) {
  const [state, setState] = useState<State | null>(null);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [role, setRole] = useState("guest");
  const ref = useRef<State | null>(null); // what the screen shows
  const server = useRef<{ state: State; version: number } | null>(null); // last confirmed server copy
  const queue = useRef<((d: State) => unknown)[]>([]);
  const flushing = useRef(false);

  const show = useCallback(
    (s: State) => {
      ref.current = s;
      saveCache(s, admin);
      setState(s);
    },
    [admin]
  );

  const accept = useCallback(
    (s: State, version: number) => {
      const n = normalize(s);
      server.current = { state: n, version };
      setIsCloudSynced(true);
      // While admin edits are still being saved, keep showing the optimistic copy.
      if (!queue.current.length) show(clone(n));
    },
    [show]
  );

  const reloadFromCloud = useCallback(async (): Promise<State | null> => {
    try {
      const res = await fetch("/api/app", { cache: "no-store", headers: headers(admin) });
      const json = await res.json();
      if (json?.ok && json.state && Array.isArray(json.state.users)) {
        setRole(String(json.role || "guest"));
        accept(json.state as State, Number(json.version));
        return normalize(json.state as State);
      }
    } catch {}
    return null;
  }, [admin, accept]);

  const flush = useCallback(async () => {
    if (flushing.current) return;
    flushing.current = true;
    try {
      while (queue.current.length) {
        const fn = queue.current[0];
        let saved = false;
        for (let tries = 0; tries < 6 && !saved; tries++) {
          if (!server.current) await reloadFromCloud();
          const base = server.current;
          if (!base) break;
          const draft = clone(base.state);
          try {
            fn(draft);
          } catch (e) {
            // The change is no longer valid on the latest data (e.g. already processed by someone else).
            console.warn("Admin change dropped:", (e as Error).message);
            saved = true;
            break;
          }
          const res = await fetch("/api/app", {
            method: "POST",
            headers: headers(true),
            body: JSON.stringify({ action: "adminCommit", base: base.version, state: draft }),
          }).catch(() => null);
          const json = res ? await res.json().catch(() => null) : null;
          if (json?.ok) {
            server.current = { state: draft, version: Number(json.version) };
            saved = true;
          } else if (json?.conflict && json.state) {
            server.current = { state: normalize(json.state as State), version: Number(json.version) };
          } else {
            if (res?.status === 401) alert("Admin session expired. Please login again.");
            else alert(`Could not save: ${json?.error || "network error"}. Reloading latest data.`);
            queue.current = [];
            await reloadFromCloud();
            return;
          }
        }
        queue.current.shift();
      }
      if (server.current) show(clone(server.current.state));
    } finally {
      flushing.current = false;
    }
  }, [reloadFromCloud, show]);

  useEffect(() => {
    // The app paints from its cache at once; the admin panel waits for the server.
    if (!admin) show(loadCache());
    reloadFromCloud();
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible" && !queue.current.length) reloadFromCloud();
    }, POLL_MS);
    const onFocus = () => !queue.current.length && reloadFromCloud();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("focus", onFocus);
    };
  }, [admin, reloadFromCloud, show]);

  const update = useCallback(
    <R,>(fn: (draft: State) => R): R => {
      if (!admin) throw new Error("update() is only for the admin panel; use act() in the app");
      const draft = clone(ref.current || normalize(seedState()));
      const out = fn(draft); // throws GameError before anything is shown or saved
      show(draft);
      queue.current.push(fn);
      void flush();
      return out;
    },
    [admin, show, flush]
  );

  const attempt = useCallback(
    <R,>(fn: (draft: State) => R) => {
      try {
        return { ok: true as const, value: update(fn) };
      } catch (e) {
        if (e instanceof GameError) return { ok: false as const, error: e.message };
        throw e;
      }
    },
    [update]
  );

  const act = useCallback(
    async <R,>(action: string, payload: Record<string, unknown> = {}): Promise<ActResult<R>> => {
      try {
        const res = await fetch("/api/app", {
          method: "POST",
          headers: headers(admin),
          body: JSON.stringify({ action, ...payload }),
        });
        const json = await res.json();
        if (!json?.ok) return { ok: false, error: json?.error || "Something went wrong" };
        if (json.token) {
          try {
            localStorage.setItem(action === "adminLogin" ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY, json.token);
          } catch {}
        }
        if (action === "adminLogin") setRole("admin");
        if (json.state && Array.isArray(json.state.users)) accept(json.state as State, Number(json.version));
        return { ...json, ok: true, value: json.value as R };
      } catch {
        return { ok: false, error: "Network error. Please check your internet connection." };
      }
    },
    [admin, accept]
  );

  const reset = useCallback(() => {
    update((d) => {
      const fresh = seedState();
      for (const k of Object.keys(d)) delete (d as unknown as Record<string, unknown>)[k];
      Object.assign(d, fresh);
    });
  }, [update]);

  const value = useMemo(
    () => (state ? { state, update, attempt, act, reset, reloadFromCloud, isCloudSynced, isAdmin: admin, role } : null),
    [state, update, attempt, act, reset, reloadFromCloud, isCloudSynced, admin, role]
  );

  if (!value) return <>{fallback}</>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}

/** Re-render every `ms` so market open/close badges follow the clock. */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

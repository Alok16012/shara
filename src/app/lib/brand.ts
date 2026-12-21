import type { State, User } from "./types";

/** Name + logo shown when the app runs in Educational Quiz mode (Play Store safe build). */
export const QUIZ_APP_NAME = "Sayra 567";
export const QUIZ_LOGO = "/sara-icon.jpg";
export const QUIZ_CACHE_KEY = "wg_quiz_mode";

/** Synchronously check whether Quiz mode is active on client, using localStorage cache. */
export function getCachedQuizMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const cached = localStorage.getItem(QUIZ_CACHE_KEY);
    if (cached === "1") return true;
    if (cached === "0") return false;

    // Check saved session + user in cached state
    const uid = Number(localStorage.getItem("wg_session"));
    const raw = localStorage.getItem("wordgame_state_v1");
    if (raw) {
      const s = JSON.parse(raw);
      if (uid && Array.isArray(s?.users)) {
        const u = s.users.find((x: any) => x.id === uid);
        if (u && u.betting !== undefined) return !u.betting;
      }
      if (s?.settings?.bettingDisabled !== undefined) {
        return !!s.settings.bettingDisabled;
      }
    }
  } catch {}
  return false;
}

export function setCachedQuizMode(quiz: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(QUIZ_CACHE_KEY, quiz ? "1" : "0");
  } catch {}
}

/** Quiz mode for a player: global Admin Quiz Mode switch wins first; otherwise per-user flag. */
export function isQuizMode(state?: (Pick<State, "settings"> & { users?: User[] }) | null, user?: Pick<User, "betting"> | null): boolean {
  if (state?.settings?.bettingDisabled) {
    setCachedQuizMode(true);
    return true;
  }

  if (user && user.betting !== undefined) {
    const q = !user.betting;
    setCachedQuizMode(q);
    return q;
  }

  // If user was not explicitly passed, check if a session user is logged in
  if (typeof window !== "undefined" && state && "users" in state && Array.isArray(state.users)) {
    try {
      const uid = Number(localStorage.getItem("wg_session"));
      if (uid) {
        const u = state.users.find((x) => x.id === uid);
        if (u && u.betting !== undefined) {
          const q = !u.betting;
          setCachedQuizMode(q);
          return q;
        }
      }
    } catch {}
  }

  if (state?.settings?.bettingDisabled !== undefined) {
    const q = !!state.settings.bettingDisabled;
    setCachedQuizMode(q);
    return q;
  }

  return getCachedQuizMode();
}

/** App name to show for the current mode. */
export function brandName(state: Pick<State, "settings">, user?: Pick<User, "betting"> | null): string {
  return isQuizMode(state, user) ? state.settings.quizAppName?.trim() || QUIZ_APP_NAME : state.settings.appName;
}

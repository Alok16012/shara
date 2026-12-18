// What each kind of visitor is allowed to see of the full state.
import type { Settings, State } from "../types";

const SECRET_SETTINGS: (keyof Settings)[] = [
  "otpApiKey",
  "smsUsername",
  "smsSenderName",
  "smsPeid",
  "smsTemplateId",
  "smsMessageTemplate",
];

function publicSettings(settings: Settings): Settings {
  const out = { ...settings };
  for (const k of SECRET_SETTINGS) delete out[k];
  return out;
}

/** A player (or a logged-out visitor when uid is null) sees public data plus only their own records. */
export function playerView(s: State, uid: number | null): State {
  const own = <T extends { userId?: number | null }>(list: T[] = []) => (uid ? list.filter((x) => x.userId === uid) : []);
  return {
    ...s,
    users: uid ? s.users.filter((u) => u.id === uid) : [],
    bids: own(s.bids),
    txns: own(s.txns),
    notices: (s.notices || []).filter((n) => !n.userId || n.userId === uid),
    ideas: own(s.ideas),
    pushes: [],
    roles: [],
    admins: [],
    audit: [],
    settings: publicSettings(s.settings),
  };
}

/** The website only needs markets, results and settings. */
export function publicView(s: State): State {
  return playerView(s, null);
}

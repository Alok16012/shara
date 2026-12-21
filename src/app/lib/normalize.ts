import { MODULES, type State } from "./types";

// Brings older saved states up to the current shape. Used by both the server and the browser.
export function normalize(s: State): State {
  if (!s.ideas) s.ideas = [];
  if (!s.admins || !Array.isArray(s.admins) || s.admins.length === 0) {
    s.admins = [
      {
        id: 999,
        name: "Master Admin",
        username: "admin",
        password: "admin@123",
        role: "Super Admin",
        active: true,
      },
    ];
  }
  if (!s.roles || !Array.isArray(s.roles) || s.roles.length === 0) {
    s.roles = [
      { id: 1, name: "Super Admin", perms: [...MODULES] },
      { id: 2, name: "Result Manager", perms: ["Dashboard", "Declare Result", "Prediction", "Games", "Starline", "Galidesawar", "Reports"] },
      { id: 3, name: "Accountant", perms: ["Dashboard", "Wallet", "Withdraw", "Reports"] },
    ];
  }
  if (s.users) {
    for (const u of s.users) {
      if (u.betting === undefined) u.betting = true;
    }
  }
  if (s.settings) {
    if (s.settings.autoUpi === undefined) s.settings.autoUpi = false;
    if (s.settings.bettingDisabled === undefined) s.settings.bettingDisabled = false;
    if (s.settings.quizTitle === undefined || s.settings.quizTitle === "Market Educational Quiz") s.settings.quizTitle = "Daily GK & Brain Quiz";
    if (!s.settings.quizAppName || ["Triviaverse", "Milan 777", "SARA777"].includes(s.settings.quizAppName)) s.settings.quizAppName = "Sayra 567";
    if (!s.settings.appName || ["Shri Kalyan", "Milan 777", "SARA777"].includes(s.settings.appName)) s.settings.appName = "Sayra 567";
    if (!s.settings.marquee || s.settings.marquee.includes("SHRI KALYAN") || s.settings.marquee.includes("MILAN 777") || s.settings.marquee.includes("SARA777")) {
      s.settings.marquee = "WELCOME TO SAYRA 567 • Fast Results • 24x7 Instant Deposit & Withdrawal";
    }
    if (s.settings.quizTimeLimit === undefined) s.settings.quizTimeLimit = 90;
    if (s.settings.otpEnabled === undefined) s.settings.otpEnabled = true;
    if (
      !s.settings.otpApiKey ||
      s.settings.otpApiKey === "a0cb5b35-bdb3-425b-a648-2a0561771322" ||
      s.settings.otpApiKey === "d0bd7a75-2aaa-4722-8cfd-46d6c3f0d856" ||
      s.settings.otpApiKey === "288171aa-5b01-4c7d-9d0a-4ac370a069d5"
    ) s.settings.otpApiKey = "0411d09b-d89e-413b-ac7d-3d78652e1234";
    if (!s.settings.smsUsername || s.settings.smsUsername === "8952074176" || s.settings.smsUsername === "8952074176otp") s.settings.smsUsername = "MohdMustejab";
    if (!s.settings.smsSenderName || s.settings.smsSenderName === "SKLYAN" || s.settings.smsSenderName === "CRTFUL") s.settings.smsSenderName = "YPACSL";
    if (s.settings.smsPeid === "1201159222339095819") s.settings.smsPeid = "";
    if (s.settings.smsTemplateId === "1207168862846693121") s.settings.smsTemplateId = "";
    if (
      !s.settings.smsMessageTemplate ||
      s.settings.smsMessageTemplate === "Your verification OTP is {OTP}. Please do not share it with anyone." ||
      s.settings.smsMessageTemplate === "Your OTP code for verification is : {OTP} for aquasms  CRTFUL"
    ) s.settings.smsMessageTemplate = "{OTP} is the OTP for TatVivah Do not share it with anyone -YENEKALPACS";
    if (s.settings.rates?.gali && !s.settings.rates.gali.single_ank) {
      s.settings.rates.gali = {
        single_ank: { bet: 10, win: 100 },
        single_pana: { bet: 10, win: 1600 },
        double_pana: { bet: 10, win: 3200 },
        triple_pana: { bet: 10, win: 10000 },
      };
    }
  }
  if (s.users && Array.isArray(s.users)) {
    const validUserIds = new Set(s.users.map((u) => u.id));
    if (s.txns && Array.isArray(s.txns)) {
      s.txns = s.txns.filter((x) => validUserIds.has(x.userId));
    }
    if (s.bids && Array.isArray(s.bids)) {
      s.bids = s.bids.filter((b) => validUserIds.has(b.userId));
    }
  }
  if (s.games && Array.isArray(s.games)) {
    const hasLegacyGali = s.games.some((g) => g.cat === "gali" && ["DESAWAR", "FARIDABAD", "GHAZIABAD", "GALI"].includes(g.name));
    if (hasLegacyGali) {
      const nonGali = s.games.filter((g) => g.cat !== "gali");
      const maxId = s.games.reduce((m, g) => Math.max(m, g.id), 1000);
      const JACKPOT_SLOTS: [string, string][] = [
        ["10:30 AM", "10:30"],
        ["12:30 PM", "12:30"],
        ["02:30 PM", "14:30"],
        ["04:30 PM", "16:30"],
        ["06:30 PM", "18:30"],
        ["08:30 PM", "20:30"],
      ];
      s.games = [
        ...nonGali,
        ...JACKPOT_SLOTS.map(([name, close], idx) => ({
          id: maxId + idx + 1,
          cat: "gali" as const,
          name,
          open: close,
          close,
          active: true,
          offDays: [],
        })),
      ];
      if ((s.seq ?? 0) < maxId + JACKPOT_SLOTS.length + 1) s.seq = maxId + JACKPOT_SLOTS.length + 1;
    }
    const posCounters: Record<string, number> = {};
    for (const g of s.games) {
      posCounters[g.cat] = (posCounters[g.cat] ?? 0) + 1;
      if (g.position === undefined || g.position === null) {
        g.position = posCounters[g.cat];
      }
    }
  }
  if (s.notices && Array.isArray(s.notices)) {
    s.notices = s.notices.filter((n) => !(n.title?.endsWith(" result") && n.target === "All Users"));
  }
  return s;
}

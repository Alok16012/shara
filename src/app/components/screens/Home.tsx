"use client";

import { useEffect, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Award, BarChart3, BookOpen, Brain, Clock, Lightbulb, MessageCircle, Phone, Play, Sparkles, Trophy } from "lucide-react";
import { brandName, isQuizMode } from "../../lib/brand";
import { displayResult, findGame, isOffDay, marketState, resultOf, sortGames } from "../../lib/engine";
import { addDays, fmtDate, fmtTime, ymd } from "../../lib/format";
import { resultText, panaDigit } from "../../lib/matka";
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from "../../lib/quizData";
import { useStore } from "../../lib/store";
import type { Cat, Game } from "../../lib/types";
import type { Nav } from "../nav";
import { Header, useSession, whatsappLink } from "../ui";

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

/** Market Card matching the Boss777/Sara777 yellow-cream reference layout. */
export function MarketCard({ g, nav, now }: { g: Game; nav: Nav; now: Date }) {
  const { state } = useStore();
  const { toast, user } = useSession();
  const quizMode = user ? !user.betting : state.settings.bettingDisabled;
  const st = marketState(state, g, now);
  const holiday = isOffDay(g, now);
  const text = resultText(g.cat, displayResult(state, g, now));

  const statusLabel = holiday ? "Holiday" : st.anyOk ? "Running" : "Closed";
  const statusCls = st.anyOk && !holiday
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : "bg-rose-50 text-rose-600 border-rose-200";

  return (
    <div className="bg-white rounded-2xl p-3 shadow-sm border border-[#ece5d3]">
      <div className="flex items-center gap-1.5">
        <div className="flex-1 min-w-0">
          <div className="text-[14.5px] font-black text-[#c88a0a] uppercase tracking-tight whitespace-nowrap truncate">{g.name}</div>
          <div className="flex items-center gap-1.5 mt-1 flex-nowrap">
            <span className="text-[16.5px] font-black text-[#111827] tracking-wide leading-none whitespace-nowrap">{text}</span>
            <button
              type="button"
              onClick={() => nav.push({ name: "chart", gameId: g.id })}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#fdf4d7] border border-[#e5c158] text-[#92400e] text-[10px] font-extrabold shadow-2xs active:scale-95 transition shrink-0 whitespace-nowrap"
              aria-label="Open Chart"
            >
              <BarChart3 size={11} /> Chart
            </button>
          </div>
        </div>

        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 shrink-0 whitespace-nowrap ${statusCls}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.anyOk && !holiday ? "bg-emerald-500" : "bg-rose-500"}`} />
          {statusLabel}
        </span>

        {quizMode ? (
          <button
            onClick={() => nav.push({ name: "quiz", gameId: g.id, title: `${g.name} Quiz` })}
            className="px-2.5 py-1.5 rounded-full bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] text-[11px] font-extrabold shadow-sm active:scale-95 transition flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <Play size={11} fill="currentColor" /> Quiz
          </button>
        ) : (
          <button
            onClick={() => (st.anyOk ? nav.push({ name: "market", gameId: g.id }) : toast(holiday ? `${g.name} is closed today (holiday)` : "Betting is closed for today", "bad"))}
            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 shrink-0 whitespace-nowrap transition active:scale-95 ${
              st.anyOk
                ? "bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] shadow-sm"
                : "bg-[#eceae4] text-[#6b7280]"
            }`}
          >
            <Play size={11} fill="currentColor" /> Play
          </button>
        )}
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#f1ece0] flex items-center justify-between text-[11.5px] font-semibold text-slate-600">
        {g.cat === "main" ? (
          <>
            <span className="flex items-center gap-1"><Clock size={12} className="text-slate-400" /> Open Bids: <strong className="text-[#111827]">{fmtTime(g.open)}</strong></span>
            <span className="flex items-center gap-1"><Clock size={12} className="text-slate-400" /> Close Bids: <strong className="text-[#111827]">{fmtTime(g.close)}</strong></span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1"><Clock size={12} className="text-slate-400" /> Result Time: <strong className="text-[#111827]">{fmtTime(g.close)}</strong></span>
            <span className="text-[#b45309] font-bold">Tap Play →</span>
          </>
        )}
      </div>
    </div>
  );
}

function QuickTile({ icon, label, onClick, href }: { icon: React.ReactNode; label: string; onClick?: () => void; href?: string }) {
  const inner = (
    <div className="flex flex-col items-center gap-1.5">
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#e5a922] to-[#c88a0a] text-[#111827] grid place-items-center shadow-sm">
        {icon}
      </div>
      <span className="text-[12px] font-bold text-[#111827]">{label}</span>
    </div>
  );
  return href ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="py-1 active:scale-95 transition">
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} className="py-1 active:scale-95 transition">
      {inner}
    </button>
  );
}

function QuizHubHome({ nav, openMenu }: { nav: Nav; openMenu: () => void }) {
  const { state } = useStore();
  const { user } = useSession();

  return (
    <>
      <div className="sticky top-0 z-20 bg-[#f7f3e8] shadow-xs">
        <Header
          title={brandName(state, user)}
          onMenu={openMenu}
          onBell={() => nav.push({ name: "notices" })}
          brand
        />

        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#f0ead8] border-b border-[#e5dec9]">
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-white text-[10px] font-extrabold text-[#111827] flex items-center gap-1 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> LIVE QUIZ
          </span>
          <div className="marquee overflow-hidden whitespace-nowrap text-[#111827] font-semibold text-xs flex-1">
            <span>WELCOME TO SAYRA 567 QUIZ HUB • Daily General Knowledge, Science &amp; Brain Challenges!</span>
          </div>
        </div>
      </div>

      <div className="px-3 pt-3 pb-4 space-y-3">
        {/* Hero Daily Challenge Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#d97706] via-[#f59e0b] to-[#fbbf24] text-[#111827] p-4 shadow-md border border-[#f0d990]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 text-[10px] font-extrabold text-[#b45309]">
                <Sparkles size={11} /> DAILY GK CHALLENGE
              </span>
              <h2 className="text-lg font-extrabold mt-1.5 leading-tight">Test Your Knowledge!</h2>
              <p className="text-xs font-medium text-[#111827]/80 mt-0.5">
                {QUIZ_QUESTIONS.length}+ curated GK, Science, History &amp; Logic questions.
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/85 grid place-items-center shrink-0 shadow-sm">
              <Brain size={30} className="text-[#b45309]" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => nav.push({ name: "quiz", title: "Daily Mega GK Quiz", topic: "all", count: 10 })}
            className="mt-3 w-full py-2.5 rounded-xl bg-[#111827] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow active:scale-[0.99] transition"
          >
            <Play size={14} fill="currentColor" /> Start Quick Quiz (10 Questions)
          </button>
        </div>

        {/* Quick Quiz Tools */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => nav.push({ name: "quiz", title: "Speed GK Round", topic: "gk", count: 8 })}
            className="ybox p-2.5 flex flex-col items-center text-center gap-1 active:scale-95 transition"
          >
            <Trophy size={18} className="text-[#b45309]" />
            <span className="text-[11px] font-bold text-slate-800">Daily GK</span>
          </button>
          <button
            type="button"
            onClick={() => nav.push({ name: "quizRules" })}
            className="ybox p-2.5 flex flex-col items-center text-center gap-1 active:scale-95 transition"
          >
            <BookOpen size={18} className="text-[#b45309]" />
            <span className="text-[11px] font-bold text-slate-800">Quiz Rules</span>
          </button>
          <button
            type="button"
            onClick={() => nav.push({ name: "submitIdea" })}
            className="ybox p-2.5 flex flex-col items-center text-center gap-1 active:scale-95 transition"
          >
            <Lightbulb size={18} className="text-[#b45309]" />
            <span className="text-[11px] font-bold text-slate-800">Submit Q&amp;A</span>
          </button>
        </div>

        {/* Quiz Categories */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">Choose a Quiz Category</h3>
            <span className="text-[11px] font-semibold text-[#b45309]">{QUIZ_CATEGORIES.length} Topics</span>
          </div>
          <div className="space-y-2.5">
            {QUIZ_CATEGORIES.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-[#e5dec9] p-3.5 shadow-xs flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-[#b45309]">
                      {c.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">{c.count} Qs</span>
                  </div>
                  <div className="text-[15px] font-extrabold text-slate-900 mt-1 truncate">{c.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{c.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => nav.push({ name: "quiz", title: c.title, topic: c.id, count: c.count })}
                  className="shrink-0 px-3.5 py-2 rounded-full bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] text-xs font-extrabold flex items-center gap-1 shadow-xs active:scale-95 transition"
                >
                  <Play size={12} fill="currentColor" /> Play
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function Home({ nav, openMenu }: { nav: Nav; openMenu: () => void }) {
  const { state } = useStore();
  const { user } = useSession();
  const now = useClock();
  const [cat, setCat] = useState<Cat>("main");
  const s = state.settings;
  const quizMode = isQuizMode(state, user);

  if (quizMode) {
    return <QuizHubHome nav={nav} openMenu={openMenu} />;
  }

  const games = sortGames(state.games.filter((g) => g.cat === cat && g.active));

  return (
    <>
      {/* Fixed Top Section: Header + LIVE Marquee + 4 Quick Actions + Category Tabs */}
      <div className="sticky top-0 z-20 bg-[#f7f3e8] shadow-xs">
        <Header
          title={brandName(state, user)}
          onMenu={openMenu}
          onBell={() => nav.push({ name: "notices" })}
          brand
        />

        {/* Live Marquee */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#f0ead8] border-b border-[#e5dec9]">
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-white text-[10px] font-extrabold text-[#111827] flex items-center gap-1 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> LIVE
          </span>
          <div className="marquee overflow-hidden whitespace-nowrap text-[#111827] font-semibold text-xs flex-1">
            <span>{quizMode ? "WELCOME TO EDUCATIONAL QUIZ HUB • Daily Market Analysis" : s.marquee}</span>
          </div>
        </div>

        <div className="px-3 pt-2.5 pb-2.5 space-y-2.5 border-b border-[#e5dec9]">
          {/* 4 Quick Actions */}
          <div className="rounded-2xl bg-[#fdf4d7] border border-[#f0d990] px-2 py-2 grid grid-cols-4 gap-1 shadow-xs">
            <QuickTile icon={<ArrowDownToLine size={20} />} label="Deposit" onClick={() => nav.push({ name: "deposit" })} />
            <QuickTile icon={<ArrowUpFromLine size={20} />} label="Withdraw" onClick={() => nav.push({ name: "withdraw" })} />
            <QuickTile icon={<MessageCircle size={20} />} label="WhatsApp" href={whatsappLink(s.contact.whatsapp)} />
            <QuickTile icon={<Phone size={20} />} label="Call Us" href={`tel:${s.contact.phone}`} />
          </div>

          {/* 3 Category Pills */}
          <div className="grid grid-cols-3 gap-2">
            {([
              ["main", "Main Markets"],
              ["starline", "Starline"],
              ["gali", "Jackpot"],
            ] as [Cat, string][]).map(([c, label]) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`py-2 px-2 rounded-full text-xs font-extrabold transition shadow-xs ${
                  cat === c
                    ? "bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827]"
                    : "bg-white text-slate-600 border border-[#e5dec9]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable Market Cards */}
      <div className="px-3 pt-2.5 pb-2 space-y-2.5">
        {games.map((g) => (
          <MarketCard key={g.id} g={g} nav={nav} now={now} />
        ))}
      </div>
    </>
  );
}

export function MarketList({ nav, cat }: { nav: Nav; cat: "starline" | "gali" }) {
  const { state } = useStore();
  const { user } = useSession();
  const now = useClock();
  const quizMode = user ? !user.betting : state.settings.bettingDisabled;
  return (
    <>
      <Header title={cat === "starline" ? "Starline" : "Jackpot"} onBack={nav.back} />
      <div className="px-3 pt-3 pb-2 space-y-2.5">
        <div className="rounded-xl px-4 py-3 text-sm text-[#92400e] bg-[#fdf4d7] border border-[#f0d990] font-medium">
          {quizMode ? "Pick any slot to start an analytical quiz." : cat === "starline" ? "Hourly single-ank and pana games. Pick any slot to bid." : "Daily jackpot games: left digit, right digit and jodi."}
        </div>
        {sortGames(state.games.filter((g) => g.cat === cat && g.active)).map((g) => <MarketCard key={g.id} g={g} nav={nav} now={now} />)}
      </div>
    </>
  );
}

/** Weekly Pana / Jodi Chart table matching the website's Matka chart format (unlimited history). */
export function Chart({ nav, gameId }: { nav: Nav; gameId: number }) {
  const { state } = useStore();
  const g = findGame(state, gameId);
  const [mode, setMode] = useState<"panel" | "jodi">("panel");

  if (!g) return null;

  // Group all declared results + recent 90 days into Mon-Sun weeks (newest first) for ALL categories (main, starline, gali)
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dateSet = new Set<string>(Array.from({ length: 90 }, (_, i) => addDays(-i)));
  for (const r of state.results) {
    if (r.gameId === gameId && r.date) dateSet.add(r.date);
  }

  const singleSlot = g.cat === "starline" || g.cat === "gali";
  const weekMap = new Map<string, { weekLabel: string; entries: { open: string; jodi: string; close: string; isRed: boolean }[] }>();
  for (const dateStr of dateSet) {
    const dt = new Date(`${dateStr}T00:00:00`);
    const dow = (dt.getDay() + 6) % 7; // 0=Mon..6=Sun
    const mon = new Date(dt); mon.setDate(dt.getDate() - dow);
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    const key = mon.toISOString().slice(0, 10);
    const fmt = (x: Date) => `${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}/${String(x.getFullYear()).slice(-2)}`;
    if (!weekMap.has(key)) {
      weekMap.set(key, {
        weekLabel: `${fmt(mon)}\nto\n${fmt(sun)}`,
        entries: dayNames.map(() => ({ open: "***", jodi: singleSlot ? "*" : "**", close: "***", isRed: false })),
      });
    }
    const r = resultOf(state, g.id, dateStr);
    if (r && (r.openPana || r.closePana || r.jodi)) {
      if (g.cat === "starline" || g.cat === "gali") {
        const open = r.openPana || "***";
        const ank = r.openPana ? panaDigit(r.openPana) : "*";
        weekMap.get(key)!.entries[dow] = { open, jodi: ank, close: "", isRed: false };
      } else {
        const open = r.openPana || "***";
        const close = r.closePana || "***";
        const jodi = r.openPana ? `${panaDigit(r.openPana)}${r.closePana ? panaDigit(r.closePana) : "*"}` : (r.jodi || "**");
        const isRed = jodi.length === 2 && !jodi.includes("*") && (jodi[0] === jodi[1] || Math.abs(Number(jodi[0]) - Number(jodi[1])) === 5);
        weekMap.get(key)!.entries[dow] = { open, jodi, close, isRed };
      }
    }
  }

  const weeks = Array.from(weekMap.entries()).sort((a, b) => b[0].localeCompare(a[0])).map(([, v]) => v);

  return (
    <>
      <Header title={`${g.name} Chart`} onBack={nav.back} />
      <div className="px-1.5 pt-2 pb-6 space-y-2">
        {g.cat === "main" && (
          <div className="grid grid-cols-2 gap-2 px-1">
            <button
              type="button"
              onClick={() => setMode("panel")}
              className={`py-2 rounded-full text-xs font-extrabold transition ${mode === "panel" ? "bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] shadow-xs" : "bg-white text-slate-600 border border-[#e5dec9]"}`}
            >
              Pana Chart
            </button>
            <button
              type="button"
              onClick={() => setMode("jodi")}
              className={`py-2 rounded-full text-xs font-extrabold transition ${mode === "jodi" ? "bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] shadow-xs" : "bg-white text-slate-600 border border-[#e5dec9]"}`}
            >
              Jodi Chart
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl border border-[#ece5d3] shadow-sm overflow-hidden">
          <table className="w-full table-fixed border-collapse text-center">
            <thead>
              <tr className="bg-[#fdf4d7] text-[#92400e] text-[10px] font-extrabold border-b border-[#ece5d3]">
                <th className="py-2 px-0.5 border-r border-[#ece5d3] w-[56px]">Week</th>
                {dayNames.map((d) => <th key={d} className="py-2 px-0.5 border-r last:border-r-0 border-[#ece5d3]">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {weeks.map((w, idx) => (
                <tr key={idx} className="border-b last:border-b-0 border-[#f1ece0]">
                  <td className="py-1.5 px-0.5 text-[8.5px] font-semibold text-slate-600 whitespace-pre-line border-r border-[#ece5d3] leading-tight bg-[#fffdf8]">
                    {w.weekLabel}
                  </td>
                  {w.entries.map((e, i) => (
                    <td key={i} className={`py-1 px-0.5 border-r last:border-r-0 border-[#f1ece0] ${e.isRed ? "text-[#dc2626]" : "text-[#111827]"}`}>
                      {g.cat === "main" && mode === "jodi" ? (
                        <span className="text-[12px] font-black">{e.jodi}</span>
                      ) : singleSlot ? (
                        <div className="inline-flex items-center justify-center gap-0.5 leading-none">
                          <div className="flex flex-col text-[7.5px] font-semibold opacity-80">
                            {e.open.split("").map((ch, k) => <span key={k}>{ch}</span>)}
                          </div>
                          <span className="text-[11px] font-black">{e.jodi}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-center gap-[1px] leading-none">
                          <div className="flex flex-col text-[7.5px] font-semibold opacity-80">
                            {e.open.split("").map((ch, k) => <span key={k}>{ch}</span>)}
                          </div>
                          <span className="text-[10.5px] font-black px-[1px]">{e.jodi}</span>
                          <div className="flex flex-col text-[7.5px] font-semibold opacity-80">
                            {e.close.split("").map((ch, k) => <span key={k}>{ch}</span>)}
                          </div>
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

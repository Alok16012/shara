"use client";

import { useEffect, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Clock, Info, MessageCircle, Phone, Play } from "lucide-react";
import { brandName } from "../../lib/brand";
import { displayResult, findGame, isOffDay, marketState, resultOf } from "../../lib/engine";
import { addDays, fmtDate, fmtTime, ymd } from "../../lib/format";
import { resultText } from "../../lib/matka";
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
    <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#ece5d3]">
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-[16px] font-black text-[#c88a0a] uppercase tracking-tight leading-tight">{g.name}</span>
            <button
              type="button"
              onClick={() => nav.push({ name: "chart", gameId: g.id })}
              className="text-slate-400 hover:text-[#b45309] shrink-0"
              aria-label="Chart & Info"
            >
              <Info size={16} />
            </button>
          </div>
          <div className="text-[20px] font-black text-[#111827] tracking-wider mt-0.5">{text}</div>
        </div>

        <span className={`px-2 py-1 rounded-full text-[10.5px] font-bold border flex items-center gap-1 shrink-0 ${statusCls}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.anyOk && !holiday ? "bg-emerald-500" : "bg-rose-500"}`} />
          {statusLabel}
        </span>

        {quizMode ? (
          <button
            onClick={() => nav.push({ name: "quiz", gameId: g.id, title: `${g.name} Quiz` })}
            className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] text-xs font-extrabold shadow-sm active:scale-95 transition flex items-center gap-1 shrink-0"
          >
            <Play size={12} fill="currentColor" /> Quiz
          </button>
        ) : (
          <button
            onClick={() => (st.anyOk ? nav.push({ name: "market", gameId: g.id }) : toast(holiday ? `${g.name} is closed today (holiday)` : "Betting is closed for today", "bad"))}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1 shrink-0 transition active:scale-95 ${
              st.anyOk
                ? "bg-gradient-to-r from-[#d4a017] to-[#f3c64f] text-[#111827] shadow-sm"
                : "bg-[#eceae4] text-[#6b7280]"
            }`}
          >
            <Play size={12} fill="currentColor" /> Play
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

export function Home({ nav, openMenu }: { nav: Nav; openMenu: () => void }) {
  const { state } = useStore();
  const { user } = useSession();
  const now = useClock();
  const [cat, setCat] = useState<Cat>("main");
  const s = state.settings;
  const quizMode = user ? !user.betting : s.bettingDisabled;

  const games = state.games.filter((g) => g.cat === cat && g.active);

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
      <div className="px-3 pt-2.5 pb-24 space-y-2.5">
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
      <div className="px-3 pt-3 pb-24 space-y-2.5">
        <div className="rounded-xl px-4 py-3 text-sm text-[#92400e] bg-[#fdf4d7] border border-[#f0d990] font-medium">
          {quizMode ? "Pick any slot to start an analytical quiz." : cat === "starline" ? "Hourly single-ank and pana games. Pick any slot to bid." : "Daily jackpot games: left digit, right digit and jodi."}
        </div>
        {state.games.filter((g) => g.cat === cat && g.active).map((g) => <MarketCard key={g.id} g={g} nav={nav} now={now} />)}
      </div>
    </>
  );
}

/** Full historical chart for one market (all declared results + recent 30 days, newest at top). */
export function Chart({ nav, gameId }: { nav: Nav; gameId: number }) {
  const { state } = useStore();
  const g = findGame(state, gameId);
  const dateSet = new Set<string>(Array.from({ length: 30 }, (_, i) => addDays(-i)));
  for (const r of state.results) {
    if (r.gameId === gameId && r.date) dateSet.add(r.date);
  }
  const days = Array.from(dateSet).sort((a, b) => b.localeCompare(a));
  return (
    <>
      <Header title={`${g?.name ?? "Chart"} Chart`} onBack={nav.back} />
      <div className="px-3 pt-3 pb-10 space-y-2">
        {g && days.map((d) => {
          const r = resultOf(state, g.id, d);
          return (
            <div key={d} className="bg-white rounded-xl border border-[#ece5d3] px-4 py-3 flex items-center justify-between shadow-xs">
              <span className="text-slate-600 text-sm font-medium">{fmtDate(d)}</span>
              <span className="font-extrabold text-[#b45309] tracking-widest">{resultText(g.cat, r)}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

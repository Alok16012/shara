"use client";

import React, { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import { BarChart3, ChevronDown, ChevronUp, FileText, Gamepad2, Home, KeyRound, LogOut, Megaphone, Menu, Settings as SettingsIcon, Smartphone, Star, Target, Users, Wallet, Dices } from "lucide-react";
import { ADMIN_TOKEN_KEY, StoreProvider, useStore } from "../lib/store";
import type { AdminUser, Cat } from "../lib/types";
import { changeAdminPassword } from "../lib/engine";
import { AdminProvider, Btn, Field, Modal, useAdmin } from "./ui";
import { Dashboard } from "./sections/Dashboard";
import { DeclareResult } from "./sections/Declare";
import { Prediction } from "./sections/Prediction";
import { Roles, UserDetail, UsersPage } from "./sections/Users";
import { AutoDeposit, FundManagement, WithdrawManagement } from "./sections/WalletAdmin";
import { BidRevert } from "./sections/Revert";
import { GameNames, GameNumbers, GameRates } from "./sections/Games";
import { BidHistory, CustomerSell } from "./sections/Reports";
import { PushNotification, SendNotice } from "./sections/Notices";
import { ContactSetting, HowToPlaySetting, MainSetting, SliderImages, SubmittedIdeas, WithdrawDays } from "./sections/SettingsAdmin";

// Admin panel modelled on the live Sara777 panel: same menu tree, page names and flows.
// Routes live in the URL hash (#declare/starline, #users/1001) so refresh keeps your place.

type Leaf = { id: string; label: string };
type Item = { id: string; label: string; icon: React.ReactNode } | { group: string; icon: React.ReactNode; items: Leaf[] };

const catItems = (c: Cat): Leaf[] => [
  { id: `games/${c}`, label: "Game Name" },
  { id: `rates/${c}`, label: "Game Rates" },
  ...(c === "main" ? [{ id: "numbers", label: "Game Numbers" }] : [
    { id: `bids/${c}`, label: "Bid History" },
    { id: `declare/${c}`, label: "Declare Result" },
    { id: `revert/${c}`, label: "Bid Revert" },
  ]),
];

const NAV: Item[] = [
  { id: "dashboard", label: "Dashboard", icon: <Home size={18} /> },
  { id: "declare/main", label: "Declare Result", icon: <Target size={18} /> },
  { id: "prediction", label: "Prediction", icon: <BarChart3 size={18} /> },
  { group: "Management", icon: <Users size={18} />, items: [{ id: "roles", label: "Role" }, { id: "users", label: "Users" }] },
  { group: "Wallet Management", icon: <Wallet size={18} />, items: [{ id: "fund", label: "Fund Management" }, { id: "withdraw", label: "Withdraw Management" }, { id: "autodeposit", label: "Auto Deposit History" }, { id: "revert/main", label: "Bid Revert" }] },
  { group: "Setting", icon: <SettingsIcon size={18} />, items: [{ id: "settings", label: "Main Setting" }, { id: "ideas", label: "Submitted Ideas" }, { id: "contact", label: "Contact Setting" }, { id: "howtoplay", label: "How To Play" }, { id: "slider", label: "Slider Image" }, { id: "withdrawdays", label: "Withdraw Day Option" }] },
  { group: "Notice Management", icon: <Megaphone size={18} />, items: [{ id: "notice", label: "Send Notice" }, { id: "push", label: "Push Notification" }] },
  { group: "Report Managment", icon: <FileText size={18} />, items: [{ id: "bids", label: "Bid History Report" }, { id: "sell", label: "Customer Sell Report" }] },
  { group: "Game Managment", icon: <Dices size={18} />, items: catItems("main") },
  { group: "Starline Management", icon: <Star size={18} />, items: catItems("starline") },
  { group: "Jackpot Management", icon: <Gamepad2 size={18} />, items: catItems("gali") },
];

const CRUMB: Record<string, string> = {
  dashboard: "Dashboard", declare: "Result Declared", prediction: "Prediction", roles: "Role", users: "Users", fund: "Fund Management",
  withdraw: "Withdraw Management", autodeposit: "Auto Deposit History", revert: "Bid Revert", settings: "Main Setting", ideas: "Submitted Ideas", contact: "Contact Setting",
  howtoplay: "How To Play", slider: "Slider Image", withdrawdays: "Withdraw Day Option", notice: "Send Notice",
  push: "Push Notification", bids: "Bid History", sell: "Customer Sell Report", games: "Game Name", rates: "Game Rates", numbers: "Game Numbers",
};

function useHashRoute(): [string, (r: string) => void] {
  const [route, setRoute] = useState("dashboard");
  useEffect(() => {
    const read = () => setRoute(window.location.hash.replace(/^#\/?/, "") || "dashboard");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return [route, (r) => { window.location.hash = r; window.scrollTo(0, 0); }];
}

export function Logo({ name }: { name: string }) {
  return (
    <div className="bg-white rounded px-2.5 py-1.5 flex items-center gap-2 select-none shadow-sm">
      <img src="/icon.png" alt="Logo" className="w-7 h-7 rounded-md object-cover" />
      <div className="font-bold text-[#0e1a3a] leading-none text-[15px]" style={{ fontFamily: "var(--font-cinzel)" }}>{name}</div>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class AdminErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Admin Section Error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-white rounded-xl border border-rose-200 shadow-sm text-center my-6 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3 font-bold text-2xl">
            !
          </div>
          <h3 className="text-base font-bold text-slate-800">Something went wrong in this section</h3>
          <p className="text-xs text-slate-500 mt-2">
            {this.state.error?.message || "An unexpected error occurred while loading this page."}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.hash = "dashboard";
              }}
              className="bg-[#0d6efd] hover:bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-4 py-2 rounded-lg"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const isOn = (route: string, id: string) => route === id || route.startsWith(`${id}/`);

function Console({ adminUser, onLogout }: { adminUser: AdminUser; onLogout: () => void }) {
  const { state, reset, update } = useStore();
  const { confirm, toast } = useAdmin();
  const [route, go] = useHashRoute();
  const [drawer, setDrawer] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [open, setOpen] = useState<Set<string>>(new Set(["Management", "Wallet Management"]));
  const [page, arg] = route.split("/") as [string, string | undefined];
  const cat = (["main", "starline", "gali"].includes(arg ?? "") ? arg : "main") as Cat;

  useEffect(() => {
    const g = NAV.find((n) => "group" in n && n.items.some((i) => isOn(route, i.id)));
    if (g && "group" in g) setOpen((o) => (o.has(g.group) ? o : new Set(o).add(g.group)));
  }, [route]);

  const nav = (r: string) => { go(r); setDrawer(false); };

  let body: React.ReactNode;
  switch (page) {
    case "declare": body = <DeclareResult key={cat} cat={cat} />; break;
    case "prediction": body = <Prediction />; break;
    case "roles": body = <Roles />; break;
    case "users": body = arg ? <UserDetail key={arg} id={Number(arg)} go={nav} /> : <UsersPage go={nav} />; break;
    case "fund": body = <FundManagement />; break;
    case "withdraw": body = <WithdrawManagement go={nav} />; break;
    case "autodeposit": body = <AutoDeposit />; break;
    case "revert": body = <BidRevert key={cat} cat={cat} />; break;
    case "settings": body = <MainSetting />; break;
    case "ideas": body = <SubmittedIdeas />; break;
    case "contact": body = <ContactSetting />; break;
    case "howtoplay": body = <HowToPlaySetting />; break;
    case "slider": body = <SliderImages />; break;
    case "withdrawdays": body = <WithdrawDays />; break;
    case "notice": body = <SendNotice />; break;
    case "push": body = <PushNotification />; break;
    case "bids": body = <BidHistory key={arg ?? "all"} cat={arg ? cat : undefined} />; break;
    case "sell": body = <CustomerSell />; break;
    case "games": body = <GameNames key={cat} cat={cat} />; break;
    case "rates": body = <GameRates key={cat} cat={cat} />; break;
    case "numbers": body = <GameNumbers />; break;
    default: body = <Dashboard go={nav} />;
  }

  const crumbs = ["Dashboard", ...(page === "dashboard" || !CRUMB[page] ? [] : [page === "users" && arg ? "User" : CRUMB[page]]), ...(page === "users" && arg ? ["User Profile"] : [])];

  return (
    <div className="min-h-dvh bg-[#f4f6f9] text-slate-800">
      <header className="sticky top-0 z-30 h-[68px] bg-[#0e1a3a] flex items-center gap-3 px-4">
        <button className="text-white/80 p-1.5 lg:hidden" onClick={() => setDrawer(true)} aria-label="Menu"><Menu size={22} /></button>
        <Logo name={state.settings.appName} />
        <button onClick={() => nav("dashboard")} className="hidden sm:inline-flex items-center gap-2 bg-[#f5b301] text-white font-medium px-4 py-2 rounded-md ml-2"><Home size={16} /> View Dashboard</button>
        <div className="flex-1" />
        <button
          onClick={async () => {
            try {
              if (navigator.share) {
                await navigator.share({ title: state.settings.appName, text: `Play on ${state.settings.appName}!`, url: location.origin });
              } else {
                navigator.clipboard.writeText(location.origin);
                alert("App Link copied to clipboard!");
              }
            } catch (e) {}
          }}
          className="hidden md:inline-flex items-center gap-1.5 text-white/80 hover:text-white text-sm cursor-pointer"
        >
          <Smartphone size={16} /> Share Player App
        </button>
        <div className="flex items-center gap-2 pl-2">
          <div className="w-9 h-9 rounded bg-[#28a745] text-white grid place-items-center font-bold text-sm shadow">
            {adminUser.name.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-white/95 text-xs font-semibold leading-tight">{adminUser.name}</span>
            <span className="text-white/60 text-[10px] leading-tight">{adminUser.role}</span>
          </div>
          <button onClick={() => setPwOpen(true)} className="p-1.5 text-white/60 hover:text-white ml-1" title="Change Password"><KeyRound size={16} /></button>
          <button onClick={onLogout} className="p-1.5 text-white/60 hover:text-white" title="Logout"><LogOut size={16} /></button>
        </div>
      </header>
      {pwOpen && <ChangePasswordModal adminUser={adminUser} onClose={() => setPwOpen(false)} />}

      <div className="flex">
        {drawer && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setDrawer(false)} />}
        <aside className={`fixed lg:sticky top-[68px] z-40 h-[calc(100dvh-68px)] w-64 shrink-0 bg-[#0e1a3a] text-[#d6dbef] overflow-y-auto no-scrollbar transition-transform ${drawer ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
          <nav className="pb-10">
            {NAV.map((n) => {
              if (!("group" in n)) {
                const on = isOn(route, n.id) || (n.id === "declare/main" && route === "declare");
                return <button key={n.id} onClick={() => nav(n.id)} className={`w-full flex items-center gap-3 px-5 py-3 text-[15px] ${on ? "bg-[#f5a623] text-white" : "hover:bg-white/5"}`}>{n.icon}{n.label}</button>;
              }
              const isOpen = open.has(n.group);
              return (
                <div key={n.group}>
                  <button onClick={() => setOpen((o) => { const x = new Set(o); if (isOpen) x.delete(n.group); else x.add(n.group); return x; })} className="w-full flex items-center gap-3 px-5 py-3 text-[15px] hover:bg-white/5">
                    {n.icon}<span className="flex-1 text-left">{n.group}</span>{isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {isOpen && n.items.map((it) => (
                    <button key={it.id} onClick={() => nav(it.id)} className={`w-full text-left pl-12 pr-4 py-2.5 text-[14px] ${isOn(route, it.id) ? "bg-white/10 text-white" : "text-[#c3c9e3] hover:text-white"}`}>{it.label}</button>
                  ))}
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 p-4 lg:p-6 pb-16" key={route}>
          {page !== "dashboard" && CRUMB[page] && <div className="text-[11px] tracking-wider uppercase mb-4 flex gap-2 text-slate-400">
            {crumbs.map((c, i) => <span key={i} className="flex gap-2">{i > 0 && <span>/</span>}<span className={i === 0 ? "text-[#0d6efd]" : ""}>{c}</span></span>)}
          </div>}
          <div className="fadein">
            <AdminErrorBoundary key={route}>{body}</AdminErrorBoundary>
          </div>
          <div className="text-center text-xs text-slate-400 mt-10">Copyright 2026 © {state.settings.appName} ONLINE APP</div>
        </main>
      </div>
    </div>
  );
}

function ChangePasswordModal({ adminUser, onClose }: { adminUser: AdminUser; onClose: () => void }) {
  const { attempt } = useStore();
  const { toast } = useAdmin();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });

  const submit = () => {
    if (f.next !== f.confirm) return toast("New password and confirm password do not match", "bad");
    const r = attempt((d) => changeAdminPassword(d, adminUser.id, f.current, f.next));
    if (!r.ok) return toast(r.error, "bad");
    toast("Password changed successfully", "ok");
    onClose();
  };

  return (
    <Modal title="Change My Password" onClose={onClose} footer={<><Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn onClick={submit}>Update Password</Btn></>}>
      <div className="space-y-3">
        <Field label="Current Password"><input type="password" className="admin-input" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} autoFocus /></Field>
        <Field label="New Password"><input type="password" className="admin-input" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} placeholder="Minimum 4 characters" /></Field>
        <Field label="Confirm New Password"><input type="password" className="admin-input" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} onKeyDown={(e) => e.key === "Enter" && submit()} /></Field>
      </div>
    </Modal>
  );
}

function AdminLogin({ onLogin }: { onLogin: (user: AdminUser) => void }) {
  const { state, act } = useStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await act<null>("adminLogin", { username, password });
      setLoading(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onLogin(res.admin as AdminUser);
    } catch (err: any) {
      setLoading(false);
      setError(err?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-dvh grid place-items-center bg-[#f4f6f9] px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg p-7 border border-slate-200">
        <div className="flex justify-center">
          <div className="bg-[#0e1a3a] rounded-lg p-3 shadow-md">
            <Logo name={state.settings.appName || "SARA777"} />
          </div>
        </div>
        <div className="text-xl font-bold mt-6 text-slate-800 text-center">Admin Portal Login</div>
        <div className="text-xs text-slate-500 text-center mt-1">Authorized personnel only</div>

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-medium text-center">
            {error}
          </div>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="admin-input w-full"
              placeholder="Enter admin username"
              autoCapitalize="none"
              autoCorrect="off"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input w-full"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0d6efd] hover:bg-blue-600 active:bg-blue-700 transition text-white font-semibold py-2.5 rounded-md mt-2 shadow"
          >
            {loading ? "Verifying..." : "Sign In to Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

/** The admin is signed out after this long with no clicks, typing, scrolling or touches. */
const ADMIN_IDLE_MS = 60 * 60 * 1000;
const LAST_ACTIVE_KEY = "wg_admin_last_active";

const markActive = () => {
  try {
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  } catch {}
};

/** True when the admin has been idle for an hour (across all open admin tabs). */
function idleTooLong() {
  try {
    const last = Number(localStorage.getItem(LAST_ACTIVE_KEY) || 0);
    return !last || Date.now() - last > ADMIN_IDLE_MS;
  } catch {
    return false;
  }
}

function getStoredAdmin(): AdminUser | null {
  if (typeof window === "undefined") return null;
  try {
    // A saved admin without a server login token (older sessions) must sign in again.
    if (!localStorage.getItem(ADMIN_TOKEN_KEY)) return null;
    if (idleTooLong()) return null;
    const raw = localStorage.getItem("wg_admin_user") || sessionStorage.getItem("wg_admin_user");
    if (raw) {
      const u = JSON.parse(raw);
      if (u && (u.username || u.name)) return u;
    }
  } catch {}
  return null;
}

function AdminContent() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => getStoredAdmin());
  const [mounted, setMounted] = useState(false);
  const [idleNotice, setIdleNotice] = useState(false);

  useEffect(() => {
    setMounted(true);
    const u = getStoredAdmin();
    if (u) {
      setAdminUser(u);
    } else if (localStorage.getItem(ADMIN_TOKEN_KEY) && idleTooLong()) {
      // Came back after more than an hour: clear the old login completely.
      handleLogout();
      setIdleNotice(true);
    }
  }, []);

  const handleLogin = (user: AdminUser) => {
    try {
      const str = JSON.stringify(user);
      localStorage.setItem("wg_admin_user", str);
      localStorage.setItem("wg_admin", "1");
      sessionStorage.setItem("wg_admin_user", str);
      sessionStorage.setItem("wg_admin", "1");
      document.cookie = `wg_admin=1; path=/; max-age=${60 * 60 * 24 * 30}`;
    } catch {}
    markActive();
    setIdleNotice(false);
    setAdminUser(user);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("wg_admin_user");
      localStorage.removeItem("wg_admin");
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      sessionStorage.removeItem("wg_admin_user");
      sessionStorage.removeItem("wg_admin");
      document.cookie = "wg_admin=; path=/; max-age=0";
      localStorage.removeItem(LAST_ACTIVE_KEY);
    } catch {}
    setAdminUser(null);
  };

  // Auto logout after 1 hour without any activity in the admin panel.
  useEffect(() => {
    if (!adminUser) return;
    let lastWrite = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite < 15000) return; // write at most every 15 s
      lastWrite = now;
      markActive();
    };
    const check = () => {
      if (idleTooLong()) {
        handleLogout();
        setIdleNotice(true);
      }
    };
    check();
    const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 30000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminUser]);

  // If the server no longer accepts this admin's login (expired or deactivated), sign out.
  const { role, isCloudSynced } = useStore();
  useEffect(() => {
    if (adminUser && isCloudSynced && role !== "admin") handleLogout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminUser, isCloudSynced, role]);

  if (!mounted) {
    return <div className="min-h-dvh bg-[#f4f6f9]" />;
  }

  return !adminUser ? (
    <>
      {idleNotice && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-amber-100 border border-amber-300 text-amber-900 text-sm font-semibold px-4 py-2 rounded-lg shadow">
          You were logged out after 1 hour of no activity. Please login again.
        </div>
      )}
      <AdminLogin onLogin={handleLogin} />
    </>
  ) : (
    <AdminProvider>
      <Console adminUser={adminUser} onLogout={handleLogout} />
    </AdminProvider>
  );
}

export default function AdminApp() {
  return (
    <StoreProvider admin fallback={<div className="min-h-dvh bg-[#f4f6f9]" />}>
      <AdminContent />
    </StoreProvider>
  );
}

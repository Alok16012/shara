"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lock, Phone, User as UserIcon } from "lucide-react";
import { brandName, isQuizMode } from "../../lib/brand";
import { useStore } from "../../lib/store";
import { Logo, Wordmark } from "../Logo";
import { whatsappLink } from "../ui";

export function Splash({ onDone, quiz }: { onDone: () => void; quiz?: boolean }) {
  const { state, reloadFromCloud } = useStore();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    reloadFromCloud().catch(() => {});
    const t = window.setTimeout(() => {
      onDoneRef.current();
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);

  const activeQuiz = quiz !== undefined ? quiz : isQuizMode(state);

  return (
    <div className="min-h-dvh grid place-items-center page-blue">
      <div className="pop"><Logo size={52} boxed quiz={activeQuiz} /></div>
    </div>
  );
}

type AuthTab = "login" | "register";

const MOBILE_RE = /^[6-9]\d{9}$/;

/** Login and registration with mobile number + password. No OTP. */
export function Auth({ onSignedIn, toast }: { onSignedIn: (uid: number) => void; toast: (m: string, tone?: "ok" | "bad") => void }) {
  const { state, act } = useStore();
  const [tab, setTab] = useState<AuthTab>("login");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const cleanMobile = mobile.replace(/\D/g, "");

  const switchTab = (t: AuthTab) => {
    setTab(t);
    setPassword("");
    setConfirm("");
  };

  const handleLogin = async () => {
    if (!MOBILE_RE.test(cleanMobile)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (!password) return toast("Please enter your password", "bad");
    setBusy(true);
    const r = await act<null>("login", { mobile: cleanMobile, mpin: password });
    setBusy(false);
    if (!r.ok) {
      const msg = r.error === "Mobile number is not registered" ? "Number not registered. Please register first." : r.error === "Password is incorrect" ? "Incorrect password" : r.error;
      return toast(msg, "bad");
    }
    onSignedIn(Number(r.uid));
  };

  const handleRegister = async () => {
    if (name.trim().length < 3) return toast("Please enter your full name", "bad");
    if (!MOBILE_RE.test(cleanMobile)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (password.length < 4) return toast("Password must be at least 4 characters", "bad");
    if (password !== confirm) return toast("Password and Confirm Password do not match", "bad");
    setBusy(true);
    const r = await act<null>("register", { name: name.trim(), mobile: cleanMobile, password });
    setBusy(false);
    if (!r.ok) return toast(r.error, "bad");
    toast(`Welcome to ${brandName(state)}!`, "ok");
    onSignedIn(Number(r.uid));
  };

  const field = "flex items-center bg-white border border-[#cfc8b4] rounded-2xl px-4 py-3.5 shadow-sm focus-within:border-[#d4a017] focus-within:ring-2 focus-within:ring-[#d4a017]/20";
  const input = "flex-1 pl-3 bg-transparent outline-none text-base font-semibold text-[#111827] placeholder:text-slate-400";

  return (
    <div className="min-h-dvh px-5 pb-10 flex flex-col page-blue" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 20px)" }}>
      <div className="flex items-center justify-center">
        <Wordmark name={brandName(state)} size={22} quiz={isQuizMode(state)} />
      </div>

      <div className="h-[1px] bg-gradient-to-r from-transparent via-[#d4a017]/60 to-transparent my-4" />

      <div className="grid grid-cols-2 gap-2 bg-[#e6e1d3] p-1 rounded-2xl">
        {(["login", "register"] as AuthTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchTab(t)}
            className={`py-2.5 rounded-xl text-sm font-bold transition ${tab === t ? "bg-white text-[#111827] shadow" : "text-slate-600"}`}
          >
            {t === "login" ? "Login" : "Register"}
          </button>
        ))}
      </div>

      <h1 className="text-[24px] font-black tracking-tight text-[#111827] leading-tight uppercase mt-6" style={{ fontFamily: "Georgia, serif" }}>
        {tab === "login" ? "LOGIN TO YOUR ACCOUNT" : "CREATE NEW ACCOUNT"}
      </h1>
      <p className="text-sm text-slate-600 mt-1.5">
        {tab === "login" ? "Enter your mobile number and password." : "Enter your name, mobile number and a password."}
      </p>

      <form
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (tab === "login") handleLogin();
          else handleRegister();
        }}
      >
        {tab === "register" && (
          <div className={field}>
            <UserIcon size={18} className="text-slate-500" />
            <input type="text" placeholder="Full Name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" />
          </div>
        )}

        <div className={field}>
          <Phone size={18} className="text-slate-500" />
          <span className="font-bold text-[#111827] pl-2 pr-2 border-r border-slate-300">+91</span>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
            className={input}
            autoComplete="tel-national"
          />
        </div>

        <div className={field}>
          <Lock size={18} className="text-slate-500" />
          <input
            type={show ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
            autoComplete={tab === "login" ? "current-password" : "new-password"}
          />
          <button type="button" onClick={() => setShow((v) => !v)} className="text-slate-500" aria-label="Show password">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {tab === "register" && (
          <div className={field}>
            <Lock size={18} className="text-slate-500" />
            <input
              type={show ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={input}
              autoComplete="new-password"
            />
          </div>
        )}

        <button type="submit" disabled={busy} className="gbtn w-full py-3.5 rounded-xl text-base font-bold disabled:opacity-60">
          {busy ? "Please wait..." : tab === "login" ? "Login" : "Register"}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-slate-600">
        {tab === "login" ? (
          <>
            New user?{" "}
            <button type="button" onClick={() => switchTab("register")} className="font-bold text-[#b45309] underline">
              Register here
            </button>
          </>
        ) : (
          <>
            Already registered?{" "}
            <button type="button" onClick={() => switchTab("login")} className="font-bold text-[#b45309] underline">
              Login here
            </button>
          </>
        )}
      </div>

      <div className="text-center text-xs text-slate-600 mt-4">
        Forgot password?{" "}
        <a href={whatsappLink(state.settings.contact.whatsapp)} target="_blank" rel="noreferrer" className="text-[#b45309] font-bold underline">
          Contact Support on WhatsApp
        </a>
      </div>
    </div>
  );
}

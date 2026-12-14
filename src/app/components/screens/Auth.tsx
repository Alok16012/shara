"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Lock, RotateCcw, ShieldCheck } from "lucide-react";
import { loginUser, registerUser, resetUserPassword } from "../../lib/engine";
import { send4DigitOtp, verify4DigitOtp } from "../../lib/otp";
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

type AuthStep = "phone" | "otp" | "mpin_login" | "mpin_setup";

export function Auth({ onSignedIn, toast }: { onSignedIn: (uid: number) => void; toast: (m: string, tone?: "ok" | "bad") => void }) {
  const { state, attempt, reloadFromCloud } = useStore();
  const [step, setStep] = useState<AuthStep>("phone");
  const [mobile, setMobile] = useState("");
  const [mpin, setMpin] = useState("");
  const [confirmMpin, setConfirmMpin] = useState("");
  const [isExistingUser, setIsExistingUser] = useState(false);

  // 4-Digit OTP state
  const [otpValue, setOtpValue] = useState("");
  const [expectedOtp, setExpectedOtp] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isTestFallback, setIsTestFallback] = useState(false);
  const otpInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step !== "otp" || countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [step, countdown]);

  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => otpInputRef.current?.focus(), 200);
    }
  }, [step]);

  const cleanMobile = mobile.replace(/\D/g, "");

  const handleSendOtp = async (forceForgot = false) => {
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return toast("Please enter a valid 10-digit mobile number", "bad");
    }

    setIsSending(true);
    const fresh = await reloadFromCloud();
    const currentUsers = fresh?.users || state.users;
    const exists = currentUsers.some((u) => u.mobile === cleanMobile);
    setIsExistingUser(exists);

    if (forceForgot && !exists) {
      setIsSending(false);
      return toast("Mobile number is not registered", "bad");
    }

    if (state.settings.otpEnabled === false) {
      setIsSending(false);
      setMpin("");
      setConfirmMpin("");
      setStep(exists && !forceForgot ? "mpin_login" : "mpin_setup");
      return;
    }

    const res = await send4DigitOtp(cleanMobile, {
      apiKey: state.settings.otpApiKey,
      username: state.settings.smsUsername,
      senderName: state.settings.smsSenderName,
      peid: state.settings.smsPeid,
      templateId: state.settings.smsTemplateId,
      messageTemplate: state.settings.smsMessageTemplate,
    });
    setIsSending(false);

    if (!res.ok) {
      return toast(res.message || "Failed to send OTP. Please try again.", "bad");
    }

    setExpectedOtp(res.otp || "");
    setSessionId(res.sessionId || "");
    setIsTestFallback(!!res.isTestFallback);
    setOtpValue("");
    setCountdown(30);
    setStep("otp");

    if (res.isTestFallback) {
      toast(`Test Mode: 4-digit OTP is ${res.otp}`, "ok");
    } else {
      toast(`4-digit OTP sent to +91 ${cleanMobile}`, "ok");
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || isSending) return;
    setIsSending(true);
    const res = await send4DigitOtp(cleanMobile, {
      apiKey: state.settings.otpApiKey,
      username: state.settings.smsUsername,
      senderName: state.settings.smsSenderName,
      peid: state.settings.smsPeid,
      templateId: state.settings.smsTemplateId,
      messageTemplate: state.settings.smsMessageTemplate,
    });
    setIsSending(false);

    if (!res.ok) return toast(res.message || "Failed to resend OTP", "bad");

    setExpectedOtp(res.otp || "");
    setSessionId(res.sessionId || "");
    setIsTestFallback(!!res.isTestFallback);
    setOtpValue("");
    setCountdown(30);
    toast(res.isTestFallback ? `New Test OTP: ${res.otp}` : `New OTP sent to +91 ${cleanMobile}`, "ok");
  };

  const handleVerifyOtp = async () => {
    if (otpValue.length !== 4) return toast("Please enter the 4-digit verification code", "bad");
    setIsVerifying(true);
    const vResult = await verify4DigitOtp(otpValue, expectedOtp, sessionId);
    setIsVerifying(false);

    if (!vResult.ok) return toast(vResult.message || "Invalid OTP! Please try again.", "bad");

    setMpin("");
    setConfirmMpin("");
    setStep("mpin_setup");
    toast("OTP verified! Set your 4-digit mPIN.", "ok");
  };

  const handleMpinSetup = () => {
    if (!/^\d{4}$/.test(mpin)) return toast("Please enter a 4-digit numeric mPIN", "bad");
    if (mpin !== confirmMpin) return toast("mPIN and Re-mPIN do not match", "bad");

    if (!isExistingUser) {
      const autoName = `Player ${cleanMobile.slice(-4)}`;
      const r = attempt((d) => registerUser(d, autoName, cleanMobile, mpin));
      if (!r.ok) return toast(r.error, "bad");
      toast(`Welcome to ${brandName(state)}!`, "ok");
      onSignedIn(r.value);
    } else {
      const r = attempt((d) => resetUserPassword(d, cleanMobile, mpin));
      if (!r.ok) return toast(r.error, "bad");
      const l = attempt((d) => loginUser(d, cleanMobile, mpin));
      if (!l.ok) return toast(l.error, "bad");
      toast("mPIN saved & logged in!", "ok");
      onSignedIn(l.value);
    }
  };

  const handleMpinLogin = async () => {
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (!/^\d{4}$/.test(mpin)) return toast("Please enter your 4-digit mPIN", "bad");

    setIsSending(true);
    try {
      const fresh = await reloadFromCloud();
      const currentUsers = fresh?.users || state.users;
      const u = currentUsers.find((x) => x.mobile === cleanMobile);
      if (!u) {
        setIsSending(false);
        return toast("Number not registered. Use Send OTP to register.", "bad");
      }
      if (u.password !== mpin) {
        setIsSending(false);
        return toast("Incorrect mPIN", "bad");
      }
      if (u.status !== "active") {
        setIsSending(false);
        return toast("Your account is blocked. Contact support.", "bad");
      }
      const r = attempt((d) => loginUser(d, cleanMobile, mpin));
      setIsSending(false);
      if (!r.ok) return toast(r.error, "bad");
      onSignedIn(r.value);
    } catch (e: any) {
      setIsSending(false);
      toast(e?.message || "Login failed. Please check internet connection.", "bad");
    }
  };

  return (
    <div className="min-h-dvh px-5 pb-10 flex flex-col page-blue" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 20px)" }}>
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        {step !== "phone" ? (
          <button
            onClick={() => setStep(step === "mpin_setup" ? "otp" : "phone")}
            className="w-10 h-10 rounded-full bg-[#e6e1d3] grid place-items-center text-[#111827] active:scale-95 transition"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <div className="w-10" />
        )}
        <Wordmark name={brandName(state)} size={22} quiz={isQuizMode(state)} />
        <div className="w-10" />
      </div>

      <div className="h-[1px] bg-gradient-to-r from-transparent via-[#d4a017]/60 to-transparent my-4" />

      {/* STEP 1: MOBILE NUMBER */}
      {step === "phone" && (
        <div className="mt-4">
          <h1 className="text-[26px] font-black tracking-tight text-[#111827] leading-tight uppercase" style={{ fontFamily: "Georgia, serif" }}>
            ENTER YOUR MOBILE NUMBER.
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">We Will Send You Verification Code (OTP).</p>

          <form
            className="mt-6 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendOtp(false);
            }}
          >
            <div className="flex items-center bg-white border border-[#cfc8b4] rounded-2xl px-4 py-3.5 shadow-sm focus-within:border-[#d4a017] focus-within:ring-2 focus-within:ring-[#d4a017]/20">
              <span className="text-lg mr-2">🇮🇳</span>
              <span className="font-bold text-[#111827] pr-3 border-r border-slate-300">+91</span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Enter 10-digit mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="flex-1 pl-3 bg-transparent outline-none text-base font-semibold text-[#111827] placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="gbtn w-full py-3.5 rounded-xl text-base font-bold disabled:opacity-60"
            >
              {isSending ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                if (!/^[6-9]\d{9}$/.test(cleanMobile)) return toast("Enter your 10-digit mobile number first", "bad");
                setMpin("");
                setStep("mpin_login");
              }}
              className="text-sm font-bold text-[#b45309] underline"
            >
              Already have mPIN? Login directly
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: 4-DIGIT OTP VERIFICATION */}
      {step === "otp" && (
        <div className="mt-3">
          <h1 className="text-[24px] font-black tracking-tight text-[#111827] leading-tight uppercase" style={{ fontFamily: "Georgia, serif" }}>
            ENTER YOUR VERIFICATION CODE
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">4-digit code we sent to your number</p>
          <div className="flex items-center gap-2.5 mt-1">
            <span className="text-[#b45309] font-bold text-sm">+91 {cleanMobile}</span>
            <button type="button" onClick={() => setStep("phone")} className="text-xs font-bold text-[#b45309] underline">
              Change
            </button>
          </div>

          <div className="relative flex justify-center gap-3 my-7">
            {[0, 1, 2, 3].map((i) => {
              const digit = otpValue[i] || "";
              const isActive = otpValue.length === i;
              return (
                <div
                  key={i}
                  className={`w-14 h-14 rounded-xl border-2 grid place-items-center text-2xl font-bold font-mono bg-white transition-all ${
                    digit
                      ? "border-[#d4a017] text-[#111827] shadow-sm"
                      : isActive
                      ? "border-[#d4a017] text-slate-400 ring-2 ring-[#d4a017]/25"
                      : "border-[#cfc8b4] text-slate-400"
                  }`}
                >
                  {digit ? "•" : "•"}
                </div>
              );
            })}
            <input
              ref={otpInputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              autoComplete="one-time-code"
            />
          </div>
          {otpValue && (
            <div className="text-center text-xs font-mono tracking-[0.5em] text-slate-500 -mt-4 mb-4">
              {otpValue}
            </div>
          )}

          {isTestFallback && (
            <div className="mb-4 py-2 px-3 bg-[#fdf4d7] border border-[#e5c158] rounded-xl text-center text-xs text-[#92400e]">
              Test OTP: <strong className="text-[#111827] text-sm font-mono tracking-widest">{expectedOtp}</strong>
            </div>
          )}

          <div className="text-center text-sm text-slate-600 mb-6">
            {countdown > 0 ? (
              <span>Resend in <strong>{countdown}s</strong></span>
            ) : (
              <button type="button" onClick={handleResendOtp} disabled={isSending} className="inline-flex items-center gap-1.5 text-[#b45309] font-bold underline">
                <RotateCcw size={14} /> Resend OTP
              </button>
            )}
          </div>

          <button
            onClick={handleVerifyOtp}
            disabled={isVerifying || otpValue.length !== 4}
            className="gbtn w-full py-3.5 rounded-xl text-base font-bold disabled:opacity-50"
          >
            {isVerifying ? "Verifying..." : "Continue"}
          </button>

          <div className="text-center text-xs text-slate-600 mt-5">
            Need any help?{" "}
            <a href={whatsappLink(state.settings.contact.whatsapp)} target="_blank" rel="noreferrer" className="text-[#b45309] font-bold underline">
              Contact Support
            </a>
          </div>
        </div>
      )}

      {/* STEP 3A: CREATE / RESET MPIN + RE-MPIN */}
      {step === "mpin_setup" && (
        <div className="mt-4 bg-white rounded-3xl p-6 border border-[#ece5d3] shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#e5a922] text-white grid place-items-center shadow">
            <Lock size={24} />
          </div>
          <h2 className="text-center text-xl font-black text-[#111827] mt-4 uppercase" style={{ fontFamily: "Georgia, serif" }}>
            SET YOUR 4-DIGIT MPIN
          </h2>
          <p className="text-center text-xs text-slate-500 mt-1">
            Create &amp; confirm your 4-digit mPIN for +91 {cleanMobile}
          </p>

          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleMpinSetup();
            }}
          >
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Enter 4-Digit mPIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={mpin}
                onChange={(e) => setMpin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="w-full text-center tracking-[0.6em] text-xl font-bold border border-[#cfc8b4] rounded-xl py-3 outline-none focus:border-[#d4a017]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Re-enter 4-Digit mPIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={confirmMpin}
                onChange={(e) => setConfirmMpin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="w-full text-center tracking-[0.6em] text-xl font-bold border border-[#cfc8b4] rounded-xl py-3 outline-none focus:border-[#d4a017]"
              />
            </div>

            <button
              type="submit"
              disabled={mpin.length !== 4 || confirmMpin.length !== 4}
              className="gbtn w-full py-3.5 rounded-xl text-base font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck size={18} /> Save mPIN &amp; Continue
            </button>
          </form>
        </div>
      )}

      {/* STEP 3B: MPIN LOGIN */}
      {step === "mpin_login" && (
        <div className="mt-4 bg-white rounded-3xl p-6 border border-[#ece5d3] shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#e5a922] text-white grid place-items-center shadow">
            <Lock size={24} />
          </div>
          <h2 className="text-center text-xl font-black text-[#111827] mt-4 uppercase" style={{ fontFamily: "Georgia, serif" }}>
            MPIN LOGIN
          </h2>
          <p className="text-center text-xs text-slate-500 mt-1">
            Please enter your 4-digit mPIN for +91 {cleanMobile}
          </p>

          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleMpinLogin();
            }}
          >
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={mpin}
              onChange={(e) => setMpin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="w-full text-center tracking-[0.7em] text-2xl font-bold border border-[#cfc8b4] rounded-xl py-3 outline-none focus:border-[#d4a017]"
              autoFocus
            />

            <button
              type="submit"
              disabled={isSending || mpin.length !== 4}
              className="gbtn w-full py-3.5 rounded-xl text-base font-bold disabled:opacity-50"
            >
              {isSending ? "Verifying..." : "Login"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => handleSendOtp(true)}
              className="text-sm font-bold text-[#b45309] hover:underline"
            >
              Forgot MPIN?
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

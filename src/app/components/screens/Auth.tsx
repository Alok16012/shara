"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, KeyRound, Lock, MessageCircle, Pencil, RotateCcw, ShieldCheck, Smartphone } from "lucide-react";
import { loginUser, registerUser, resetUserPassword } from "../../lib/engine";
import { send4DigitOtp, verify4DigitOtp } from "../../lib/otp";
import { brandName, isQuizMode } from "../../lib/brand";
import { useStore } from "../../lib/store";
import { Logo } from "../Logo";
import { IconField, whatsappLink } from "../ui";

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

type AuthStep = "form" | "otp" | "mpin";

export function Auth({ onSignedIn, toast }: { onSignedIn: (uid: number) => void; toast: (m: string, tone?: "ok" | "bad") => void }) {
  const { state, attempt, reloadFromCloud } = useStore();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [step, setStep] = useState<AuthStep>("form");
  const [mobile, setMobile] = useState("");
  const [mpin, setMpin] = useState("");
  const [confirmMpin, setConfirmMpin] = useState("");

  // 4-Digit OTP state
  const [otpMode, setOtpMode] = useState<"register" | "forgot">("register");
  const [otpValue, setOtpValue] = useState("");
  const [expectedOtp, setExpectedOtp] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isTestFallback, setIsTestFallback] = useState(false);
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Timer for 30s resend cooldown
  useEffect(() => {
    if (step !== "otp" || countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [step, countdown]);

  // Focus hidden input when entering OTP step
  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => otpInputRef.current?.focus(), 250);
    }
  }, [step]);

  const cleanMobile = mobile.replace(/\D/g, "");

  const handleSendOtp = async (targetMode: "register" | "forgot") => {
    const clean = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(clean)) {
      return toast("Please enter a valid 10-digit mobile number", "bad");
    }

    setIsSending(true);
    const fresh = await reloadFromCloud();
    const currentUsers = fresh?.users || state.users;

    if (targetMode === "register") {
      if (currentUsers.some((u) => u.mobile === clean)) {
        setIsSending(false);
        return toast("Mobile number already registered. Please login with mPIN.", "bad");
      }
    } else {
      if (!currentUsers.some((u) => u.mobile === clean)) {
        setIsSending(false);
        return toast("Mobile number not registered in system", "bad");
      }
    }

    // If OTP is disabled in admin settings, skip straight to mPIN setup
    if (state.settings.otpEnabled === false) {
      setIsSending(false);
      setOtpMode(targetMode);
      setMpin("");
      setConfirmMpin("");
      setStep("mpin");
      return;
    }

    const res = await send4DigitOtp(clean, {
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

    setOtpMode(targetMode);
    setExpectedOtp(res.otp || "");
    setSessionId(res.sessionId || "");
    setIsTestFallback(!!res.isTestFallback);
    setOtpValue("");
    setCountdown(30);
    setStep("otp");

    if (res.isTestFallback) {
      toast(`Test Mode: 4-digit OTP is ${res.otp}`, "ok");
    } else {
      toast(`4-digit OTP sent to +91 ${clean}`, "ok");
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

    if (!res.ok) {
      return toast(res.message || "Failed to resend OTP", "bad");
    }

    setExpectedOtp(res.otp || "");
    setSessionId(res.sessionId || "");
    setIsTestFallback(!!res.isTestFallback);
    setOtpValue("");
    setCountdown(30);

    if (res.isTestFallback) {
      toast(`New Test OTP: ${res.otp}`, "ok");
    } else {
      toast(`New OTP sent to +91 ${cleanMobile}`, "ok");
    }
  };

  const handleVerifyOtp = async () => {
    if (otpValue.length !== 4) {
      return toast("Please enter the complete 4-digit OTP", "bad");
    }

    setIsVerifying(true);
    const vResult = await verify4DigitOtp(otpValue, expectedOtp, sessionId);
    setIsVerifying(false);

    if (!vResult.ok) {
      return toast(vResult.message || "Invalid OTP! Please try again.", "bad");
    }

    // OTP verified -> move to mPIN + Re-mPIN step
    setMpin("");
    setConfirmMpin("");
    setStep("mpin");
    toast("OTP verified! Set your 4-digit mPIN.", "ok");
  };

  const handleSetMpinSubmit = () => {
    if (!/^\d{4}$/.test(mpin)) {
      return toast("Please enter a 4-digit numeric mPIN", "bad");
    }
    if (mpin !== confirmMpin) {
      return toast("mPIN and Re-mPIN do not match", "bad");
    }

    if (otpMode === "register") {
      const autoName = `Player ${cleanMobile.slice(-4)}`;
      const r = attempt((d) => registerUser(d, autoName, cleanMobile, mpin));
      if (!r.ok) return toast(r.error, "bad");
      toast(`Welcome to ${brandName(state)}!`, "ok");
      onSignedIn(r.value);
    } else {
      const r = attempt((d) => resetUserPassword(d, cleanMobile, mpin));
      if (!r.ok) return toast(r.error, "bad");
      toast("mPIN updated successfully! Please login with your new mPIN.", "ok");
      setStep("form");
      setMode("login");
      setMpin("");
      setConfirmMpin("");
    }
  };

  const handleLoginSubmit = async () => {
    const clean = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(clean)) return toast("Please enter a valid 10-digit mobile number", "bad");
    if (!/^\d{4}$/.test(mpin)) return toast("Please enter your 4-digit mPIN", "bad");

    setIsSending(true);
    try {
      const fresh = await reloadFromCloud();
      const currentUsers = fresh?.users || state.users;
      const u = currentUsers.find((x) => x.mobile === clean);
      if (!u) {
        setIsSending(false);
        return toast("Mobile number is not registered. Tap Register to continue.", "bad");
      }
      if (u.password !== mpin) {
        setIsSending(false);
        return toast("Incorrect mPIN", "bad");
      }
      if (u.status !== "active") {
        setIsSending(false);
        return toast("Your account is blocked. Contact admin.", "bad");
      }

      const r = attempt((d) => loginUser(d, clean, mpin));
      setIsSending(false);
      if (!r.ok) return toast(r.error, "bad");
      onSignedIn(r.value);
    } catch (e: any) {
      setIsSending(false);
      toast(e?.message || "Login failed. Please check internet connection.", "bad");
    }
  };

  return (
    <div className="min-h-dvh px-6 pb-8 flex flex-col page-blue" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 24px)" }}>
      {/* Top Header */}
      <div className="flex items-center justify-between">
        {step !== "form" || mode === "forgot" ? (
          <button
            onClick={() => {
              if (step === "mpin") setStep(state.settings.otpEnabled === false ? "form" : "otp");
              else if (step === "otp") setStep("form");
              else setMode("login");
            }}
            className="w-10 h-10 rounded-full bg-white/15 grid place-items-center text-white hover:bg-white/25 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <div className="w-10" />
        )}
        <Logo size={40} boxed quiz={isQuizMode(state)} />
        <div className="w-10" />
      </div>

      {/* Screen Title */}
      <div className="text-center text-white text-xl font-semibold mt-7">
        {step === "otp"
          ? "Verify 4-Digit OTP"
          : step === "mpin"
          ? otpMode === "register"
            ? "Create 4-Digit mPIN"
            : "Set New 4-Digit mPIN"
          : mode === "login"
          ? "Login With Mobile & mPIN"
          : mode === "register"
          ? "Register With Mobile"
          : "Reset Your mPIN"}
      </div>

      {/* STEP 2: OTP VERIFICATION */}
      {step === "otp" ? (
        <div className="mt-6 flex flex-col flex-1">
          <div className="text-center text-sm text-white/85">
            We sent a 4-digit verification code to
          </div>
          <div className="flex items-center justify-center gap-2 mt-1.5">
            <span className="text-[#fde68a] font-bold text-base tracking-wide">+91 {cleanMobile}</span>
            <button
              onClick={() => setStep("form")}
              className="text-xs bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded text-white flex items-center gap-1"
            >
              <Pencil size={11} /> Edit
            </button>
          </div>

          {/* 4-Box Visual OTP Input */}
          <div className="relative flex justify-center gap-3 my-6">
            {[0, 1, 2, 3].map((i) => {
              const digit = otpValue[i] || "";
              const isActive = otpValue.length === i;
              return (
                <div
                  key={i}
                  className={`w-14 h-16 rounded-xl border-2 grid place-items-center text-2xl font-bold font-mono transition-all ${
                    digit
                      ? "border-[#fde68a] bg-white/20 text-[#fffbeb] shadow-[0_0_12px_rgba(253,230,138,0.35)]"
                      : isActive
                      ? "border-[#fde68a] bg-white/15 text-white ring-2 ring-[#fde68a]/40"
                      : "border-white/25 bg-white/10 text-white/40"
                  }`}
                >
                  {digit}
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
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 4);
                setOtpValue(val);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer text-transparent w-full h-full"
              autoComplete="one-time-code"
            />
          </div>

          {isTestFallback && (
            <div className="mb-4 py-2 px-3 bg-amber-950/40 border border-amber-300/40 rounded-xl text-center text-xs text-amber-100">
              Gateway Test Mode • OTP: <strong className="text-white text-sm font-mono tracking-widest">{expectedOtp}</strong>
            </div>
          )}

          {/* Resend Cooldown */}
          <div className="text-center text-sm text-white/85 mb-5">
            {countdown > 0 ? (
              <span>Resend OTP in <strong className="text-[#fde68a]">{countdown}s</strong></span>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isSending}
                className="inline-flex items-center gap-1.5 text-[#fde68a] font-semibold hover:underline"
              >
                <RotateCcw size={14} /> Resend 4-Digit OTP
              </button>
            )}
          </div>

          <button
            onClick={handleVerifyOtp}
            disabled={isVerifying || otpValue.length !== 4}
            className="gbtn w-full py-3.5 rounded-xl text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ShieldCheck size={20} />
            {isVerifying ? "VERIFYING..." : "VERIFY OTP"}
          </button>
        </div>
      ) : step === "mpin" ? (
        /* STEP 3: SET mPIN + RE-mPIN */
        <form
          className="space-y-4 mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            handleSetMpinSubmit();
          }}
        >
          <div className="text-center text-sm text-white/85 mb-2">
            Set a 4-digit mPIN for <strong className="text-[#fde68a]">+91 {cleanMobile}</strong>
          </div>

          <IconField
            icon={<Lock size={18} />}
            placeholder="Enter 4-Digit mPIN"
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={mpin}
            onChange={(e) => setMpin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          />

          <IconField
            icon={<Lock size={18} />}
            placeholder="Re-enter 4-Digit mPIN"
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={confirmMpin}
            onChange={(e) => setConfirmMpin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          />

          <button
            type="submit"
            disabled={mpin.length !== 4 || confirmMpin.length !== 4}
            className="gbtn w-full py-3.5 rounded-xl text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ShieldCheck size={20} />
            {otpMode === "register" ? "SET mPIN & REGISTER" : "UPDATE mPIN"}
          </button>
        </form>
      ) : (
        /* STEP 1: MOBILE NUMBER (+ mPIN FOR LOGIN) */
        <form
          className="space-y-4 mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (mode === "login") handleLoginSubmit();
            else if (mode === "register") handleSendOtp("register");
            else handleSendOtp("forgot");
          }}
        >
          <IconField
            icon={<Smartphone size={18} />}
            placeholder="Enter 10-Digit Mobile Number"
            inputMode="numeric"
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
          />

          {mode === "login" && (
            <IconField
              icon={<Lock size={18} />}
              placeholder="Enter 4-Digit mPIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={mpin}
              onChange={(e) => setMpin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          )}

          {mode === "login" && (
            <div className="flex justify-end pr-1">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setMpin("");
                }}
                className="text-xs text-[#fde68a] font-semibold hover:underline"
              >
                Forgot mPIN?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isSending}
            className="gbtn w-full py-3.5 rounded-xl text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSending ? (
              "SENDING 4-DIGIT OTP..."
            ) : mode === "login" ? (
              "LOGIN"
            ) : (
              <>
                <KeyRound size={18} /> SEND 4-DIGIT OTP
              </>
            )}
          </button>
        </form>
      )}

      {/* Footer Switching Links */}
      {step === "form" && (
        <div className="text-center text-white/90 mt-5 text-sm">
          {mode === "login" ? (
            <>
              New user?{" "}
              <button
                type="button"
                className="text-[#fde68a] font-bold hover:underline"
                onClick={() => {
                  setMode("register");
                  setMpin("");
                }}
              >
                Register with OTP
              </button>
            </>
          ) : mode === "register" ? (
            <>
              Already registered?{" "}
              <button
                type="button"
                className="text-[#fde68a] font-bold hover:underline"
                onClick={() => {
                  setMode("login");
                  setMpin("");
                }}
              >
                Login with mPIN
              </button>
            </>
          ) : (
            <button
              type="button"
              className="text-[#fde68a] font-bold hover:underline"
              onClick={() => setMode("login")}
            >
              Back to Login
            </button>
          )}
        </div>
      )}

      {/* Admin WhatsApp Button */}
      {!state.settings.bettingDisabled && (
        <a
          href={whatsappLink(state.settings.contact.whatsapp)}
          target="_blank"
          rel="noreferrer"
          className="mx-auto mt-7 flex items-center gap-2 bg-white rounded-full px-7 py-3 shadow-md font-bold text-[#b45309] hover:bg-slate-50 transition-colors"
        >
          <MessageCircle size={20} className="text-emerald-500" /> CONTACT ADMIN
        </a>
      )}

      {/* Legal & Admin Portal Direct Link */}
      <div className="mt-6 flex justify-center gap-5 text-xs text-white/80">
        <a href="/privacy-policy" className="underline">Privacy Policy</a>
        <a href="/delete-account" className="underline">Delete Account</a>
      </div>
      <div className="text-center mt-6">
        <a
          href="/admin"
          className="text-xs text-white/60 hover:text-white transition underline"
        >
          Admin Portal Login →
        </a>
      </div>
    </div>
  );
}

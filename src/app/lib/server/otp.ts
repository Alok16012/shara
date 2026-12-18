// OTP is sent and checked on the server, so the code never reaches the phone except by SMS.
import crypto from "node:crypto";
import type { Settings } from "../types";
import { db } from "./db";

const TTL_MS = 5 * 60 * 1000;
const RESEND_MS = 30 * 1000;
const MAX_TRIES = 5;

const mask = (m: string) => `${m.slice(0, 2)}******${m.slice(-2)}`;

function masterOtp() {
  const v = String(process.env.MASTER_OTP || "").trim();
  return /^\d{4}$/.test(v) ? v : "";
}

/** Gateway settings: what the admin saved in Settings, else the server environment. */
function gateway(settings: Settings) {
  const env = (k: string) => String(process.env[k] || "").trim();
  return {
    username: (settings.smsUsername || env("AQUASMS_USERNAME")).trim(),
    apikey: (settings.otpApiKey || env("AQUASMS_APIKEY")).trim(),
    sender: (settings.smsSenderName || env("AQUASMS_SENDER")).trim().toUpperCase(),
    peid: (settings.smsPeid || env("AQUASMS_PEID")).trim(),
    templateId: (settings.smsTemplateId || env("AQUASMS_TEMPLATE_ID")).trim(),
    template: settings.smsMessageTemplate || "Your OTP code for verification is : {OTP} " + (settings.smsSenderName || env("AQUASMS_SENDER")),
  };
}

async function sendSms(mobile: string, otp: string, settings: Settings) {
  const g = gateway(settings);
  if (!g.username || !g.apikey) throw new Error("SMS gateway is not configured");
  const params = new URLSearchParams({
    username: g.username,
    message: g.template.replace(/{OTP}/g, otp),
    smstype: "TRANS",
    numbers: mobile,
    apikey: g.apikey,
  });
  if (g.sender) params.append("sendername", g.sender);
  let endpoint = "https://login.aquasms.com/sendSMS";
  if (g.peid && g.templateId) {
    endpoint = "https://login.aquasms.com/v2/sendSMS";
    params.append("peid", g.peid);
    params.append("templateid", g.templateId);
  }
  const res = await fetch(`${endpoint}?${params}`, { method: "GET", signal: AbortSignal.timeout(15000) });
  const text = (await res.text()).trim();
  const code = text.toLowerCase();
  if (!res.ok || !/success|sent|submitted/.test(code) || /insufficient|invalid|error|fail/.test(code)) {
    if (code.includes("insufficient")) throw new Error("OTP service unavailable (SMS credit khatam). Please contact support.");
    throw new Error(`OTP send failed: ${text.slice(0, 120)}`);
  }
  return text;
}

export async function sendOtp(mobile: string, settings: Settings) {
  const now = Date.now();
  const { data: prev } = await db().from("otp_codes").select("last_sent_at").eq("mobile", mobile).maybeSingle();
  if (prev && now - new Date(prev.last_sent_at).getTime() < RESEND_MS) {
    const wait = Math.ceil((RESEND_MS - (now - new Date(prev.last_sent_at).getTime())) / 1000);
    throw new Error(`Please wait ${wait}s before requesting another OTP`);
  }
  const otp = String(crypto.randomInt(1000, 10000));
  try {
    const gw = await sendSms(mobile, otp, settings);
    console.log(`[OTP] sent to ${mask(mobile)}: ${gw}`);
  } catch (e) {
    console.error(`[OTP] failed for ${mask(mobile)}: ${(e as Error).message}`);
    if (!masterOtp()) throw e;
  }
  const { error } = await db().from("otp_codes").upsert({
    mobile,
    otp,
    expires_at: new Date(now + TTL_MS).toISOString(),
    last_sent_at: new Date(now).toISOString(),
    attempts: 0,
  });
  if (error) throw new Error(`Could not save OTP: ${error.message}`);
}

/** Throws if the OTP is wrong; on success the stored code is used up. */
export async function checkOtp(mobile: string, otp: string) {
  if (!/^\d{4}$/.test(otp)) throw new Error("Please enter the 4-digit OTP");
  const master = masterOtp();
  if (master && otp === master) {
    console.warn(`[OTP] MASTER_OTP used for ${mask(mobile)}`);
    await db().from("otp_codes").delete().eq("mobile", mobile);
    return;
  }
  const { data } = await db().from("otp_codes").select("*").eq("mobile", mobile).maybeSingle();
  if (!data) throw new Error("No active OTP found. Please request a new OTP.");
  if (Date.now() > new Date(data.expires_at).getTime()) {
    await db().from("otp_codes").delete().eq("mobile", mobile);
    throw new Error("OTP expired. Please request a new OTP.");
  }
  const attempts = (data.attempts || 0) + 1;
  if (attempts > MAX_TRIES) {
    await db().from("otp_codes").delete().eq("mobile", mobile);
    throw new Error("Too many wrong OTP attempts. Please request a new OTP.");
  }
  if (data.otp !== otp) {
    await db().from("otp_codes").update({ attempts }).eq("mobile", mobile);
    throw new Error("Invalid OTP! Please check and enter the correct 4 digits.");
  }
  await db().from("otp_codes").delete().eq("mobile", mobile);
}

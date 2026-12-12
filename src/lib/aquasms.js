/**
 * AquaSMS Transactional OTP Gateway Integration (Matches worgame/app/lib/otp.ts)
 * Uses HTTPS v2/sendSMS + 4-digit OTP + exact DLT template.
 */

export async function sendAquaSmsOtp(mobile, otp) {
  const username = (process.env.AQUASMS_USERNAME || '8952074176otp').trim();
  const apikey = (process.env.AQUASMS_APIKEY || '288171aa-5b01-4c7d-9d0a-4ac370a069d5').trim();
  const sendername = (process.env.AQUASMS_SENDER || 'CRTFUL').trim().toUpperCase();
  const smstype = (process.env.AQUASMS_SMSTYPE || 'TRANS').trim();
  const peid = (process.env.AQUASMS_PEID || '1201159222339095819').trim();
  const templateid = (process.env.AQUASMS_TEMPLATE_ID || '1207168862846693121').trim();

  const message = `Your OTP code for verification is : ${otp} for aquasms  ${sendername}`;
  const params = new URLSearchParams({
    username,
    message,
    smstype,
    numbers: String(mobile),
    apikey,
  });
  if (sendername) params.append('sendername', sendername);

  let endpoint = 'https://login.aquasms.com/sendSMS';
  if (peid && templateid) {
    endpoint = 'https://login.aquasms.com/v2/sendSMS';
    params.append('peid', peid);
    params.append('templateid', templateid);
  }

  const res = await fetch(`${endpoint}?${params.toString()}`, { method: 'GET' });
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`AquaSMS error (${res.status}): ${text}`);
  }

  return { ok: true, gatewayResponse: text.trim() };
}

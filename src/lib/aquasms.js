/**
 * AquaSMS Transactional OTP Gateway Integration (Matches worgame/app/lib/otp.ts)
 * Uses HTTPS v2/sendSMS + 4-digit OTP + exact DLT template.
 */

export async function sendAquaSmsOtp(mobile, otp) {
  const env = (key) => String(process.env[key] || '').trim();
  const username = env('AQUASMS_USERNAME');
  const apikey = env('AQUASMS_APIKEY');
  const sendername = env('AQUASMS_SENDER').toUpperCase();
  const smstype = env('AQUASMS_SMSTYPE') || 'TRANS';
  const peid = env('AQUASMS_PEID');
  const templateid = env('AQUASMS_TEMPLATE_ID');

  if (!username || !apikey || !sendername) {
    throw new Error('AquaSMS is not configured (AQUASMS_USERNAME / AQUASMS_APIKEY / AQUASMS_SENDER missing)');
  }

  const message = `Your OTP code for verification is : ${otp} ${sendername}`;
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

  if (!res.ok || /error|invalid|fail|insufficient|denied/i.test(text)) {
    throw new Error(`AquaSMS error (${res.status}): ${text.trim().slice(0, 300)}`);
  }

  return { ok: true, gatewayResponse: text.trim() };
}

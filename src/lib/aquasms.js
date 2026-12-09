/**
 * AquaSMS Transactional OTP Gateway Integration
 * Template: "Your OTP code for verification is : {#var#} CRTFUL"
 */

export async function sendAquaSmsOtp(mobile, otp) {
  const username = process.env.AQUASMS_USERNAME;
  const apikey = process.env.AQUASMS_APIKEY;
  const sendername = process.env.AQUASMS_SENDER || 'CRTFUL';
  const smstype = process.env.AQUASMS_SMSTYPE || 'TRANS';

  if (!username || !apikey) {
    throw new Error('AquaSMS credentials not configured in environment variables');
  }

  const message = `Your OTP code for verification is : ${otp} ${sendername}`;
  const params = new URLSearchParams({
    username,
    message,
    sendername,
    smstype,
    numbers: String(mobile),
    apikey,
  });

  const url = `http://login.aquasms.com/sendSMS?${params.toString()}`;
  const res = await fetch(url, { method: 'GET' });
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`AquaSMS error (${res.status}): ${text}`);
  }

  return { ok: true, gatewayResponse: text.trim() };
}

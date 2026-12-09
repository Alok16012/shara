/**
 * AquaSMS Transactional OTP Gateway Integration (DLT v2)
 * Exact DLT Template: "Your OTP code for verification is : {#var#} for aquasms  CRTFUL"
 */

export async function sendAquaSmsOtp(mobile, otp) {
  const username = process.env.AQUASMS_USERNAME;
  const apikey = process.env.AQUASMS_APIKEY;
  const sendername = process.env.AQUASMS_SENDER || 'CRTFUL';
  const smstype = process.env.AQUASMS_SMSTYPE || 'TRANS';
  const peid = process.env.AQUASMS_PEID;
  const templateid = process.env.AQUASMS_TEMPLATE_ID;

  if (!username || !apikey) {
    throw new Error('AquaSMS credentials not configured in environment variables');
  }

  const message = `Your OTP code for verification is : ${otp} for aquasms  ${sendername}`;
  const params = new URLSearchParams({
    username,
    message,
    sendername,
    smstype,
    numbers: String(mobile),
    apikey,
  });

  let endpoint = 'http://login.aquasms.com/sendSMS';
  if (peid && templateid) {
    endpoint = 'http://login.aquasms.com/v2/sendSMS';
    params.set('peid', peid);
    params.set('templateid', templateid);
  }

  const res = await fetch(`${endpoint}?${params.toString()}`, { method: 'GET' });
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`AquaSMS error (${res.status}): ${text}`);
  }

  return { ok: true, gatewayResponse: text.trim() };
}

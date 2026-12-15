import { LegalPage } from "../components/LegalPage";

export const metadata = { title: "Data Deletion — SARA777" };

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Account & Data Deletion — SARA777">
      <p>
        Registered players on <strong>SARA777 (saramatka777.com)</strong> have full control over their personal data and may request account and data deletion at any time.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">How to Request Deletion</h2>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Ensure any pending wallet balance or withdrawal request is settled prior to deletion.</li>
        <li>Contact SARA777 Support via the in-app <strong>Support / WhatsApp</strong> option from your registered mobile number with the message: <em>&quot;Delete my SARA777 account&quot;</em>.</li>
        <li>Your profile, mobile number, saved bank/UPI details, and active session will be permanently removed within 48 hours of verification.</li>
      </ul>
      <h2 className="text-lg font-bold text-white pt-2">Records Retained for Compliance</h2>
      <p>
        Minimal anonymized transaction audit logs required for fraud prevention or accounting reconciliation may be retained securely without personally identifiable contact details.
      </p>
    </LegalPage>
  );
}

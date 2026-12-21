import { LegalPage } from "../components/LegalPage";

export const metadata = { title: "Data Deletion — Sayra 567 - Online play App" };

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Account & Data Deletion — Sayra 567">
      <p>
        Registered users on <strong>Sayra 567 - Online play App</strong> (<code>com.sayra567.quizapp</code> / <code>saramatka777.com</code>) have full control over their personal data and may request permanent account and data deletion at any time.
      </p>
      <h2>How to Request Account Deletion</h2>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Contact Sayra 567 Support via the in-app <strong>Contact Us</strong> option or email <a href="mailto:support@saramatka777.com">support@saramatka777.com</a> from your registered mobile number with the message: <em>&quot;Delete my Sayra 567 account&quot;</em>.</li>
        <li>Your profile, mobile number, saved preferences, and active session will be permanently removed within 48 hours of verification.</li>
      </ul>
      <h2>Data Deleted vs. Retained</h2>
      <p>
        All personally identifiable information (name, mobile number, email, mPIN) is permanently erased. Minimal anonymized security/audit logs may be retained briefly for abuse prevention without any personal identifiers.
      </p>
    </LegalPage>
  );
}

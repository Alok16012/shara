import { LegalPage } from "../components/LegalPage";

export const metadata = { title: "Privacy Policy — Sayra 567 - Online play App" };

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy — Sayra 567 - Online play App">
      <p>
        This Privacy Policy explains how <strong>Sayra 567 - Online play App</strong> — an educational quiz-based application for General Knowledge, Science, History, and Logical Reasoning (Android Package: <code>com.sayra567.quizapp</code>, Website: <code>https://saramatka777.com</code>) — collects, uses, stores, and protects your information when you use our mobile application and web services.
      </p>

      <h2>1. Developer &amp; Contact Information</h2>
      <p>
        <strong>App Name:</strong> Sayra 567 - Online play App<br />
        <strong>Website:</strong> <a href="https://saramatka777.com">https://saramatka777.com</a><br />
        <strong>Support Email:</strong> <a href="mailto:support@saramatka777.com">support@saramatka777.com</a>
      </p>

      <h2>2. Information We Collect</h2>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Account Information:</strong> Your 10-digit mobile number (used for OTP verification and 4-digit mPIN login), display name, and optional email address.</li>
        <li><strong>App Activity &amp; Content:</strong> Your quiz participation, scores, submitted question ideas, and in-app notification preferences.</li>
        <li><strong>Technical &amp; Diagnostic Data:</strong> Basic device type, OS version, app version, and network/error logs needed to keep the service fast, secure, and reliable.</li>
      </ul>

      <h2>3. App Permissions</h2>
      <p>
        Sayra 567 requests only essential permissions required to run the app (such as <strong>Internet / Network Access</strong> to load quizzes and sync your account, and optional <strong>Share</strong> functionality when you choose to share the app). We do <strong>not</strong> access your contacts, camera, microphone, SMS inbox, or precise GPS location.
      </p>

      <h2>4. How We Use Your Information</h2>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>To create, verify, and secure your account via OTP and mPIN authentication.</li>
        <li>To save your profile, quiz progress, and preferences across sessions.</li>
        <li>To send important service notifications and respond to customer support requests.</li>
        <li>To prevent unauthorized access, spam, or technical abuse.</li>
      </ul>

      <h2>5. Data Sharing &amp; Third-Party Services</h2>
      <p>
        We do <strong>not</strong> sell, rent, or trade your personal information to third-party advertisers or data brokers. We use trusted infrastructure providers solely to operate the app:
      </p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Cloud Database &amp; Hosting:</strong> Encrypted storage and API hosting to sync your account securely.</li>
        <li><strong>SMS / OTP Delivery Provider:</strong> Used strictly to deliver one-time verification codes to your mobile number when you register or log in.</li>
        <li><strong>Legal Compliance:</strong> Information may be disclosed only if required by applicable law or valid legal process.</li>
      </ul>

      <h2>6. Data Security</h2>
      <p>
        All data transmitted between the Sayra 567 application and our servers is encrypted in transit using <strong>HTTPS / TLS</strong>. Access to user records is restricted through server-side authentication and access controls.
      </p>

      <h2>7. Data Retention &amp; Account Deletion</h2>
      <p>
        We retain your account data only for as long as your account remains active or as needed to provide our services. You can request permanent deletion of your account and all associated personal data at any time by visiting our{" "}
        <a href="/delete-account">Account &amp; Data Deletion</a> page (<code>https://saramatka777.com/delete-account</code>) or contacting <a href="mailto:support@saramatka777.com">support@saramatka777.com</a>. Verified deletion requests are completed within 48 hours.
      </p>

      <h2>8. Children&apos;s Privacy</h2>
      <p>
        Sayra 567 is intended for users aged 13 and older (and 18+ where required by local law). We do not knowingly collect personal information from children under 13. If you believe a child under 13 has provided personal data, please contact us immediately so we can delete it.
      </p>

      <h2>9. Your Rights &amp; Policy Updates</h2>
      <p>
        You have the right to access, update, or request deletion of your personal information. We may update this Privacy Policy from time to time; any changes will be posted on this page with an updated effective date.
      </p>
    </LegalPage>
  );
}

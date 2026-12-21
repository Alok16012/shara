import { LegalPage } from "../components/LegalPage";

export const metadata = { title: "Privacy Policy — Sayra 567 - Online play App" };

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy — Sayra 567 - Online play App">
      <p>
        At <strong>Sayra 567 - Online play App</strong> (<code>com.sara777.app</code> / <code>saramatka777.com</code>), we respect your privacy and are committed to protecting the personal information you share while using our mobile application and web services.
      </p>
      <h2>1. Information We Collect</h2>
      <p>
        We collect only the minimal information required to create and secure your account: your 10-digit mobile number (used for OTP verification and 4-digit mPIN authentication), your chosen display name, optional email address, and your in-app quiz scores or activity preferences.
      </p>
      <h2>2. How We Use Your Information</h2>
      <p>
        Your information is used solely for account login, OTP verification, saving your quiz progress and scores, delivering important app notifications, and providing customer support. We do <strong>not</strong> sell, rent, or trade your personal information to any third-party advertisers or data brokers.
      </p>
      <h2>3. Data Security &amp; Encryption</h2>
      <p>
        All data transmitted between the Sayra 567 app and our servers is encrypted in transit using HTTPS/TLS. Access to user records is strictly restricted and protected.
      </p>
      <h2>4. Account &amp; Data Deletion</h2>
      <p>
        You may request permanent deletion of your account and all associated personal data at any time by visiting our <a href="/delete-account">Account &amp; Data Deletion</a> page or contacting support inside the app.
      </p>
      <h2>5. Children&apos;s Privacy</h2>
      <p>
        Sayra 567 is intended for general audiences aged 13 and older (or 18+ where applicable). We do not knowingly collect personal data from children under 13. If you believe a child has provided personal data, please contact us for immediate removal.
      </p>
      <h2>6. Contact Us</h2>
      <p>
        For any privacy-related questions, reach out via the in-app <strong>Contact Us</strong> section or email us at <a href="mailto:support@saramatka777.com">support@saramatka777.com</a>.
      </p>
    </LegalPage>
  );
}

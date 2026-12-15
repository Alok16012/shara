import { LegalPage } from "../components/LegalPage";

export const metadata = { title: "Privacy Policy — SARA777" };

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy — SARA777 (saramatka777.com)">
      <p>
        At <strong>SARA777 (saramatka777.com)</strong>, we respect your privacy and are committed to protecting the personal information you share while using our website and Android application.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">1. Information We Collect</h2>
      <p>
        We collect only the information required to operate your player account: your 10-digit mobile number (for OTP verification and mPIN login), optional display name, and payout details (UPI ID or bank account) that you choose to save for withdrawals.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">2. How We Use Information</h2>
      <p>
        Your mobile number is used strictly for account authentication, OTP delivery, wallet ledger tracking, and customer support. We never sell or rent your personal details to third-party marketers.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">3. Data Security &amp; Retention</h2>
      <p>
        All account, bid, and wallet records are stored over encrypted HTTPS connections. You may request permanent deletion of your account and associated data at any time via our <a href="/delete-account" className="underline text-[#f5c542]">Data Deletion</a> page.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">4. Age Restriction (18+)</h2>
      <p>
        SARA777 is strictly restricted to users aged 18 years and older. Underage registration or participation is strictly prohibited.
      </p>
    </LegalPage>
  );
}

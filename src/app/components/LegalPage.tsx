import Link from "next/link";

export const supportEmail = "support@saramatka777.com";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f7f3e8] px-5 py-12 text-slate-900">
    <article className="mx-auto max-w-3xl space-y-5 rounded-2xl bg-white p-6 text-slate-800 shadow-lg border border-[#e5dec9] sm:p-10 [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_p]:leading-7 [&_a]:underline [&_a]:text-[#b45309] [&_li]:mb-1.5">
      <Link href="/play" className="font-extrabold text-[#b45309] text-lg">Sayra 567 — Online Play App</Link>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-500">Last Updated: December 2026</p>
      {children}
      <nav className="flex flex-wrap gap-5 border-t border-slate-200 pt-5 text-sm"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/delete-account">Delete Account &amp; Data</Link></nav>
    </article>
  </main>;
}

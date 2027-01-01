import Link from "next/link";
import type { Metadata } from "next";
import { FileText } from "lucide-react";
import LandingNavbar from "@/components/LandingNavbar";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using Authin.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black px-4 pt-28 pb-14 md:px-10 selection:bg-[#c4f041] selection:text-black">
      <LandingNavbar />
      <div className="mx-auto max-w-3xl space-y-6">

        <div className="rounded-[36px] bg-white p-8 md:p-12 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-8">
          <div className="border-b border-black/10 pb-6 flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e2f298]">
              <FileText size={22} />
            </span>
            <div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
                Terms of Service
              </h1>
              <p className="text-xs font-mono text-black/50 mt-0.5">Last updated: January 1, 2027</p>
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">1. Service description</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              Authin provides career preparation tools including mock interviews, deterministic ATS
              resume diagnostics, resume roasts, job search aggregation, resume tailoring, and an
              application tracking workspace.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">2. AI feedback disclaimer</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              Interview scores, resume critiques, and tailored bullet points are generated for
              coaching and preparation purposes only. Authin does not guarantee interviews, job
              offers, or hiring outcomes, and you are responsible for verifying the accuracy of any
              tailored resume before submitting it to an employer.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">3. Acceptable use &amp; plans</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              You agree not to abuse, scrape, reverse-engineer, overload, or bypass rate limits on
              Authin APIs. We may enforce fair-use quotas on Starter and Pro plans and reserve the
              right to suspend accounts engaging in automated abuse or malicious uploads.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">4. Account responsibility</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              You are responsible for maintaining the confidentiality of your login credentials and
              all activity occurring under your account. External job links direct to third-party
              websites governed by their own terms and privacy policies.
            </p>
          </section>
        </div>

        <footer className="border-t border-black/12 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-black/70">
          <Link href="/" className="font-bold uppercase tracking-[-0.03em] text-black">
            Authin
          </Link>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/roast" className="hover:text-black transition-colors">Resume Roast</Link>
            <Link href="/privacy" className="hover:text-black transition-colors">Privacy</Link>
            <Link href="/login" className="hover:text-black transition-colors">Login</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using Authin.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black px-4 py-12 md:px-10 selection:bg-[#c4f041] selection:text-black">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back home
        </Link>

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
      </div>
    </div>
  );
}

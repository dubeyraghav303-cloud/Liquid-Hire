import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using Authin.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FFFBED] text-black px-4 py-12 md:px-10 selection:bg-[#FF3366] selection:text-white">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 border-4 border-black bg-white px-4 py-2 text-sm font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
        >
          <ArrowLeft size={16} strokeWidth={3} /> BACK HOME
        </Link>

        <div className="border-8 border-black bg-white p-8 md:p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] space-y-8">
          <div className="border-b-8 border-black pb-6 flex items-center gap-4">
            <div className="border-4 border-black bg-[#EAFF00] p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <FileText size={28} strokeWidth={3} />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">
                Terms of Service
              </h1>
              <p className="text-xs font-bold uppercase text-black/60 mt-1">
                Last updated: January 1, 2027
              </p>
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-[#00E5FF] inline-block px-3 py-1 border-4 border-black">
              1. Service Description
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              Authin provides career preparation tools including mock interviews, deterministic ATS
              resume diagnostics, resume roasts, job search aggregation, resume tailoring, and an
              application tracking workspace.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-[#EAFF00] inline-block px-3 py-1 border-4 border-black">
              2. AI Feedback Disclaimer
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              Interview scores, resume critiques, and tailored bullet points are generated for
              coaching and preparation purposes only. Authin does not guarantee interviews, job
              offers, or hiring outcomes, and you are responsible for verifying the accuracy of any
              tailored resume before submitting it to an employer.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-[#FF3366] text-white inline-block px-3 py-1 border-4 border-black">
              3. Acceptable Use &amp; Plans
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              You agree not to abuse, scrape, reverse-engineer, overload, or bypass rate limits on
              Authin APIs. We may enforce fair-use quotas on Starter and Pro plans and reserve the
              right to suspend accounts engaging in automated abuse or malicious uploads.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-white inline-block px-3 py-1 border-4 border-black">
              4. Account Responsibility
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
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

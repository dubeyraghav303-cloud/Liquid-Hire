import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Authin handles resumes, camera/microphone data, and AI processing.",
};

export default function PrivacyPage() {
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
            <div className="border-4 border-black bg-[#00E5FF] p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Shield size={28} strokeWidth={3} />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">
                Privacy Policy
              </h1>
              <p className="text-xs font-bold uppercase text-black/60 mt-1">
                Last updated: January 1, 2027
              </p>
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-[#EAFF00] inline-block px-3 py-1 border-4 border-black">
              1. Camera &amp; Microphone Processing
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              Mock interview video, audio volume analysis, Web Speech transcription, and MediaPipe
              proctoring run <strong>client-side inside your browser</strong>. Raw camera footage
              and audio recordings are never uploaded to or stored on our servers. Only the text
              transcript and summary telemetry (WPM, filler counts, tab-switch and object-detection
              flags) are saved to your account when you finish an interview.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-[#00E5FF] inline-block px-3 py-1 border-4 border-black">
              2. Resumes, AI Providers &amp; PII Scrubbing
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              Resume PDFs are parsed to extract plain text for deterministic ATS scoring, roasting,
              tailoring, and mock interviews. Before resume text is sent to external AI providers
              for roasting or tailoring, obvious personal contact details (email addresses and phone
              numbers) are redacted automatically. Depending on deployment configuration, AI
              requests may be processed by Google Gemini or compatible LLM providers; do not upload
              sensitive government IDs, financial data, or confidential employer secrets.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-[#FF3366] text-white inline-block px-3 py-1 border-4 border-black">
              3. Storage &amp; Access Control
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              Account profiles, interview reports, roast history, and tracked job applications are
              stored in Supabase PostgreSQL protected by Row Level Security (RLS), so only your
              authenticated session can read or modify your own records.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-black uppercase bg-white inline-block px-3 py-1 border-4 border-black">
              4. Data Deletion &amp; Contact
            </h2>
            <p className="text-base font-bold text-black/80 leading-relaxed">
              You can update or clear your resume text, profile fields, and tracked applications at
              any time inside Settings and the Application Tracker. To request full account
              deletion or data export, contact the site operator via the support email listed on
              your account dashboard or domain contact page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

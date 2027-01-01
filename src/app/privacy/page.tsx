import Link from "next/link";
import type { Metadata } from "next";
import { Shield } from "lucide-react";
import LandingNavbar from "@/components/LandingNavbar";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Authin handles resumes, camera/microphone data, and AI processing.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black px-4 pt-28 pb-14 md:px-10 selection:bg-[#c4f041] selection:text-black">
      <LandingNavbar />
      <div className="mx-auto max-w-3xl space-y-6">

        <div className="rounded-[36px] bg-white p-8 md:p-12 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-8">
          <div className="border-b border-black/10 pb-6 flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#bce6fa]">
              <Shield size={22} />
            </span>
            <div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
                Privacy Policy
              </h1>
              <p className="text-xs font-mono text-black/50 mt-0.5">Last updated: January 1, 2027</p>
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">1. Camera &amp; microphone processing</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              Mock interview video, audio volume analysis, Web Speech transcription, and MediaPipe
              proctoring run client-side inside your browser. Raw camera footage and audio
              recordings are never uploaded to or stored on our servers. Only the text transcript
              and summary telemetry (WPM, filler counts, tab-switch and object-detection flags) are
              saved to your account when you finish an interview.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">2. Resumes, AI providers &amp; PII scrubbing</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              Resume PDFs are parsed to extract plain text for deterministic ATS scoring, roasting,
              tailoring, and mock interviews. Before resume text is sent to external AI providers
              for roasting or tailoring, obvious personal contact details (email addresses and phone
              numbers) are redacted automatically. Depending on deployment configuration, AI
              requests may be processed by Google Gemini or compatible LLM providers; do not upload
              sensitive government IDs, financial data, or confidential employer secrets.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">3. Storage &amp; access control</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              Account profiles, interview reports, roast history, and tracked job applications are
              stored in Supabase PostgreSQL protected by Row Level Security (RLS), so only your
              authenticated session can read or modify your own records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold">4. Data deletion &amp; contact</h2>
            <p className="text-sm text-black/75 leading-relaxed">
              You can update or clear your resume text, profile fields, and tracked applications at
              any time inside Settings and the Application Tracker. To request full account
              deletion or data export, contact the site operator via the support email listed on
              your account dashboard or domain contact page.
            </p>
          </section>
        </div>

        <footer className="border-t border-black/12 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-black/70">
          <Link href="/" className="font-bold uppercase tracking-[-0.03em] text-black">
            Authin
          </Link>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/roast" className="hover:text-black transition-colors">Resume Roast</Link>
            <Link href="/terms" className="hover:text-black transition-colors">Terms</Link>
            <Link href="/login" className="hover:text-black transition-colors">Login</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

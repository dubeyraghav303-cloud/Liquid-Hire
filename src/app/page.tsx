"use client";

import Link from "next/link";
import LandingNavbar from "@/components/LandingNavbar";
import LoopsiiButton from "@/components/LoopsiiButton";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, Mic, FileText, Flame, Kanban, Gauge, Search } from "lucide-react";

const highlights = [
  {
    num: "1/3",
    title: "Track every application in one place",
    desc: "Save roles from live search, tailor your resume against the exact job description, and move every opportunity across a clean Kanban pipeline.",
    bullets: [
      "6-stage Kanban CRM (Saved → Offer)",
      "ATS score badges per opportunity",
      "Inline recruiter notes & job links",
      "1-click mock practice for any role",
    ],
    bg: "bg-[#c4f041]",
    preview: (
      <div className="w-full rounded-[20px] bg-[#f7f7f5] p-5 border border-black/5">
        <p className="text-xs font-medium text-black/50 mb-4">Pipeline</p>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Saved", color: "bg-[#9ec3d5]", item: "Stripe · SWE" },
            { label: "Tailored", color: "bg-[#c4f041]", item: "Linear · FE" },
            { label: "Interview", color: "bg-[#fa8e66]", item: "Vercel · FS" },
          ].map((col) => (
            <div key={col.label} className="space-y-2">
              <div className={`${col.color} rounded-lg px-2 py-1 text-[10px] font-semibold text-black`}>
                {col.label}
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-black/5 shadow-sm">
                <p className="text-[10px] font-semibold text-black">{col.item}</p>
                <span className="mt-1.5 inline-block rounded-full bg-[#e2f298] px-1.5 py-0.5 text-[9px] font-mono text-black">
                  ATS 86
                </span>
              </div>
              <div className="rounded-xl bg-white/70 h-12 border border-black/5" />
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    num: "2/3",
    title: "Practice like it's the final round",
    desc: "Structured 5-stage interviews covering Intro, Resume Deep-Dive, Technical, Behavioral STAR, and Wrap-Up — with live speaking telemetry.",
    bullets: [
      "Real-time WPM pace & filler detection",
      "Client-side MediaPipe proctoring",
      "Tab-switch integrity score (0–100)",
      "Unlimited 5-stage rubric mode free",
    ],
    bg: "bg-[#fa8e66]",
    preview: (
      <div className="w-full rounded-[20px] bg-[#f7f7f5] p-5 border border-black/5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-black/20 bg-white px-2.5 py-0.5 text-[10px] font-mono uppercase">
            Stage 3/5 · Technical
          </span>
          <span className="text-[10px] font-mono text-black/60">09:42 LEFT</span>
        </div>
        <div className="h-2 w-full rounded-full bg-black/10 overflow-hidden">
          <div className="h-full w-3/5 rounded-full bg-black" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white p-3 border border-black/5">
            <p className="text-[9px] font-mono text-black/50 uppercase">Pace</p>
            <p className="text-lg font-semibold text-black">138</p>
          </div>
          <div className="rounded-xl bg-[#e2f298] p-3 border border-black/5">
            <p className="text-[9px] font-mono text-black/50 uppercase">Fillers</p>
            <p className="text-lg font-semibold text-black">2</p>
          </div>
          <div className="rounded-xl bg-[#bce6fa] p-3 border border-black/5">
            <p className="text-[9px] font-mono text-black/50 uppercase">Integrity</p>
            <p className="text-lg font-semibold text-black">95%</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    num: "3/3",
    title: "Deterministic ATS insights, zero fluff",
    desc: "Instant keyword coverage, quantified metric checks, passive phrase detection, and roast score diffs — works cleanly even without burning API credits.",
    bullets: [
      "100+ curated skill taxonomy matching",
      "Before vs. after tailoring ATS delta",
      "Roast score history across revisions",
      "PII redacted before AI processing",
    ],
    bg: "bg-[#bce6fa]",
    preview: (
      <div className="w-full rounded-[20px] bg-[#f7f7f5] p-5 border border-black/5 space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase text-black/50">ATS Match Score</p>
            <p className="text-4xl font-semibold tracking-tight text-black">84/100</p>
          </div>
          <span className="rounded-full bg-[#c4f041] px-2.5 py-1 text-[10px] font-semibold text-black">
            +22 pts
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-2">
          {["TypeScript", "React", "PostgreSQL", "Next.js"].map((k) => (
            <span key={k} className="rounded-full bg-[#bce6fa] px-2.5 py-0.5 text-[10px] font-medium text-black">
              {k}
            </span>
          ))}
          {["Kubernetes"].map((k) => (
            <span key={k} className="rounded-full bg-[#fa8e66] px-2.5 py-0.5 text-[10px] font-medium text-black">
              {k}
            </span>
          ))}
        </div>
      </div>
    ),
  },
];

const featureCards = [
  {
    title: "ATS Diagnostics",
    desc: "Instant deterministic keyword coverage & structure checks.",
    bg: "bg-[#bce6fa]",
    icon: Gauge,
    glyph: "circles",
  },
  {
    title: "Resume Roast",
    desc: "Unfiltered feedback grounded in real linter metrics.",
    bg: "bg-[#fa8e66]",
    icon: Flame,
    glyph: "arc",
  },
  {
    title: "Resume Tailor",
    desc: "Rewrite bullets for any JD with live score deltas.",
    bg: "bg-[#e2f298]",
    icon: FileText,
    glyph: "bars",
  },
  {
    title: "Job Search",
    desc: "Discover active roles with optional internship filtering.",
    bg: "bg-[#9ec3d5]",
    icon: Search,
    glyph: "star",
  },
  {
    title: "Kanban Tracker",
    desc: "Save, annotate, and advance applications through offer.",
    bg: "bg-[#aac2aa]",
    icon: Kanban,
    glyph: "grid",
  },
  {
    title: "Live AI Interviewer",
    desc: "Adaptive voice mock interviews & deep AI post-mortems.",
    bg: "bg-[#f3bd77]",
    icon: Mic,
    glyph: "ring",
  },
];

const faqs = [
  {
    q: "Is Authin free to use?",
    a: "Yes. ATS diagnostics, resume roasts, resume tailoring with PDF export, job search, Kanban application tracking, and 5-stage rubric mock interviews are free forever. Starter also includes 1 free Live AI Mock Interview; Pro unlocks unlimited adaptive Live AI Mock Interviews and deep AI-graded post-mortems.",
  },
  {
    q: "How realistic is the mock interview?",
    a: "Each interview walks through 5 structured stages — Intro, Resume Deep-Dive, Technical, Behavioral (STAR), and Wrap-Up — tracking real-time speaking pace (WPM), filler words, tab switches, and client-side proctoring.",
  },
  {
    q: "Is my webcam or resume data kept private?",
    a: "Webcam video, audio analysis, and MediaPipe proctoring run entirely inside your browser. Nothing is recorded or uploaded. Emails and phone numbers are scrubbed automatically before resume text is sent to AI providers.",
  },
  {
    q: "Can I tailor my resume for multiple jobs?",
    a: "Yes. Paste or pick any job listing from Job Search to see matched and missing keywords immediately, stream tailored experience bullets, copy an intro email snippet, export a clean PDF, and save it straight to your tracker.",
  },
];

function FeatureGlyph({ kind }: { kind: string }) {
  if (kind === "circles") {
    return (
      <div className="flex items-end gap-1 opacity-85">
        <span className="h-11 w-11 rounded-full bg-black/80" />
        <span className="h-11 w-7 rounded-full bg-black/80" />
        <span className="h-11 w-5 rounded-full bg-black/80" />
        <span className="h-11 w-3 rounded-full bg-black/80" />
      </div>
    );
  }
  if (kind === "arc") {
    return (
      <div className="h-12 w-24 rounded-t-full border-[14px] border-b-0 border-black/80 opacity-85" />
    );
  }
  if (kind === "bars") {
    return (
      <div className="flex items-end gap-2 opacity-85">
        <span className="h-6 w-5 rounded-sm bg-black/80" />
        <span className="h-10 w-5 rounded-sm bg-black/80" />
        <span className="h-14 w-5 rounded-sm bg-black/80" />
        <span className="h-9 w-5 rounded-sm bg-black/80" />
      </div>
    );
  }
  if (kind === "star") {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-black/80" fill="currentColor">
        <rect x="27" y="4" width="10" height="56" rx="2" />
        <rect x="4" y="27" width="56" height="10" rx="2" />
        <rect x="27" y="4" width="10" height="56" rx="2" transform="rotate(45 32 32)" />
        <rect x="27" y="4" width="10" height="56" rx="2" transform="rotate(-45 32 32)" />
      </svg>
    );
  }
  if (kind === "grid") {
    return (
      <div className="grid grid-cols-3 gap-1.5 opacity-85">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className={`h-5 w-5 ${i % 2 === 0 ? "rounded-full" : "rounded-sm"} bg-black/80`} />
        ))}
      </div>
    );
  }
  return (
    <div className="h-14 w-14 rounded-full border-[12px] border-black/80 opacity-85" />
  );
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative min-h-screen bg-[#f0f0f0] text-black selection:bg-[#c4f041] selection:text-black overflow-x-clip">
      <LandingNavbar />

      {/* HERO SECTION */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-28 md:pt-36">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-semibold tracking-[-0.035em] leading-[0.98] text-black max-w-3xl"
          >
            One app for
            <br />
            your next offer
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
            className="max-w-sm space-y-5"
          >
            <p className="text-base md:text-lg font-medium leading-snug text-black/80 tracking-[-0.01em]">
              The all-in-one career instrument. Deterministic ATS diagnostics,
              brutal resume roasts, job tracking, and 5-stage mock interviews — connected.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <LoopsiiButton href="/login">Start free now</LoopsiiButton>
              <Link
                href="/roast"
                className="inline-flex h-10.5 items-center rounded-full border border-black/25 bg-transparent px-5 text-sm font-medium text-black hover:bg-black hover:text-white transition-colors"
              >
                Roast my resume
              </Link>
            </div>
          </motion.div>
        </div>

        {/* BAUHAUS GEOMETRIC MOSAIC BAND */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative border-t border-b border-black/15 py-10 md:py-14"
        >
          {/* Corner Labels & Vertex Dots */}
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.08em] text-black/65 mb-3">
            <span className="flex items-center gap-2">
              <span className="loopsii-dot" /> ATS Scoring
            </span>
            <span className="flex items-center gap-2">
              Mock Interviews <span className="loopsii-dot" />
            </span>
          </div>

          <div className="relative border border-black/12 bg-white/40 p-2 sm:p-3">
            <span className="loopsii-dot absolute -top-[3px] -left-[3px]" />
            <span className="loopsii-dot absolute -top-[3px] -right-[3px]" />
            <span className="loopsii-dot absolute -bottom-[3px] -left-[3px]" />
            <span className="loopsii-dot absolute -bottom-[3px] -right-[3px]" />

            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-0 overflow-hidden">
              {/* Row 1 */}
              <div className="aspect-square bg-[#bce6fa] rounded-br-full" />
              <div className="aspect-square bg-[#aac2aa] rounded-full" />
              <div className="aspect-square flex items-center justify-center"><div className="w-3/4 h-3/4 rotate-45 bg-[#c4f041]" /></div>
              <div className="aspect-square bg-[#f0f0f0]" />
              <div className="aspect-square bg-[#bce6fa] rounded-tl-full" />
              <div className="hidden sm:block aspect-square bg-[#aac2aa]" />
              <div className="hidden sm:block aspect-square bg-[#c4f041] rounded-tr-full" />
              <div className="hidden sm:flex aspect-square items-center justify-center"><div className="w-3/4 h-3/4 rotate-45 bg-[#fa8e66]" /></div>
              <div className="hidden md:block aspect-square bg-[#aac2aa] rounded-br-full" />
              <div className="hidden md:block aspect-square bg-[#9ec3d5]" style={{ clipPath: "polygon(0 0, 0% 100%, 100% 100%)" }} />

              {/* Row 2 */}
              <div className="aspect-square bg-[#f3bd77]" />
              <div className="aspect-square bg-[#c4f041]" />
              <div className="aspect-square bg-[#fa8e66]" />
              <div className="aspect-square bg-[#fa8e66]" />
              <div className="aspect-square bg-[#fa8e66] rounded-full flex items-center justify-center text-black font-bold text-2xl">
                <span className="font-hand text-3xl leading-none">A</span>
              </div>
              <div className="hidden sm:block aspect-square bg-[#bce6fa]" />
              <div className="hidden sm:block aspect-square bg-[#aac2aa] rounded-br-full" />
              <div className="hidden sm:block aspect-square bg-[#c4f041]" />
              <div className="hidden md:block aspect-square bg-[#f3bd77]" />
              <div className="hidden md:flex aspect-square items-center justify-center"><div className="w-3/4 h-3/4 rotate-45 bg-[#e2f298]" /></div>

              {/* Row 3 */}
              <div className="aspect-square bg-[#aac2aa]" />
              <div className="aspect-square flex items-center justify-center"><div className="w-3/4 h-3/4 rotate-45 bg-[#e2f298]" /></div>
              <div className="aspect-square bg-[#f3bd77] rounded-t-full" />
              <div className="aspect-square bg-[#aac2aa]" />
              <div className="aspect-square bg-[#f0f0f0]" />
              <div className="hidden sm:flex aspect-square items-center justify-center"><div className="w-3/4 h-3/4 rotate-45 bg-[#aac2aa]" /></div>
              <div className="hidden sm:block aspect-square bg-[#e2f298] rounded-bl-full" />
              <div className="hidden sm:block aspect-square bg-[#bce6fa]" />
              <div className="hidden md:block aspect-square bg-[#f0f0f0]" />
              <div className="hidden md:block aspect-square bg-[#c4f041]" />
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.08em] text-black/65 mt-3">
            <span className="flex items-center gap-2">
              <span className="loopsii-dot" /> Resume Roast
            </span>
            <span className="flex items-center gap-2">
              Kanban CRM <span className="loopsii-dot" />
            </span>
          </div>
        </motion.div>
      </section>

      {/* HIGHLIGHTS SECTION (Loopsii Stacked White Cards) */}
      <section id="about" className="mx-auto max-w-[1200px] px-5 md:px-10 py-24 md:py-32 scroll-mt-20">
        <div className="text-center mb-16">
          <p className="font-hand text-2xl text-black/75 mb-2">Why Authin</p>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.03em] leading-[1.02] text-black">
            Everything around
            <br />
            your job hunt, handled
          </h2>
        </div>

        <div className="space-y-8">
          {highlights.map((card, idx) => (
            <motion.div
              key={card.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55, delay: idx * 0.05 }}
              className="grid md:grid-cols-2 overflow-hidden rounded-[36px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
            >
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <span className="font-hand text-2xl text-black/70 mb-4">{card.num}</span>
                <h3 className="text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-black leading-tight">
                  {card.title}
                </h3>
                <p className="mt-4 text-sm md:text-base text-black/65 leading-relaxed">
                  {card.desc}
                </p>
                <ul className="mt-8 divide-y divide-black/15 border-t border-black/15">
                  {card.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-center gap-3 py-3 text-sm font-medium text-black/90"
                    >
                      <span className="loopsii-bullet" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`${card.bg} p-8 md:p-12 flex items-center justify-center min-h-[280px]`}>
                {card.preview}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES GRID (Subtle Coral Graph Paper) */}
      <section id="platform" className="loopsii-grid-paper border-t border-b border-black/10 py-24 md:py-32 scroll-mt-20">
        <div className="mx-auto max-w-[1280px] px-5 md:px-10">
          <div className="grid lg:grid-cols-[0.9fr_1.4fr] gap-12 items-start">
            <div className="lg:sticky lg:top-28 space-y-5">
              <p className="font-hand text-2xl text-black/75">What&apos;s included</p>
              <h2 className="text-4xl md:text-5xl font-medium tracking-[-0.03em] leading-[1.03] text-black">
                Everything you need, at every hiring stage.
              </h2>
              <span className="inline-block rounded-full border border-black/30 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.08em] text-black/80">
                Career Suite
              </span>
              <p className="text-sm md:text-base text-black/65 max-w-sm leading-relaxed">
                Most tools are either a thin LLM chat wrapper or a boring spreadsheet. Authin
                pairs deterministic career engines with adaptive AI coaching.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featureCards.map((fc, i) => (
                <motion.div
                  key={fc.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: i * 0.04 }}
                  whileHover={{ y: -6, rotate: i % 2 === 0 ? -1.2 : 1.2 }}
                  className={`${fc.bg} aspect-[4/4.2] rounded-[20px] p-5 flex flex-col justify-between transition-shadow hover:shadow-[0_12px_35px_rgba(0,0,0,0.08)]`}
                >
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.025em] text-black">
                      {fc.title}
                    </h3>
                    <p className="mt-2 text-xs font-medium text-black/70 leading-relaxed">
                      {fc.desc}
                    </p>
                  </div>
                  <div className="pt-6">
                    <FeatureGlyph kind={fc.glyph} />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION (Loopsii Split Pastel Sheet + White Checklist) */}
      <section id="pricing" className="loopsii-grid-paper py-24 md:py-32 scroll-mt-20">
        <div className="mx-auto max-w-[1160px] px-5 md:px-10">
          <div className="text-center mb-16">
            <p className="font-hand text-2xl text-black/75 mb-2">Pricing</p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.03em] leading-[1.02] text-black">
              Simple plans.
              <br />
              Core suite free forever.
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Starter Plan */}
            <div className="space-y-3">
              <div className="grid sm:grid-cols-[0.9fr_1.1fr] overflow-hidden rounded-[24px] shadow-[0_4px_45px_rgba(0,0,0,0.05)]">
                <div className="bg-[#c4f041] p-7 flex flex-col justify-between min-h-[260px]">
                  <div>
                    <span className="inline-block rounded-full border border-black/30 px-2.5 py-0.5 text-[10px] font-mono uppercase">
                      Starter
                    </span>
                    <p className="mt-2 text-xs font-medium text-black/70">
                      Everything essential, free forever.
                    </p>
                  </div>
                  <div className="mt-8">
                    <span className="text-7xl font-semibold tracking-[-0.05em] text-black">$0</span>
                    <span className="text-sm font-medium text-black/70"> / month</span>
                  </div>
                </div>
                <div className="bg-white p-7 flex flex-col justify-center">
                  <ul className="divide-y divide-black/15">
                    {[
                      "Unlimited ATS diagnostics & roasts",
                      "Unlimited resume tailoring & PDF",
                      "Job search + Kanban app tracker",
                      "1 free Live AI mock interview",
                      "Unlimited 5-stage rubric mode",
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-3 py-3 text-xs md:text-sm font-medium text-black/90">
                        <span className="loopsii-bullet" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link
                href="/login"
                className="flex h-13 w-full items-center justify-between rounded-[16px] bg-black px-7 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
              >
                <span>Start free forever</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="space-y-3">
              <div className="grid sm:grid-cols-[0.9fr_1.1fr] overflow-hidden rounded-[24px] shadow-[0_4px_45px_rgba(0,0,0,0.05)]">
                <div className="bg-[#bce6fa] p-7 flex flex-col justify-between min-h-[260px]">
                  <div>
                    <span className="inline-block rounded-full border border-black/30 bg-white/40 px-2.5 py-0.5 text-[10px] font-mono uppercase">
                      Pro · AI Interviewer
                    </span>
                    <p className="mt-2 text-xs font-medium text-black/70">
                      For serious interview prep.
                    </p>
                  </div>
                  <div className="mt-8">
                    <span className="text-7xl font-semibold tracking-[-0.05em] text-black">$29</span>
                    <span className="text-sm font-medium text-black/70"> / month</span>
                  </div>
                </div>
                <div className="bg-white p-7 flex flex-col justify-center">
                  <ul className="divide-y divide-black/15">
                    {[
                      "Unlimited Live AI mock interviews",
                      "Adaptive AI follow-up questioning",
                      "Deep AI-graded post-mortem reports",
                      "Priority fast-lane AI routing",
                      "Everything in Starter (free forever)",
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-3 py-3 text-xs md:text-sm font-medium text-black/90">
                        <span className="loopsii-bullet" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link
                href="/login"
                className="flex h-13 w-full items-center justify-between rounded-[16px] bg-black px-7 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
              >
                <span>Unlock Live AI Interviewer</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="mx-auto max-w-[920px] px-5 md:px-10 py-24 md:py-28 scroll-mt-20">
        <div className="text-center mb-12">
          <p className="font-hand text-2xl text-black/75 mb-2">FAQ</p>
          <h2 className="text-4xl md:text-5xl font-medium tracking-[-0.03em] text-black">
            Questions, answered.
          </h2>
        </div>

        <div className="rounded-[28px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 divide-y divide-black/12 overflow-hidden">
          {faqs.map((faq, i) => (
            <div key={faq.q}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-7 py-6 text-left hover:bg-[#f7f7f5] transition-colors cursor-pointer"
              >
                <span className="text-lg md:text-xl font-semibold tracking-[-0.02em] text-black pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  size={20}
                  className={`shrink-0 text-black/60 transition-transform duration-300 ${
                    openFaq === i ? "rotate-180 text-black" : ""
                  }`}
                />
              </button>
              <motion.div
                initial={false}
                animate={{ height: openFaq === i ? "auto" : 0, opacity: openFaq === i ? 1 : 0 }}
                className="overflow-hidden"
              >
                <p className="px-7 pb-6 text-sm md:text-base text-black/65 leading-relaxed">
                  {faq.a}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* OUTRO & FOOTER */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-10 pb-14">
        <div className="rounded-[36px] bg-white p-10 md:p-20 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
          <p className="font-hand text-2xl text-black/65 mb-4">Your next move</p>
          <h2 className="text-5xl sm:text-6xl md:text-8xl font-semibold tracking-[-0.035em] leading-[0.95] text-black">
            Ready to land
            <br />
            the offer?
          </h2>
          <div className="mt-10 flex justify-center">
            <LoopsiiButton href="/login" size="lg">
              Sign up for free
            </LoopsiiButton>
          </div>
        </div>

        <footer className="mt-12 border-t border-black/15 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold tracking-[-0.03em] uppercase text-black">
              Authin
            </span>
            <span className="text-xs text-black/50">
              &copy; {new Date().getFullYear()} All rights reserved.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-black/70">
            <Link href="/roast" className="hover:text-black transition-colors">
              Resume Roast
            </Link>
            <Link href="/login" className="hover:text-black transition-colors">
              Login
            </Link>
            <Link href="/privacy" className="hover:text-black transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-black transition-colors">
              Terms
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import LandingNavbar from "@/components/LandingNavbar";
import LoopsiiButton from "@/components/LoopsiiButton";
import AnimatedNumber from "@/components/motion/AnimatedNumber";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, Mic, FileText, Flame, Kanban, Gauge, Search } from "lucide-react";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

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
            { label: "Saved", color: "bg-[#9ec3d5]", item: "Stripe · SWE", ats: 74 },
            { label: "Tailored", color: "bg-[#c4f041]", item: "Linear · FE", ats: 86 },
            { label: "Interview", color: "bg-[#fa8e66]", item: "Vercel · FS", ats: 92 },
          ].map((col, idx) => (
            <motion.div
              key={col.label}
              className="space-y-2"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: 0.1 + idx * 0.1, ease: EASE_EDITORIAL }}
            >
              <div className={`${col.color} rounded-lg px-2 py-1 text-[10px] font-semibold text-black`}>
                {col.label}
              </div>
              <motion.div
                whileHover={{ y: -3, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                className="rounded-xl bg-white p-2.5 border border-black/5 shadow-sm"
              >
                <p className="text-[10px] font-semibold text-black">{col.item}</p>
                <span className="mt-1.5 inline-block rounded-full bg-[#e2f298] px-1.5 py-0.5 text-[9px] font-mono text-black">
                  ATS {col.ats}
                </span>
              </motion.div>
              <div className="rounded-xl bg-white/70 h-12 border border-black/5" />
            </motion.div>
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/20 bg-white px-2.5 py-0.5 text-[10px] font-mono uppercase">
            <motion.span
              className="h-1.5 w-1.5 rounded-full bg-[#fa8e66]"
              animate={{ opacity: [1, 0.35, 1] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
            Stage 3/5 · Technical
          </span>
          <span className="text-[10px] font-mono text-black/60">09:42 LEFT</span>
        </div>
        <div className="h-2 w-full rounded-full bg-black/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-black origin-left"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 0.6 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.9, delay: 0.15, ease: EASE_EDITORIAL }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white p-3 border border-black/5">
            <p className="text-[9px] font-mono text-black/50 uppercase">Pace</p>
            <p className="text-lg font-semibold text-black">
              <AnimatedNumber value={138} />
            </p>
          </div>
          <div className="rounded-xl bg-[#e2f298] p-3 border border-black/5">
            <p className="text-[9px] font-mono text-black/50 uppercase">Fillers</p>
            <p className="text-lg font-semibold text-black">
              <AnimatedNumber value={2} />
            </p>
          </div>
          <div className="rounded-xl bg-[#bce6fa] p-3 border border-black/5">
            <p className="text-[9px] font-mono text-black/50 uppercase">Integrity</p>
            <p className="text-lg font-semibold text-black">
              <AnimatedNumber value={95} suffix="%" />
            </p>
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
            <p className="text-4xl font-semibold tracking-tight text-black">
              <AnimatedNumber value={84} suffix="/100" />
            </p>
          </div>
          <motion.span
            initial={{ opacity: 0, scale: 0.7, rotate: -6 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.35 }}
            className="rounded-full bg-[#c4f041] px-2.5 py-1 text-[10px] font-semibold text-black"
          >
            +22 pts
          </motion.span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-2">
          {["TypeScript", "React", "PostgreSQL", "Next.js"].map((k, idx) => (
            <motion.span
              key={k}
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.3, delay: 0.15 + idx * 0.06 }}
              whileHover={{ y: -2 }}
              className="rounded-full bg-[#bce6fa] px-2.5 py-0.5 text-[10px] font-medium text-black"
            >
              {k}
            </motion.span>
          ))}
          {["Kubernetes"].map((k) => (
            <motion.span
              key={k}
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.3, delay: 0.42 }}
              whileHover={{ y: -2 }}
              className="rounded-full bg-[#fa8e66] px-2.5 py-0.5 text-[10px] font-medium text-black"
            >
              {k}
            </motion.span>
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

type MosaicTile = {
  className?: string;
  innerClassName?: string;
  clipPath?: string;
  isEmblem?: boolean;
  hoverRotate?: number;
};

const mosaicTiles: MosaicTile[] = [
  // Row 1
  { className: "bg-[#bce6fa] rounded-br-full", hoverRotate: 6 },
  { className: "bg-[#aac2aa] rounded-full", hoverRotate: -8 },
  { innerClassName: "w-3/4 h-3/4 rotate-45 bg-[#c4f041]", hoverRotate: 12 },
  { className: "bg-[#f0f0f0]", hoverRotate: -4 },
  { className: "bg-[#bce6fa] rounded-tl-full", hoverRotate: 5 },
  { className: "hidden sm:block bg-[#aac2aa]", hoverRotate: -6 },
  { className: "hidden sm:block bg-[#c4f041] rounded-tr-full", hoverRotate: 7 },
  { className: "hidden sm:flex", innerClassName: "w-3/4 h-3/4 rotate-45 bg-[#fa8e66]", hoverRotate: -10 },
  { className: "hidden md:block bg-[#aac2aa] rounded-br-full", hoverRotate: 6 },
  {
    className: "hidden md:block bg-[#9ec3d5]",
    clipPath: "polygon(0 0, 0% 100%, 100% 100%)",
    hoverRotate: -5,
  },
  // Row 2
  { className: "bg-[#f3bd77]", hoverRotate: -6 },
  { className: "bg-[#c4f041]", hoverRotate: 6 },
  { className: "bg-[#fa8e66]", hoverRotate: -5 },
  { className: "bg-[#fa8e66]", hoverRotate: 5 },
  { className: "bg-[#fa8e66] rounded-full", isEmblem: true },
  { className: "hidden sm:block bg-[#bce6fa]", hoverRotate: -7 },
  { className: "hidden sm:block bg-[#aac2aa] rounded-br-full", hoverRotate: 6 },
  { className: "hidden sm:block bg-[#c4f041]", hoverRotate: -6 },
  { className: "hidden md:block bg-[#f3bd77]", hoverRotate: 7 },
  { className: "hidden md:flex", innerClassName: "w-3/4 h-3/4 rotate-45 bg-[#e2f298]", hoverRotate: 14 },
  // Row 3
  { className: "bg-[#aac2aa]", hoverRotate: 5 },
  { innerClassName: "w-3/4 h-3/4 rotate-45 bg-[#e2f298]", hoverRotate: -12 },
  { className: "bg-[#f3bd77] rounded-t-full", hoverRotate: 6 },
  { className: "bg-[#aac2aa]", hoverRotate: -6 },
  { className: "bg-[#f0f0f0]", hoverRotate: 4 },
  { className: "hidden sm:flex", innerClassName: "w-3/4 h-3/4 rotate-45 bg-[#aac2aa]", hoverRotate: 10 },
  { className: "hidden sm:block bg-[#e2f298] rounded-bl-full", hoverRotate: -6 },
  { className: "hidden sm:block bg-[#bce6fa]", hoverRotate: 6 },
  { className: "hidden md:block bg-[#f0f0f0]", hoverRotate: -4 },
  { className: "hidden md:block bg-[#c4f041]", hoverRotate: 8 },
];

function FeatureGlyph({ kind }: { kind: string }) {
  if (kind === "circles") {
    return (
      <div className="flex items-end gap-1 opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:translate-x-1 origin-left">
        <span className="h-11 w-11 rounded-full bg-black/80" />
        <span className="h-11 w-7 rounded-full bg-black/80" />
        <span className="h-11 w-5 rounded-full bg-black/80" />
        <span className="h-11 w-3 rounded-full bg-black/80" />
      </div>
    );
  }
  if (kind === "arc") {
    return (
      <div className="h-12 w-24 rounded-t-full border-[14px] border-b-0 border-black/80 opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6 origin-bottom" />
    );
  }
  if (kind === "bars") {
    return (
      <div className="flex items-end gap-2 opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 origin-bottom-left">
        <span className="h-6 w-5 rounded-sm bg-black/80 transition-transform duration-300 group-hover:scale-y-125 origin-bottom" />
        <span className="h-10 w-5 rounded-sm bg-black/80 transition-transform duration-300 delay-75 group-hover:scale-y-110 origin-bottom" />
        <span className="h-14 w-5 rounded-sm bg-black/80" />
        <span className="h-9 w-5 rounded-sm bg-black/80 transition-transform duration-300 delay-100 group-hover:scale-y-125 origin-bottom" />
      </div>
    );
  }
  if (kind === "star") {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-14 w-14 text-black/80 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:rotate-45 group-hover:scale-110"
        fill="currentColor"
      >
        <rect x="27" y="4" width="10" height="56" rx="2" />
        <rect x="4" y="27" width="56" height="10" rx="2" />
        <rect x="27" y="4" width="10" height="56" rx="2" transform="rotate(45 32 32)" />
        <rect x="27" y="4" width="10" height="56" rx="2" transform="rotate(-45 32 32)" />
      </svg>
    );
  }
  if (kind === "grid") {
    return (
      <div className="grid grid-cols-3 gap-1.5 opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-3 origin-left">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className={`h-5 w-5 ${i % 2 === 0 ? "rounded-full" : "rounded-sm"} bg-black/80`} />
        ))}
      </div>
    );
  }
  return (
    <div className="h-14 w-14 rounded-full border-[12px] border-black/80 opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:border-[#000]" />
  );
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const proPrice = billingCycle === "yearly" ? 24 : 29;

  return (
    <div className="relative min-h-screen bg-[#f0f0f0] text-black selection:bg-[#c4f041] selection:text-black overflow-x-clip">
      <LandingNavbar />

      {/* HERO SECTION */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-28 md:pt-36">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10">
          {/* Masked line-by-line hero headline reveal */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-semibold tracking-[-0.035em] leading-[1.02] text-black max-w-3xl">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.72, ease: EASE_EDITORIAL }}
              >
                One app for
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.72, delay: 0.1, ease: EASE_EDITORIAL }}
              >
                your next offer
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: EASE_EDITORIAL }}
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
                className="inline-flex h-10.5 items-center rounded-full border border-black/25 bg-transparent px-5 text-sm font-medium text-black hover:bg-black hover:text-white active:scale-[0.97] transition-all duration-200"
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
          transition={{ duration: 0.65, delay: 0.26, ease: EASE_EDITORIAL }}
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

            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-0">
              {mosaicTiles.map((tile, idx) => {
                if (tile.isEmblem) {
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 18,
                        delay: 0.35 + (idx % 10) * 0.03,
                      }}
                      whileHover={{ scale: 1.12, rotate: 360 }}
                      className={`aspect-square flex items-center justify-center text-black font-bold text-2xl relative z-10 cursor-pointer ${tile.className ?? ""}`}
                    >
                      <motion.span
                        animate={{ y: [0, -2.5, 0] }}
                        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                        className="font-hand text-3xl leading-none"
                      >
                        A
                      </motion.span>
                    </motion.div>
                  );
                }

                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.42,
                      delay: 0.25 + (idx % 10) * 0.035 + Math.floor(idx / 10) * 0.07,
                      ease: EASE_EDITORIAL,
                    }}
                    whileHover={{
                      scale: 1.07,
                      rotate: tile.hoverRotate ?? 6,
                      zIndex: 10,
                      transition: { type: "spring", stiffness: 360, damping: 20 },
                    }}
                    style={tile.clipPath ? { clipPath: tile.clipPath } : undefined}
                    className={`aspect-square flex items-center justify-center relative ${tile.className ?? ""}`}
                  >
                    {tile.innerClassName && <div className={tile.innerClassName} />}
                  </motion.div>
                );
              })}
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
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
          className="text-center mb-16"
        >
          <p className="font-hand text-2xl text-black/75 mb-2">Why Authin</p>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.03em] leading-[1.02] text-black">
            Everything around
            <br />
            your job hunt, handled
          </h2>
        </motion.div>

        <div className="space-y-8">
          {highlights.map((card, idx) => (
            <motion.div
              key={card.num}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: idx * 0.05, ease: EASE_EDITORIAL }}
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

      {/* FEATURES GRID (Subtle Coral Graph Paper + 3D Perspective Tilt) */}
      <section id="platform" className="loopsii-grid-paper border-t border-b border-black/10 py-24 md:py-32 scroll-mt-20">
        <div className="mx-auto max-w-[1280px] px-5 md:px-10">
          <div className="grid lg:grid-cols-[0.9fr_1.4fr] gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
              className="lg:sticky lg:top-28 space-y-5"
            >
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
            </motion.div>

            <div className="loopsii-perspective grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featureCards.map((fc, i) => (
                <motion.div
                  key={fc.title}
                  initial={{ opacity: 0, y: 24, rotateX: 8 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: i * 0.05, ease: EASE_EDITORIAL }}
                  whileHover={{
                    y: -8,
                    rotateX: 4,
                    rotateY: i % 2 === 0 ? -4 : 4,
                    scale: 1.02,
                    transition: { type: "spring", stiffness: 320, damping: 20 },
                  }}
                  className={`group loopsii-tilt-card ${fc.bg} aspect-[4/4.2] rounded-[20px] p-5 flex flex-col justify-between transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(0,0,0,0.1)]`}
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

      {/* PRICING SECTION (Loopsii Spring Toggle + Split Pastel Sheet) */}
      <section id="pricing" className="loopsii-grid-paper py-24 md:py-32 scroll-mt-20">
        <div className="mx-auto max-w-[1160px] px-5 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
            className="text-center mb-12"
          >
            <p className="font-hand text-2xl text-black/75 mb-2">Pricing</p>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.03em] leading-[1.02] text-black">
              Simple plans.
              <br />
              Core suite free forever.
            </h2>

            {/* Monthly / Yearly spring toggle switch */}
            <div className="mt-8 inline-flex items-center justify-center gap-3 relative">
              <span
                className={`text-sm font-semibold tracking-[-0.02em] transition-colors cursor-pointer ${
                  billingCycle === "monthly" ? "text-black" : "text-black/45"
                }`}
                onClick={() => setBillingCycle("monthly")}
              >
                Monthly
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={billingCycle === "yearly"}
                aria-label="Toggle yearly billing"
                onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
                className={`relative flex h-8 w-14 items-center rounded-full border border-black/20 p-1 transition-colors cursor-pointer ${
                  billingCycle === "yearly" ? "bg-[#c4f041]" : "bg-white"
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className={`h-6 w-6 rounded-full bg-black shadow-sm ${
                    billingCycle === "yearly" ? "ml-auto" : ""
                  }`}
                />
              </button>
              <span
                className={`text-sm font-semibold tracking-[-0.02em] transition-colors cursor-pointer ${
                  billingCycle === "yearly" ? "text-black" : "text-black/45"
                }`}
                onClick={() => setBillingCycle("yearly")}
              >
                Yearly
              </span>
              <motion.span
                initial={false}
                animate={{
                  scale: billingCycle === "yearly" ? 1.08 : 1,
                  rotate: billingCycle === "yearly" ? -4 : -8,
                }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                className="font-hand text-xl text-black/80 bg-[#e2f298] px-2.5 py-0.5 rounded-full border border-black/10 ml-1"
              >
                Save 17%
              </motion.span>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Starter Plan */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
              className="space-y-3"
            >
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
                className="group flex h-13 w-full items-center justify-between rounded-[16px] bg-black px-7 text-sm font-semibold text-white hover:bg-[#1e1e1e] active:scale-[0.99] transition-all"
              >
                <span>Start free forever</span>
                <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>

            {/* Pro Plan */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_EDITORIAL }}
              className="space-y-3"
            >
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
                  <div className="mt-8 flex items-baseline">
                    <div className="relative h-[4.75rem] overflow-hidden inline-flex items-baseline">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={proPrice}
                          initial={{ y: billingCycle === "yearly" ? 36 : -36, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: billingCycle === "yearly" ? -36 : 36, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 320, damping: 26 }}
                          className="inline-block text-7xl font-semibold tracking-[-0.05em] text-black tabular-nums leading-none"
                        >
                          ${proPrice}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <span className="text-sm font-medium text-black/70 ml-1"> / month</span>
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
                className="group flex h-13 w-full items-center justify-between rounded-[16px] bg-black px-7 text-sm font-semibold text-white hover:bg-[#1e1e1e] active:scale-[0.99] transition-all"
              >
                <span>Unlock Live AI Interviewer</span>
                <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="mx-auto max-w-[920px] px-5 md:px-10 py-24 md:py-28 scroll-mt-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
          className="text-center mb-12"
        >
          <p className="font-hand text-2xl text-black/75 mb-2">FAQ</p>
          <h2 className="text-4xl md:text-5xl font-medium tracking-[-0.03em] text-black">
            Questions, answered.
          </h2>
        </motion.div>

        <div className="rounded-[28px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 divide-y divide-black/12 overflow-hidden">
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="flex w-full items-center justify-between px-7 py-6 text-left hover:bg-[#f7f7f5] transition-colors cursor-pointer"
                >
                  <span className="text-lg md:text-xl font-semibold tracking-[-0.02em] text-black pr-4">
                    {faq.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className={`shrink-0 ${isOpen ? "text-black" : "text-black/60"}`}
                  >
                    <ChevronDown size={20} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.34, ease: EASE_EDITORIAL }}
                      className="overflow-hidden"
                    >
                      <p className="px-7 pb-6 text-sm md:text-base text-black/65 leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* OUTRO & FOOTER */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-10 pt-10 pb-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          className="rounded-[36px] bg-white p-10 md:p-20 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
        >
          <p className="font-hand text-2xl text-black/65 mb-4">Your next move</p>
          <h2 className="text-5xl sm:text-6xl md:text-8xl font-semibold tracking-[-0.035em] leading-[0.98] text-black">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: "100%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              >
                Ready to land
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: "100%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: 0.1, ease: EASE_EDITORIAL }}
              >
                the offer?
              </motion.span>
            </span>
          </h2>
          <div className="mt-10 flex justify-center">
            <LoopsiiButton href="/login" size="lg">
              Sign up for free
            </LoopsiiButton>
          </div>
        </motion.div>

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

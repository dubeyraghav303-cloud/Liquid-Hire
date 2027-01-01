import { createSupabaseServerClient } from "@/utils/supabase/server";
import { Activity, ArrowLeft, CheckCircle2, Play, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { SpeechMetrics } from "@/lib/speechAnalytics";

type QuestionFeedback = {
  score: number;
  feedback: string;
  question: string;
  user_answer: string;
  ideal_answer: string;
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/report/${id}`)}`);
  }

  const { data: interview } = await supabase
    .from("interviews")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!interview) {
    return notFound();
  }

  const report = Array.isArray(interview.json_report)
    ? (interview.json_report as QuestionFeedback[])
    : [];
  const score = interview.score ?? 0;
  const metrics = (interview.metrics_json || null) as SpeechMetrics | null;
  const hasMetrics = Boolean(metrics && typeof metrics.integrityScore === "number");
  const topFillers =
    hasMetrics && metrics?.fillerBreakdown
      ? Object.entries(metrics.fillerBreakdown)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
      : [];

  const getScoreBg = (s: number) => {
    if (s >= 70) return "bg-[#c4f041] text-black";
    if (s >= 40) return "bg-[#f3bd77] text-black";
    return "bg-[#fa8e66] text-black";
  };

  const retryHref = `/interview/${crypto.randomUUID()}?role=${encodeURIComponent(
    interview.job_role || "Software Engineer"
  )}`;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to dashboard
        </Link>
        <Link
          href={retryHref}
          className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
        >
          <Play size={13} /> Practice this role again
        </Link>
      </div>

      {/* Header Split Card */}
      <div className="grid md:grid-cols-[1.4fr_0.6fr] overflow-hidden rounded-[32px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
        <div className="p-8 md:p-11 flex flex-col justify-center">
          <p className="font-hand text-2xl text-black/65 leading-none mb-2">Post-mortem</p>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-black leading-tight">
            {interview.job_role}
          </h1>
          <p className="mt-3 text-xs font-mono uppercase text-black/50">
            {new Date(interview.created_at).toLocaleDateString()} at{" "}
            {new Date(interview.created_at).toLocaleTimeString()}
          </p>
          <p className="mt-6 text-sm md:text-base text-black/75 leading-relaxed border-l-2 border-black/20 pl-4">
            {interview.summary}
          </p>
        </div>

        <div className={`${getScoreBg(score)} p-10 flex flex-col items-center justify-center`}>
          <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-black/70 mb-2">
            Overall score
          </span>
          <span className="text-8xl font-semibold tracking-[-0.05em] leading-none">{score}</span>
          <span className="text-xs font-mono text-black/65 mt-2">/ 100</span>
        </div>
      </div>

      {/* Delivery & Integrity Telemetry */}
      {hasMetrics && metrics && (
        <div className="rounded-[28px] bg-white p-7 md:p-8 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/10">
            <div className="flex items-center gap-2.5">
              <Activity size={18} className="text-black" />
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
                Delivery &amp; integrity telemetry
              </h2>
            </div>
            {metrics.stageReached && (
              <span className="rounded-full border border-black/15 bg-[#f7f7f5] px-3 py-1 text-[10px] font-mono uppercase text-black/70">
                Stage reached: {metrics.stageReached}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-[20px] bg-[#f7f7f5] p-5">
              <p className="text-[10px] font-mono uppercase text-black/55">Speaking pace</p>
              <p className="text-3xl font-semibold tracking-tight text-black mt-1">
                {metrics.wpm} <span className="text-xs font-normal text-black/55">WPM</span>
              </p>
            </div>
            <div className="rounded-[20px] bg-[#e2f298] p-5">
              <p className="text-[10px] font-mono uppercase text-black/60">Filler words</p>
              <p className="text-3xl font-semibold tracking-tight text-black mt-1">
                {metrics.fillerWordCount}
              </p>
            </div>
            <div className="rounded-[20px] bg-[#bce6fa] p-5">
              <p className="text-[10px] font-mono uppercase text-black/60 flex items-center gap-1">
                <ShieldCheck size={12} /> Integrity
              </p>
              <p className="text-3xl font-semibold tracking-tight text-black mt-1">
                {metrics.integrityScore}%
              </p>
            </div>
            <div className="rounded-[20px] bg-[#f7f7f5] p-5">
              <p className="text-[10px] font-mono uppercase text-black/55">Avg answer</p>
              <p className="text-3xl font-semibold tracking-tight text-black mt-1">
                {metrics.avgWordsPerAnswer}{" "}
                <span className="text-xs font-normal text-black/55">words</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/10">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-black/15 px-3 py-1 text-[10px] font-mono uppercase text-black/70">
                Tab switches: {metrics.tabSwitches}
              </span>
              <span className="rounded-full border border-black/15 px-3 py-1 text-[10px] font-mono uppercase text-black/70">
                Proctor flags: {metrics.proctorFlags}
              </span>
            </div>

            {topFillers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase text-black/50 mr-1">
                  Top fillers:
                </span>
                {topFillers.map(([word, count]) => (
                  <span
                    key={word}
                    className="rounded-full bg-[#fa8e66] px-2.5 py-0.5 text-[10px] font-mono text-black"
                  >
                    &ldquo;{word}&rdquo; ×{count}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Question Breakdown */}
      <div className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-black">
            Detailed breakdown
          </h2>
          <span className="font-hand text-xl text-black/55">{report.length} questions</span>
        </div>

        {report.length === 0 ? (
          <div className="rounded-[28px] bg-white p-12 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
            <p className="text-base font-semibold text-black">No detailed feedback available.</p>
            <p className="text-sm text-black/55 mt-1">
              The interview may have ended before answers were recorded.
            </p>
          </div>
        ) : (
          report.map((item, index) => (
            <div
              key={index}
              className="rounded-[28px] bg-white overflow-hidden shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-7 border-b border-black/10">
                <div>
                  <span className="font-hand text-lg text-black/60">Question {index + 1}</span>
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-black mt-1">
                    {item.question}
                  </h3>
                </div>
                <span
                  className={`shrink-0 inline-flex h-12 px-4 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${getScoreBg(
                    item.score * 10
                  )}`}
                >
                  {item.score}/10
                </span>
              </div>

              <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-black/10">
                <div className="p-7 space-y-5">
                  <div>
                    <p className="text-[10px] font-mono uppercase text-black/50 mb-2">
                      Your answer
                    </p>
                    <p className="text-sm text-black/80 leading-relaxed">
                      &ldquo;{item.user_answer}&rdquo;
                    </p>
                  </div>
                  <div className="rounded-[18px] bg-[#f7f7f5] p-4">
                    <p className="text-[10px] font-mono uppercase text-black/50 mb-1.5">
                      Analysis
                    </p>
                    <p className="text-xs text-black/75 leading-relaxed">{item.feedback}</p>
                  </div>
                </div>

                <div className="p-7">
                  <div className="rounded-[20px] bg-[#e2f298] p-5 h-full">
                    <p className="text-[10px] font-mono uppercase text-black/65 flex items-center gap-1.5 mb-2">
                      <CheckCircle2 size={13} /> Ideal answer
                    </p>
                    <p className="text-sm text-black/85 leading-relaxed">{item.ideal_answer}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Flame,
  Kanban,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getPlanLimits, hasAiInterviewAccess } from "@/lib/quotas";
import LoopsiiButton from "@/components/LoopsiiButton";
import AnimatedNumber from "@/components/motion/AnimatedNumber";
import BauhausLoader from "@/components/motion/BauhausLoader";

const InterviewItem = ({
  id,
  date,
  role,
  score,
}: {
  id: string;
  date: string;
  role: string;
  score?: number;
}) => {
  const getScoreStyle = (s: number) => {
    if (s >= 70) return "bg-[#c4f041] text-black";
    if (s >= 40) return "bg-[#f3bd77] text-black";
    return "bg-[#fa8e66] text-black";
  };

  return (
    <Link
      href={`/report/${id}`}
      className="group flex items-center justify-between py-3.5 border-b border-black/10 last:border-b-0 hover:bg-[#f7f7f5] px-2 -mx-2 rounded-xl transition-all hover:translate-x-0.5"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-black truncate">
          {role || "General Interview"}
        </p>
        <p className="text-[11px] font-mono text-black/55 mt-0.5">
          {new Date(date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        {score !== undefined && score !== null && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-medium ${getScoreStyle(
              score
            )}`}
          >
            {score}/100
          </span>
        )}
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-black/70 group-hover:bg-black group-hover:text-white group-hover:border-black transition-colors">
          <ArrowUpRight size={13} />
        </span>
      </div>
    </Link>
  );
};

type InterviewRow = {
  id: string;
  created_at: string;
  job_role: string;
  score: number;
};

type RoastRow = {
  burn_score: number;
  roast_json?: { weak_points?: string[] };
  created_at: string;
};

type ApplicationSummary = {
  status: string;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [profile, setProfile] = useState<{
    full_name: string;
    target_role: string;
    avatar_url: string;
    completion: number;
    plan_tier: string;
  }>({
    full_name: "User",
    target_role: "Candidate",
    avatar_url: "",
    completion: 0,
    plan_tier: "starter",
  });

  const [interviews, setInterviews] = useState<InterviewRow[]>([]);
  const [totalInterviews, setTotalInterviews] = useState(0);
  const [showAllInterviews, setShowAllInterviews] = useState(false);
  const [chartData, setChartData] = useState<Array<Record<string, string | number>>>([]);
  const [roleKeys, setRoleKeys] = useState<string[]>([]);
  const [weeklyInterviewsUsed, setWeeklyInterviewsUsed] = useState(0);
  const [monthlyTailorsUsed, setMonthlyTailorsUsed] = useState(0);
  const [activeAppsCount, setActiveAppsCount] = useState(0);
  const [latestWeakPoints, setLatestWeakPoints] = useState<string[]>([]);
  const [weakestRole, setWeakestRole] = useState<string | null>(null);
  const [weakestScore, setWeakestScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const COLORS = ["#c4f041", "#fa8e66", "#9ec3d5", "#aac2aa", "#f3bd77", "#c2afff"];

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        const checkFields = [
          "full_name",
          "date_of_birth",
          "phone_number",
          "degree",
          "stream",
          "year_of_graduation",
          "college",
          "resume_text",
        ];
        const filled = checkFields.filter((f) => Boolean(profileData[f])).length;
        const completionPercentage = Math.round((filled / checkFields.length) * 100);

        setProfile({
          full_name: profileData.full_name || "User",
          target_role: profileData.target_role || "Candidate",
          avatar_url: profileData.avatar_url || "",
          completion: completionPercentage,
          plan_tier: profileData.plan_tier || "starter",
        });
      }

      const { data: allInterviews } = await supabase
        .from("interviews")
        .select("id, created_at, job_role, score")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

      if (allInterviews) {
        setTotalInterviews(allInterviews.length);
        setInterviews([...allInterviews].reverse());
        setWeeklyInterviewsUsed(
          allInterviews.filter((iv) => new Date(iv.created_at).getTime() >= weekAgo).length
        );

        const scored = allInterviews.filter((iv) => typeof iv.score === "number");
        if (scored.length > 0) {
          const lowest = scored.reduce((min, cur) => (cur.score < min.score ? cur : min));
          setWeakestRole(lowest.job_role || "Software Engineer");
          setWeakestScore(lowest.score);
        }

        const interviewsByRole: Record<string, InterviewRow[]> = {};
        allInterviews.forEach((iv) => {
          const role = iv.job_role || "General";
          if (!interviewsByRole[role]) interviewsByRole[role] = [];
          interviewsByRole[role].push(iv);
        });

        const maxAttempts = 5;
        const normalizedData: Array<Record<string, string | number>> = [];
        for (let i = 0; i < maxAttempts; i++) {
          normalizedData.push({ index: `#${i + 1}`, attemptNum: i + 1 });
        }

        const rolesFound: string[] = [];
        Object.keys(interviewsByRole).forEach((role) => {
          rolesFound.push(role);
          const roleIvs = interviewsByRole[role];
          const last5 = roleIvs.slice(-maxAttempts);
          last5.forEach((iv, idx) => {
            normalizedData[idx][role] = iv.score || 0;
          });
        });

        setRoleKeys(rolesFound);
        setChartData(normalizedData);
      }

      try {
        const { data: roasts } = await supabase
          .from("roasts")
          .select("burn_score, roast_json, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1);

        if (roasts && roasts[0]) {
          const latest = roasts[0] as RoastRow;
          setLatestWeakPoints((latest.roast_json?.weak_points ?? []).slice(0, 3));
        }
      } catch {
        // ignore
      }

      try {
        const { data: apps } = await supabase
          .from("applications")
          .select("status, created_at")
          .eq("user_id", user.id);

        if (apps) {
          const typedApps = apps as ApplicationSummary[];
          setActiveAppsCount(
            typedApps.filter((a) => !["rejected", "offer"].includes((a.status || "").toLowerCase()))
              .length
          );
          setMonthlyTailorsUsed(
            typedApps.filter(
              (a) => a.status === "tailored" && new Date(a.created_at).getTime() >= monthAgo
            ).length
          );
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [supabase]);

  const circumference = 2 * Math.PI * 46;
  const progress = (profile.completion / 100) * circumference;
  const planLimits = getPlanLimits(profile.plan_tier);
  const aiAccess = hasAiInterviewAccess(profile.plan_tier, totalInterviews);

  const startProctoredInterview = (role?: string) => {
    const interviewId = crypto.randomUUID();
    const qs = role ? `?role=${encodeURIComponent(role)}` : "";
    router.push(`/interview/${interviewId}${qs}`);
  };

  const drillRole = weakestRole || profile.target_role || "Software Engineer";
  const visibleInterviews = showAllInterviews ? interviews : interviews.slice(0, 6);

  if (loading) {
    return (
      <div className="flex h-[55vh] items-center justify-center">
        <div className="rounded-[28px] bg-white px-10 py-8 shadow-[0_4px_35px_rgba(0,0,0,0.05)] border border-black/5">
          <BauhausLoader label="Loading dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/12">
        <div>
          <p className="font-hand text-2xl text-black/70 leading-none mb-1">Overview</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-black">
            Welcome back, {profile.full_name.split(" ")[0]}
          </h1>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-black/20 bg-white px-4 py-1.5 text-xs font-mono uppercase tracking-[0.06em] text-black/70">
          <span className="h-2 w-2 rounded-full bg-[#c4f041] ring-1 ring-black/20" />
          Live stats
        </span>
      </div>

      {/* Top 3 Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-[28px] bg-[#bce6fa] p-7 flex flex-col justify-between min-h-[200px] shadow-[0_4px_45px_rgba(0,0,0,0.04)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-[0.06em] text-black/65">
              Interviews completed
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-black">
              <Award size={17} strokeWidth={2} />
            </span>
          </div>
          <div className="mt-6">
            <p className="text-6xl font-semibold tracking-[-0.04em] text-black leading-none">
              <AnimatedNumber value={totalInterviews} />
            </p>
            <p className="mt-2 text-xs font-medium text-black/65">
              Structured 5-stage practice sessions
            </p>
          </div>
        </motion.div>

        <Link
          href="/settings"
          className="group rounded-[28px] bg-white p-7 flex flex-col justify-between min-h-[200px] shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.07)] transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-[0.06em] text-black/60">
              Profile completion
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f7f5] text-black group-hover:bg-[#c4f041] transition-colors">
              <Sparkles size={17} strokeWidth={2} />
            </span>
          </div>
          <div className="flex items-end justify-between mt-4">
            <div>
              <p className="text-5xl font-semibold tracking-[-0.04em] text-black leading-none">
                <AnimatedNumber value={profile.completion} suffix="%" />
              </p>
              <p className="mt-2 text-xs font-medium text-black/60">
                Improves ATS &amp; tailoring quality
              </p>
            </div>
            <div className="relative h-20 w-20 shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r="46" stroke="rgba(0,0,0,0.08)" strokeWidth="8" fill="none" />
                <motion.circle
                  cx="56"
                  cy="56"
                  r="46"
                  stroke="#000000"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: circumference - progress }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>
          </div>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="rounded-[28px] bg-[#e2f298] p-7 flex flex-col justify-between gap-4 min-h-[200px] shadow-[0_4px_45px_rgba(0,0,0,0.04)]"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/25 bg-white/60 px-2.5 py-0.5 text-[10px] font-mono uppercase text-black">
              Plan · {planLimits.label}
            </span>
            <ShieldCheck size={18} className="text-black/75" />
          </div>

          <div className="space-y-1.5 text-xs font-medium text-black/85">
            <div className="flex justify-between">
              <span className="text-black/60">Core suite</span>
              <span className="font-semibold text-black">Free unlimited</span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/60">AI interviewer</span>
              <span className="font-semibold text-black">
                {aiAccess.mode === "ai_pro"
                  ? "Unlimited"
                  : aiAccess.mode === "ai_trial"
                    ? `${aiAccess.trialRemaining} free trial`
                    : "Trial used"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/60">Activity</span>
              <span className="font-mono text-[11px]">
                {weeklyInterviewsUsed} mocks · {monthlyTailorsUsed} tailors
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {aiAccess.mode === "deterministic_free" && (
              <button
                type="button"
                onClick={() => router.push("/settings#billing")}
                className="flex-1 rounded-full bg-black px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#1e1e1e] transition-colors cursor-pointer"
              >
                Unlock Pro AI
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/applications")}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-black/25 bg-white/80 px-3 py-2 text-[11px] font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <Kanban size={13} /> {activeAppsCount} active
            </button>
          </div>
        </motion.div>
      </div>

      {/* Targeted Drill Plan Banner */}
      <div className="rounded-[32px] bg-[#c4f041] p-7 md:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_4px_45px_rgba(0,0,0,0.04)]">
        <div className="space-y-3 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/25 bg-white/50 px-3 py-1 text-[10px] font-mono uppercase text-black">
            <Target size={12} /> Targeted drill plan
          </span>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-black">
            {weakestRole
              ? `Sharpen your ${weakestRole} round (${weakestScore}/100)`
              : `Ready to drill: ${drillRole}`}
          </h2>
          {latestWeakPoints.length > 0 ? (
            <ul className="space-y-1.5 text-sm font-medium text-black/80">
              {latestWeakPoints.map((wp, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="loopsii-bullet mt-2" />
                  <span>{wp}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm font-medium text-black/75 max-w-2xl">
              Run a structured 5-stage mock interview or roast your resume to surface
              personalized focus items here.
            </p>
          )}
        </div>
        <div className="shrink-0">
          <LoopsiiButton onClick={() => startProctoredInterview(drillRole)} size="lg">
            Drill now
          </LoopsiiButton>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Actions */}
          <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
                Quick actions
              </h2>
              <span className="font-hand text-lg text-black/55">Your toolkit</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Mock interview",
                  desc: "5-stage structured & proctored",
                  icon: Play,
                  bg: "bg-[#fa8e66]",
                  action: () => startProctoredInterview(),
                },
                {
                  title: "Find roles",
                  desc: "Search & bookmark openings",
                  icon: Briefcase,
                  bg: "bg-[#bce6fa]",
                  action: () => router.push("/jobs"),
                },
                {
                  title: "App tracker",
                  desc: "Kanban CRM & notes",
                  icon: Kanban,
                  bg: "bg-[#e2f298]",
                  action: () => router.push("/applications"),
                },
                {
                  title: "Resume roast",
                  desc: "ATS audit & score diffs",
                  icon: Flame,
                  bg: "bg-[#f3bd77]",
                  action: () => router.push("/roast"),
                },
              ].map((tile, idx) => (
                <motion.button
                  key={tile.title}
                  type="button"
                  onClick={tile.action}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: 0.08 + idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -4, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className={`${tile.bg} group rounded-[20px] p-5 text-left flex items-center gap-4 hover:shadow-[0_10px_28px_rgba(0,0,0,0.07)] transition-shadow cursor-pointer`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/80 text-black transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-8">
                    <tile.icon size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-base font-semibold tracking-[-0.02em] text-black">
                      {tile.title}
                    </p>
                    <p className="text-xs font-medium text-black/65">{tile.desc}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Performance Trends Chart */}
          <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
                Performance trends
              </h2>
              <span className="text-xs font-mono text-black/50 uppercase">Last 5 attempts</span>
            </div>
            <div className="h-72 w-full rounded-[20px] bg-[#f7f7f5] p-4 border border-black/5">
              {roleKeys.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Sparkles size={28} className="mb-3 text-black/40" />
                  <p className="text-sm font-semibold text-black">No interview data yet</p>
                  <p className="text-xs text-black/55 mt-1">
                    Complete your first mock interview to see score trends.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ left: -24, right: 10, top: 10, bottom: 0 }}>
                    <defs>
                      {roleKeys.map((role, idx) => (
                        <linearGradient
                          key={role}
                          id={`colorIdx${idx}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor={COLORS[idx % COLORS.length]} stopOpacity={0.65} />
                          <stop offset="100%" stopColor={COLORS[idx % COLORS.length]} stopOpacity={0.05} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.08)" />
                    <XAxis
                      dataKey="index"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#6b6b6b", fontSize: 11, fontWeight: 500 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#6b6b6b", fontSize: 11, fontWeight: 500 }}
                      domain={[0, 100]}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "14px",
                        border: "1px solid rgba(0,0,0,0.1)",
                        backgroundColor: "#ffffff",
                        boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
                        fontSize: "12px",
                        fontWeight: 600,
                      }}
                    />
                    {roleKeys.map((role, idx) => (
                      <Area
                        key={role}
                        type="monotone"
                        dataKey={role}
                        stroke={idx === 0 ? "#000000" : COLORS[idx % COLORS.length]}
                        fill={`url(#colorIdx${idx})`}
                        strokeWidth={2}
                        name={role}
                        connectNulls
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Recent Battles */}
        <div className="lg:col-span-4">
          <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 h-full flex flex-col">
            <div className="flex items-baseline justify-between mb-4 pb-4 border-b border-black/10">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
                Recent sessions
              </h2>
              <span className="font-hand text-lg text-black/55">{interviews.length} total</span>
            </div>

            <div className="flex-1 overflow-y-auto">
              {interviews.length === 0 ? (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center px-4">
                  <Play size={28} className="mb-3 text-black/35" />
                  <p className="text-sm font-semibold text-black">No history yet</p>
                  <p className="text-xs text-black/55 mt-1">
                    Take your first interview to see reports here.
                  </p>
                </div>
              ) : (
                visibleInterviews.map((iv) => (
                  <InterviewItem
                    key={iv.id}
                    id={iv.id}
                    date={iv.created_at}
                    role={iv.job_role}
                    score={iv.score}
                  />
                ))
              )}
            </div>

            {interviews.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllInterviews((prev) => !prev)}
                className="mt-5 w-full rounded-full border border-black/20 bg-white py-2.5 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                {showAllInterviews ? "Show less" : `View all history (${interviews.length})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

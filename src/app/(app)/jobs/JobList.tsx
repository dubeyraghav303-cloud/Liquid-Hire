"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import TailorButton from "@/components/TailorButton";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { toSafeHttpUrl } from "@/lib/url";

type Job = {
  id?: string | number;
  title: string;
  company?: string;
  location?: string;
  source: "internal" | "external";
  url?: string;
  description?: string;
  snippet?: string;
};

export default function JobList({
  jobs,
  query,
  location,
}: {
  jobs: Job[];
  query: string;
  location: string;
}) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const hydrateSaved = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;
      const { data } = await supabase
        .from("applications")
        .select("job_id, job_title")
        .eq("user_id", user.id);
      if (data && active) {
        const next = new Set<string>();
        data.forEach((row) => {
          if (row.job_id) next.add(String(row.job_id));
          if (row.job_title) next.add(String(row.job_title));
        });
        setSavedIds(next);
      }
    };
    void hydrateSaved();
    return () => {
      active = false;
    };
  }, [supabase]);

  const handleSaveJob = async (job: Job) => {
    setSaveError(null);
    const jobIdKey = String(job.id ?? job.title);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase.from("applications").insert({
        user_id: user.id,
        job_id: jobIdKey,
        job_title: job.title,
        company: job.company ?? "Unknown Company",
        location: job.location ?? "Remote",
        job_url: toSafeHttpUrl(job.url),
        status: "saved",
      });
      if (error) {
        setSaveError("Could not save job right now. Please try again.");
        return;
      }
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.add(jobIdKey);
        return next;
      });
    } catch (err) {
      console.error("Save job failed:", err);
      setSaveError("Could not save job right now. Please try again.");
    }
  };

  if (jobs.length === 0) {
    if (!query.trim()) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[28px] bg-white p-14 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
        >
          <p className="font-hand text-2xl text-black/65 mb-1">Start exploring</p>
          <p className="text-lg font-semibold text-black">
            Search by role or skill above to discover live openings
          </p>
          <p className="text-sm text-black/60 mt-2">
            Example: &ldquo;Frontend Engineer&rdquo;, &ldquo;React&rdquo;, or &ldquo;Backend Python&rdquo;.
          </p>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] bg-white p-14 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
      >
        <p className="text-lg font-semibold text-black">
          No jobs found for &ldquo;{query}&rdquo; in &ldquo;{location || "Remote"}&rdquo;
        </p>
        <p className="text-sm text-black/60 mt-2">
          Try broadening your keywords or changing the location filter.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {saveError && (
        <div className="rounded-[18px] bg-[#fa8e66] px-5 py-3 text-xs font-semibold text-black">
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {jobs.map((job, index) => {
          const previewText = job.snippet || job.description;
          const jobIdKey = String(job.id ?? job.title);
          const key = `${job.source}-${jobIdKey}-${index}`;
          const isSaved = savedIds.has(jobIdKey) || savedIds.has(job.title);
          const safeUrl = toSafeHttpUrl(job.url);

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
              className="flex flex-col justify-between rounded-[24px] bg-white p-7 shadow-[0_4px_35px_rgba(0,0,0,0.04)] border border-black/5 hover:-translate-y-1 transition-transform"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    {job.source === "internal" ? (
                      <Link href={`/jobs/${job.id}`} className="block">
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-black hover:underline line-clamp-2">
                          {job.title}
                        </h3>
                      </Link>
                    ) : safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-black hover:underline line-clamp-2">
                          {job.title}
                        </h3>
                      </a>
                    ) : (
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-black line-clamp-2">
                        {job.title}
                      </h3>
                    )}
                    <p className="text-xs font-medium text-black/65 mt-1">
                      {job.company ?? "Unknown Company"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-mono uppercase ${
                      job.source === "internal"
                        ? "bg-[#bce6fa] text-black"
                        : "bg-[#f3bd77] text-black"
                    }`}
                  >
                    {job.location ?? "Remote"}
                  </span>
                </div>
                {previewText && (
                  <p className="mt-4 text-xs text-black/65 line-clamp-3 leading-relaxed">
                    {previewText}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between border-t border-black/10 pt-5 mt-6 gap-3">
                <span className="text-[10px] font-mono uppercase text-black/60">
                  {job.source === "internal" ? "Featured" : "Job board"}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveJob(job)}
                    disabled={isSaved}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      isSaved
                        ? "border-transparent bg-[#bce6fa] text-black cursor-default"
                        : "border-black/20 bg-white text-black hover:bg-black hover:text-white cursor-pointer"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check size={13} /> Saved
                      </>
                    ) : (
                      <>
                        <Bookmark size={13} /> Save
                      </>
                    )}
                  </button>

                  <TailorButton job={job} />

                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
                    >
                      Apply
                    </a>
                  ) : (
                    <span className="rounded-full bg-[#f0f0f0] px-4 py-2 text-xs font-medium text-black/55">
                      No link
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

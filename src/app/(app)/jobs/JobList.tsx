"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import TailorButton from "@/components/TailorButton";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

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
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());

  const handleSaveJob = async (job: Job, key: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase.from("applications").insert({
        user_id: user.id,
        job_id: String(job.id ?? job.title),
        job_title: job.title,
        company: job.company ?? "Unknown Company",
        location: job.location ?? "Remote",
        job_url: job.url ?? null,
        status: "saved",
      });
      if (!error) {
        setSavedKeys((prev) => {
          const next = new Set(prev);
          next.add(key);
          return next;
        });
      }
    } catch (err) {
      console.error("Save job failed:", err);
    }
  };

  if (jobs.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] bg-white p-14 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
      >
        <p className="text-lg font-semibold text-black">
          No jobs found for &ldquo;{query || "your search"}&rdquo; in &ldquo;{location || "Remote"}&rdquo;
        </p>
        <p className="text-sm text-black/55 mt-2">
          Try broadening your keywords or changing the location filter.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {jobs.map((job, index) => {
        const previewText = job.snippet || job.description;
        const key = `${job.source}-${job.id ?? job.title}-${index}`;
        const isSaved = savedKeys.has(key);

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
                  <Link href={job.source === "internal" ? `/jobs/${job.id}` : "#"} className="block">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-black hover:underline line-clamp-2">
                      {job.title}
                    </h3>
                  </Link>
                  <p className="text-xs font-medium text-black/60 mt-1">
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
              <span className="text-[10px] font-mono uppercase text-black/45">
                {job.source}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSaveJob(job, key)}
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

                {job.url ? (
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
                  >
                    Apply
                  </a>
                ) : (
                  <button
                    disabled
                    className="rounded-full bg-[#f0f0f0] px-4 py-2 text-xs font-medium text-black/35 cursor-not-allowed"
                  >
                    Soon
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

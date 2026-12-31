import { createSupabaseServerClient } from "@/utils/supabase/server";
import { ArrowLeft, Briefcase, Building2, MapPin, Wand2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: job, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !job) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
      >
        <ArrowLeft size={14} /> Back to jobs
      </Link>

      <div className="rounded-[32px] bg-white p-8 md:p-11 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-black/10 pb-8">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-[#bce6fa] px-3 py-1 text-[10px] font-mono uppercase text-black">
              Internal role
            </span>
            <h1 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-black leading-tight">
              {job.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-black/75 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e2f298] px-3 py-1">
                <Building2 size={13} /> {job.company}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f7f5] px-3 py-1 border border-black/10">
                <MapPin size={13} /> {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f7f5] px-3 py-1 border border-black/10">
                <Briefcase size={13} /> {job.type || "Full-time"}
              </span>
            </div>
          </div>

          <Link
            href={`/jobs/${id}/tailor`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors shrink-0"
          >
            <Wand2 size={16} /> Tailor resume
          </Link>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-black mb-4">Description</h2>
          <div className="rounded-[20px] bg-[#f7f7f5] p-6 text-sm text-black/80 whitespace-pre-wrap leading-relaxed">
            {job.description}
          </div>
        </div>
      </div>
    </div>
  );
}

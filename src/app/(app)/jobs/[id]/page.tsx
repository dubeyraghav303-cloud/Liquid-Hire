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
        <div className="min-h-[calc(100vh-80px)] bg-[#FFFBED] py-8 px-4 md:px-8 selection:bg-[#FF3366] selection:text-white">
            <div className="max-w-4xl mx-auto space-y-8">
                <Link
                    href="/jobs"
                    className="inline-flex items-center gap-2 border-4 border-black bg-white px-4 py-2 text-sm font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                    <ArrowLeft size={16} strokeWidth={3} />
                    BACK TO JOBS
                </Link>

                <div className="border-8 border-black bg-white p-8 md:p-10 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b-8 border-black pb-8">
                        <div className="space-y-4">
                            <span className="inline-block border-4 border-black bg-[#00E5FF] px-3 py-1 text-xs font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                INTERNAL ROLE
                            </span>
                            <h1 className="text-4xl md:text-5xl font-black text-black uppercase tracking-tighter leading-none">
                                {job.title}
                            </h1>
                            <div className="flex flex-wrap items-center gap-3 text-sm font-bold uppercase text-black">
                                <span className="inline-flex items-center gap-1.5 border-2 border-black bg-[#EAFF00] px-3 py-1">
                                    <Building2 size={16} strokeWidth={3} />
                                    {job.company}
                                </span>
                                <span className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-3 py-1">
                                    <MapPin size={16} strokeWidth={3} />
                                    {job.location}
                                </span>
                                <span className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-3 py-1">
                                    <Briefcase size={16} strokeWidth={3} />
                                    {job.type || "Full-time"}
                                </span>
                            </div>
                        </div>

                        <Link
                            href={`/jobs/${id}/tailor`}
                            className="flex items-center justify-center gap-2 border-4 border-black bg-[#FF3366] text-white px-6 py-4 text-lg font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all shrink-0"
                        >
                            <Wand2 size={20} strokeWidth={3} />
                            TAILOR RESUME
                        </Link>
                    </div>

                    <div className="mt-8">
                        <h2 className="text-2xl font-black uppercase text-black mb-4">
                            DESCRIPTION
                        </h2>
                        <div className="border-4 border-black bg-[#FFFBED] p-6 text-base font-bold text-black/90 whitespace-pre-wrap leading-relaxed shadow-inner">
                            {job.description}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

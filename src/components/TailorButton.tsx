"use client";

import { Wand2 } from "lucide-react";
import { useRouter } from "next/navigation";

type TailorJob = {
  id?: string | number;
  title: string;
  company?: string;
  location?: string;
  source: "internal" | "external";
  url?: string;
  description?: string;
  snippet?: string;
};

export default function TailorButton({ job }: { job: TailorJob }) {
  const router = useRouter();

  const handleTailorClick = () => {
    if (job.source === "external") {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("temp_tailor_job", JSON.stringify(job));
      }
      router.push(`/jobs/external/tailor`);
    } else {
      router.push(`/jobs/${job.id}/tailor`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleTailorClick}
      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-black hover:text-white cursor-pointer"
    >
      <Wand2 size={14} strokeWidth={2.2} />
      Tailor
    </button>
  );
}

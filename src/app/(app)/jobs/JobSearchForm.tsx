"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Search } from "lucide-react";

export default function JobSearchForm({
  initialQuery,
  initialLocation,
  initialInternshipsOnly = false,
}: {
  initialQuery: string;
  initialLocation: string;
  initialInternshipsOnly?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [loc, setLoc] = useState(initialLocation);
  const [internshipsOnly, setInternshipsOnly] = useState(initialInternshipsOnly);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (loc) params.set("location", loc);
      if (internshipsOnly) params.set("internships", "true");
      router.push(`?${params.toString()}`);
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[32px] bg-white p-7 md:p-9 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
    >
      <div className="lg:w-1/3">
        <p className="font-hand text-2xl text-black/65 leading-none mb-1">Job search</p>
        <h1 className="text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-black">
          Find your next role
        </h1>
      </div>

      <div className="flex flex-col gap-3 w-full lg:w-2/3">
        <div className="flex flex-col sm:flex-row items-stretch gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/45" />
            <input
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title or keywords..."
              className="w-full rounded-full border border-black/15 bg-[#f7f7f5] pl-11 pr-4 py-3 text-sm font-medium text-black outline-none focus:border-black focus:bg-white transition-colors"
            />
          </div>
          <div className="relative flex-1">
            <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/45" />
            <input
              name="location"
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              placeholder="Location (e.g. Remote)"
              className="w-full rounded-full border border-black/15 bg-[#f7f7f5] pl-11 pr-4 py-3 text-sm font-medium text-black outline-none focus:border-black focus:bg-white transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-full bg-black px-7 py-3 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors disabled:opacity-60 cursor-pointer shrink-0"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : "Search"}
          </button>
        </div>

        <label className="inline-flex w-fit items-center gap-2.5 cursor-pointer rounded-full border border-black/15 bg-[#f7f7f5] px-4 py-1.5 text-xs font-medium text-black/80">
          <input
            type="checkbox"
            checked={internshipsOnly}
            onChange={(e) => setInternshipsOnly(e.target.checked)}
            className="h-3.5 w-3.5 accent-black cursor-pointer"
          />
          Internships only
        </label>
      </div>
    </form>
  );
}

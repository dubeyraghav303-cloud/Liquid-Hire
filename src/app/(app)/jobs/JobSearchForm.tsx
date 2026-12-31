"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, MapPin } from "lucide-react";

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
            className="flex flex-col gap-6 border-8 border-black bg-white p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] md:flex-row md:items-end md:justify-between transition-all"
        >
            <div className="md:w-1/3">
                <p className="text-sm uppercase tracking-widest font-black text-black bg-[#EAFF00] border-4 border-black inline-block px-3 py-1 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4">
                    Job search
                </p>
                <h1 className="text-4xl lg:text-5xl font-black text-black tracking-tighter uppercase">
                    Find your <br /> next role
                </h1>
            </div>
            <div className="flex flex-col gap-4 w-full md:w-2/3">
                <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full">
                    <div className="relative flex-1">
                        <Search size={20} strokeWidth={3} className="absolute left-4 top-4.5 text-black" />
                        <input
                            name="q"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="JOB TITLE, KEYWORDS..."
                            className="w-full h-full border-4 border-black pl-12 pr-4 py-4 text-lg font-bold text-black outline-none transition focus:bg-[#EAFF00] shadow-inner uppercase bg-[#FFFBED]"
                        />
                    </div>
                    <div className="relative flex-1">
                        <MapPin size={20} strokeWidth={3} className="absolute left-4 top-4.5 text-black" />
                        <input
                            name="location"
                            value={loc}
                            onChange={(e) => setLoc(e.target.value)}
                            placeholder="LOCATION (E.G. REMOTE)"
                            className="w-full h-full border-4 border-black pl-12 pr-4 py-4 text-lg font-bold text-black outline-none transition focus:bg-[#EAFF00] shadow-inner uppercase bg-[#FFFBED]"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="flex w-full sm:w-auto items-center justify-center gap-2 border-4 border-black bg-black px-8 py-4 text-xl font-black uppercase text-white transition hover:bg-[#FF3366] hover:-translate-y-1 hover:-translate-x-1 disabled:opacity-70 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]"
                    >
                        {isPending ? <Loader2 size={24} className="animate-spin stroke-[3]" /> : "SEARCH"}
                    </button>
                </div>

                <label className="inline-flex w-fit items-center gap-3 cursor-pointer border-4 border-black bg-[#FFFBED] px-4 py-2 font-black uppercase text-sm text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <input
                        type="checkbox"
                        checked={internshipsOnly}
                        onChange={(e) => setInternshipsOnly(e.target.checked)}
                        className="h-5 w-5 accent-black cursor-pointer"
                    />
                    INTERNSHIPS ONLY
                </label>
            </div>
        </form>
    );
}

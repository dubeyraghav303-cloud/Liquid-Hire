"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled app error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FFFBED] text-black flex items-center justify-center p-6 selection:bg-[#FF3366] selection:text-white">
      <div className="max-w-xl w-full border-8 border-black bg-white p-10 text-center shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] space-y-6">
        <span className="inline-block border-4 border-black bg-[#FF3366] text-white px-4 py-1 text-sm font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          SYSTEM ERROR
        </span>
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">
          SOMETHING BROKE
        </h1>
        <p className="text-sm font-bold uppercase text-black/70">
          {error.message || "An unexpected error occurred."}
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => reset()}
            className="border-4 border-black bg-[#EAFF00] px-6 py-3 text-base font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
          >
            TRY AGAIN
          </button>
          <Link
            href="/"
            className="border-4 border-black bg-white px-6 py-3 text-base font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
          >
            HOME
          </Link>
        </div>
      </div>
    </div>
  );
}

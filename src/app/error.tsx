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
    <div className="min-h-screen bg-[#f0f0f0] text-black flex items-center justify-center p-6 selection:bg-[#c4f041] selection:text-black">
      <div className="max-w-md w-full rounded-[36px] bg-white p-10 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-5">
        <span className="inline-block rounded-full bg-[#fa8e66] px-3 py-1 text-[10px] font-mono uppercase text-black">
          System error
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.03em]">Something went wrong</h1>
        <p className="text-xs text-black/60">
          An unexpected error occurred. Please try again or return home.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-black px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-full border border-black/20 px-6 py-2.5 text-xs font-semibold text-black hover:bg-[#f7f7f5] transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black flex items-center justify-center p-6 selection:bg-[#c4f041] selection:text-black">
      <div className="max-w-md w-full rounded-[36px] bg-white p-10 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-5">
        <span className="inline-block rounded-full bg-[#fa8e66] px-3 py-1 text-[10px] font-mono uppercase text-black">
          Error 404
        </span>
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">Page not found</h1>
        <p className="text-sm text-black/60">
          That route doesn&apos;t exist or may have moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-3">
          <Link
            href="/"
            className="rounded-full bg-black px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
          >
            Home
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full bg-[#c4f041] px-6 py-2.5 text-xs font-semibold text-black hover:bg-[#b8e239] transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

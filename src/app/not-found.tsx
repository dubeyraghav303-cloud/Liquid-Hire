import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FFFBED] text-black flex items-center justify-center p-6 selection:bg-[#FF3366] selection:text-white">
      <div className="max-w-xl w-full border-8 border-black bg-white p-10 text-center shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] space-y-6">
        <span className="inline-block border-4 border-black bg-[#FF3366] text-white px-4 py-1 text-sm font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          ERROR 404
        </span>
        <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter">
          PAGE NOT FOUND
        </h1>
        <p className="text-base font-bold uppercase text-black/70">
          That route doesn&apos;t exist or moved. Get back to the arena.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link
            href="/"
            className="border-4 border-black bg-[#EAFF00] px-6 py-3 text-base font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
          >
            HOME
          </Link>
          <Link
            href="/dashboard"
            className="border-4 border-black bg-[#00E5FF] px-6 py-3 text-base font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
          >
            DASHBOARD
          </Link>
        </div>
      </div>
    </div>
  );
}

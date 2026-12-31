import { Loader2 } from "lucide-react";

export default function SettingsLoading() {
  return (
    <div className="flex h-[calc(100vh-80px)] w-full items-center justify-center bg-[#FFFBED]">
      <div className="flex flex-col items-center gap-6 border-8 border-black bg-white p-10 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <Loader2 className="h-12 w-12 animate-spin text-black" strokeWidth={3} />
        <p className="text-base font-black uppercase tracking-widest text-black bg-[#00E5FF] border-4 border-black px-4 py-1">
          LOADING SETTINGS...
        </p>
      </div>
    </div>
  );
}

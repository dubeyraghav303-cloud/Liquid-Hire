import { Loader2 } from "lucide-react";

export default function SettingsLoading() {
  return (
    <div className="flex h-[calc(100vh-120px)] w-full items-center justify-center">
      <div className="flex items-center gap-3 rounded-full bg-white px-6 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.05)] border border-black/5">
        <Loader2 className="h-4 w-4 animate-spin text-black" />
        <span className="text-xs font-medium text-black/75">Loading settings...</span>
      </div>
    </div>
  );
}

import BauhausLoader from "@/components/motion/BauhausLoader";

export default function SettingsLoading() {
  return (
    <div className="flex h-[calc(100vh-120px)] w-full items-center justify-center">
      <div className="flex items-center justify-center rounded-[28px] bg-white px-10 py-8 shadow-[0_4px_30px_rgba(0,0,0,0.05)] border border-black/5">
        <BauhausLoader label="Loading settings..." />
      </div>
    </div>
  );
}

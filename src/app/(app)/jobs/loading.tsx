export default function JobsLoading() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <div className="h-36 w-full rounded-[32px] loopsii-shimmer border border-black/5" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-56 w-full rounded-[24px] bg-white p-7 border border-black/5 shadow-[0_4px_35px_rgba(0,0,0,0.04)] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="h-6 w-2/3 rounded-full loopsii-shimmer" />
              <div className="h-4 w-1/3 rounded-full loopsii-shimmer" />
              <div className="h-3 w-full rounded-full loopsii-shimmer mt-4" />
              <div className="h-3 w-4/5 rounded-full loopsii-shimmer" />
            </div>
            <div className="flex justify-between border-t border-black/8 pt-4">
              <div className="h-4 w-16 rounded-full loopsii-shimmer" />
              <div className="flex gap-2">
                <div className="h-8 w-20 rounded-full loopsii-shimmer" />
                <div className="h-8 w-20 rounded-full loopsii-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function JobsLoading() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <div className="h-36 w-full animate-pulse rounded-[32px] bg-white border border-black/5" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-56 w-full animate-pulse rounded-[24px] bg-white p-7 border border-black/5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="h-6 w-2/3 rounded-full bg-black/8" />
              <div className="h-4 w-1/3 rounded-full bg-black/6" />
            </div>
            <div className="flex justify-between border-t border-black/8 pt-4">
              <div className="h-4 w-16 rounded-full bg-black/6" />
              <div className="flex gap-2">
                <div className="h-8 w-20 rounded-full bg-black/8" />
                <div className="h-8 w-20 rounded-full bg-black/8" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

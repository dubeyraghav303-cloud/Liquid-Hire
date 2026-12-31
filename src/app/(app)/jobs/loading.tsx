export default function JobsLoading() {
  return (
    <div className="flex min-h-[calc(100vh-80px)] w-full flex-col bg-[#FFFBED] px-4 py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10">
        {/* Search Bar Skeleton */}
        <div className="h-40 w-full animate-pulse border-8 border-black bg-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]" />

        {/* Jobs Grid Skeleton */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-64 w-full animate-pulse border-8 border-black bg-white p-8 flex flex-col justify-between shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
            >
              <div>
                <div className="h-8 w-3/4 bg-black/10 border-4 border-black/20 mb-4" />
                <div className="h-4 w-1/2 bg-black/10 border-2 border-black/20" />
              </div>
              <div className="flex justify-between border-t-8 border-black/10 pt-6">
                <div className="h-6 w-16 bg-black/10" />
                <div className="flex gap-4">
                  <div className="h-12 w-32 bg-black/10 border-4 border-black/20" />
                  <div className="h-12 w-32 bg-black/10 border-4 border-black/20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

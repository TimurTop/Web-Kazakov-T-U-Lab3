export default function Loading() {
  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="h-8 w-72 bg-slate-200 rounded-lg animate-pulse mb-2" />
        <div className="h-4 w-96 bg-slate-200 rounded-lg animate-pulse mb-8" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden"
            >
              <div className="h-44 bg-slate-200 animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 bg-slate-200 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-slate-200 rounded w-1/2 animate-pulse" />
                <div className="h-20 bg-slate-100 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

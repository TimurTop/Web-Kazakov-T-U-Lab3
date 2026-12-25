export default function RecipeDetailLoading() {
  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="h-5 w-44 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="h-72 bg-slate-200 animate-pulse" />
          <div className="p-8 space-y-4">
            <div className="h-8 w-2/3 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-slate-200 rounded animate-pulse" />
            <div className="h-40 bg-slate-100 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}

/** Route-level loading state for /categories (server-rendered page). */
export default function CategoriesLoading() {
  return (
    <main className="bg-[#F8FAFC]">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-9 w-72 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-slate-100" />
        </div>
      </div>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
              <div className="h-14 w-14 rounded-2xl bg-slate-100" />
              <div className="mt-5 h-5 w-32 rounded bg-slate-100" />
              <div className="mt-3 h-4 w-full rounded bg-slate-50" />
              <div className="mt-2 h-4 w-2/3 rounded bg-slate-50" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

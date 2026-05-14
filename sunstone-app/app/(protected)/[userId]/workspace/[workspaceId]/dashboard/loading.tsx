/**
 * Dashboard skeleton — shown by Next.js automatically during navigation
 * between routes. Renders in <1ms because no data fetching happens here.
 */
export default function DashboardLoading() {
  return (
    <main className="mx-auto max-w-[1200px] px-10 py-10 animate-pulse">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="h-12 w-64 rounded bg-zinc-200" />
          <div className="mt-3 h-4 w-48 rounded bg-zinc-100" />
        </div>
        <div className="flex gap-3">
          <div className="h-8 w-32 rounded-full bg-zinc-100" />
          <div className="h-8 w-32 rounded-full bg-zinc-100" />
          <div className="h-8 w-24 rounded-full bg-zinc-100" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-3xl bg-[#F5F5F5] p-8">
            <div className="h-3 w-20 rounded bg-zinc-200" />
            <div className="mt-6 h-20 w-32 rounded bg-zinc-200" />
            <div className="mt-4 h-4 w-40 rounded bg-zinc-100" />
            <div className="mt-6 h-1.5 w-full rounded-full bg-zinc-200" />
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-3xl bg-[#F5F5F5] p-8">
        <div className="h-3 w-32 rounded bg-zinc-200" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-3 w-32 rounded bg-zinc-100" />
              <div className="h-2.5 flex-1 rounded-full bg-zinc-100" />
              <div className="h-3 w-16 rounded bg-zinc-100" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

/**
 * App-level loading skeleton. Next.js renders this for any route segment
 * that hasn't loaded its server data yet. Per-route loading.tsx files can
 * override for more specific skeletons.
 */
export default function GlobalLoading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-foreground" />
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Loading
        </p>
      </div>
    </div>
  );
}

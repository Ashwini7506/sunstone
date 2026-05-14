/**
 * Workspace shell skeleton — sidebar layout's children area while the
 * route resolves. Sidebar itself renders from the parent layout immediately.
 */
export default function WorkspaceLoading() {
  return (
    <main className="mx-auto max-w-[1100px] px-10 py-16 animate-pulse">
      <div className="h-3 w-24 rounded bg-zinc-200" />
      <div className="mt-4 h-12 w-96 rounded bg-zinc-200" />
      <div className="mt-4 h-4 w-full max-w-2xl rounded bg-zinc-100" />
      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-44 rounded-3xl bg-zinc-100" />
        <div className="h-44 rounded-3xl bg-zinc-100" />
      </div>
    </main>
  );
}

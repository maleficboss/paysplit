/** Loading state for signed-in pages while the session and profile load. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">Loading…</span>
      <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-100" />
      <div className="h-32 w-full animate-pulse rounded-modal bg-gray-100" />
      <div className="h-32 w-full animate-pulse rounded-modal bg-gray-100" />
    </div>
  );
}

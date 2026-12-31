export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:px-6" role="status">
      <span className="sr-only">Loading</span>
      <div className="h-9 w-2/5 animate-pulse rounded-control bg-surface-grouped motion-reduce:animate-none" />
      <div className="h-40 animate-pulse rounded-surface bg-surface-grouped motion-reduce:animate-none" />
      <div className="h-24 animate-pulse rounded-surface bg-surface-grouped motion-reduce:animate-none" />
    </div>
  )
}

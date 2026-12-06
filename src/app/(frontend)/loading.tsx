/**
 * Shown during App Router soft navigations while the destination RSC payload loads.
 * Gives immediate visual feedback so clicks do not feel ignored. It also renders when a
 * streamed page is scanned before its content arrives, so it keeps a level-one heading.
 */
export default function FrontendLoading() {
  return (
    <div
      className="relative min-h-[50vh] bg-[color:var(--color-background)]"
      aria-busy="true"
      aria-live="polite"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_10%_0%,rgba(13,148,136,0.1),transparent_55%)]"
      />
      <div className="container-x relative z-10 pt-28 pb-20 lg:pt-32">
        <div className="h-3 w-24 animate-pulse rounded-full bg-[color:var(--color-hover)]" />
        <div className="mt-6 h-10 max-w-xl animate-pulse rounded-2xl bg-[color:var(--color-hover)]" />
        <div className="mt-4 h-4 max-w-2xl animate-pulse rounded-full bg-[color:var(--color-hover)]/70" />
        <div className="mt-3 h-4 max-w-lg animate-pulse rounded-full bg-[color:var(--color-hover)]/50" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-[22px] border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)]"
              style={{ animationDelay: `${i * 60}ms` }}
            />
          ))}
        </div>
      </div>
      <h1 className="sr-only">Loading page</h1>
    </div>
  )
}

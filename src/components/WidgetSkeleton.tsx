export function PageWidgetSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="max-w-7xl mx-auto py-8 space-y-8 animate-pulse"
    >
      {/* Hero Widget Skeleton */}
      <div className="p-6 sm:p-10 rounded-2xl border border-editorial-border bg-editorial-surface space-y-4">
        <div className="h-3 w-36 bg-editorial-surface-subtle rounded-full" />
        <div className="h-9 w-2/3 bg-editorial-surface-subtle rounded" />
        <div className="h-4 w-full max-w-2xl bg-editorial-surface-subtle rounded" />
        <div className="flex gap-2 pt-2">
          <div className="h-8 w-28 bg-editorial-surface-subtle rounded-full" />
          <div className="h-8 w-28 bg-editorial-surface-subtle rounded-full" />
          <div className="h-8 w-28 bg-editorial-surface-subtle rounded-full" />
        </div>
      </div>

      {/* Widget Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-xl border border-editorial-border bg-editorial-surface space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-editorial-surface-subtle" />
                <div className="h-4 w-20 bg-editorial-surface-subtle rounded" />
              </div>
              <div className="h-4 w-10 bg-editorial-surface-subtle rounded" />
            </div>
            <div className="h-7 w-28 bg-editorial-surface-subtle rounded" />
            <div className="h-3 w-full bg-editorial-surface-subtle rounded" />
          </div>
        ))}
      </div>

      {/* Secondary Detail Widget Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 h-64 rounded-xl border border-editorial-border bg-editorial-surface p-6 space-y-4">
          <div className="h-5 w-48 bg-editorial-surface-subtle rounded" />
          <div className="h-44 w-full bg-editorial-surface-subtle rounded-lg" />
        </div>
        <div className="lg:col-span-4 h-64 rounded-xl border border-editorial-border bg-editorial-surface p-6 space-y-3">
          <div className="h-5 w-36 bg-editorial-surface-subtle rounded" />
          <div className="h-10 w-full bg-editorial-surface-subtle rounded" />
          <div className="h-10 w-full bg-editorial-surface-subtle rounded" />
          <div className="h-10 w-full bg-editorial-surface-subtle rounded" />
        </div>
      </div>
    </div>
  );
}

export function EBookDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading monograph"
      className="max-w-5xl mx-auto py-12 grid grid-cols-1 md:grid-cols-12 gap-8 animate-pulse"
    >
      <div className="md:col-span-4 aspect-[2/3] rounded-xl border border-editorial-border bg-editorial-surface-subtle" />
      <div className="md:col-span-8 space-y-4">
        <div className="h-4 w-32 bg-editorial-surface-subtle rounded-full" />
        <div className="h-10 w-3/4 bg-editorial-surface-subtle rounded" />
        <div className="h-5 w-48 bg-editorial-surface-subtle rounded" />
        <div className="h-24 w-full bg-editorial-surface-subtle rounded" />
        <div className="flex gap-3 pt-4">
          <div className="h-11 w-40 bg-editorial-surface-subtle rounded-full" />
          <div className="h-11 w-40 bg-editorial-surface-subtle rounded-full" />
        </div>
      </div>
    </div>
  );
}

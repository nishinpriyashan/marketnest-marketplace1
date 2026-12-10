export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="aspect-square bg-secondary" />
      <div className="p-4 space-y-2.5">
        <div className="h-3 w-2/3 rounded bg-secondary" />
        <div className="h-4 w-full rounded bg-secondary" />
        <div className="h-4 w-1/2 rounded bg-secondary" />
        <div className="h-8 w-full rounded-lg bg-secondary mt-3" />
      </div>
    </div>
  );
}

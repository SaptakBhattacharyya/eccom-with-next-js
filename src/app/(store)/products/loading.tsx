export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
    </div>
  );
}

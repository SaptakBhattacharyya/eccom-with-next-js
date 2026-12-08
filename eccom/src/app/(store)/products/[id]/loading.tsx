export default function ProductDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="h-8 w-36 animate-pulse rounded-full bg-slate-100 dark:bg-slate-900" />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900" />
        <div className="space-y-4">
          <div className="h-6 w-28 animate-pulse rounded-full bg-slate-100 dark:bg-slate-900" />
          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
          <div className="h-12 w-48 animate-pulse rounded-full bg-slate-100 dark:bg-slate-900" />
        </div>
      </div>
    </div>
  );
}

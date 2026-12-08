export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-64 animate-pulse rounded-xl bg-slate-800" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl bg-slate-900"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-slate-900" />
    </div>
  );
}

export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-7xl animate-pulse space-y-7 px-4 py-6 sm:px-6 sm:py-10 lg:px-8"
      aria-label="Loading template details"
    >
      <div className="bg-muted h-5 w-40 rounded" />
      <div className="bg-card overflow-hidden rounded-[2rem] border">
        <div className="bg-muted h-64 sm:h-96" />
        <div className="flex items-center justify-between p-6">
          <div className="bg-muted h-5 w-48 rounded" />
          <div className="bg-muted h-10 w-52 rounded-xl" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="bg-card h-96 rounded-3xl border" />
        <div className="bg-card h-64 rounded-3xl border" />
      </div>
    </main>
  );
}

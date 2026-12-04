export default function ProjectLoading() {
  return (
    <main
      className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8"
      aria-label="Loading project"
    >
      <div className="bg-muted h-5 w-40 animate-pulse rounded" />
      <div className="bg-muted aspect-[16/7] min-h-64 animate-pulse rounded-[2rem]" />
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="bg-muted h-96 animate-pulse rounded-3xl" />
        <div className="bg-muted h-72 animate-pulse rounded-3xl" />
      </div>
    </main>
  );
}

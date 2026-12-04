'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

type Project = {
  _id: string;
  slug: string;
  name: string;
  shortTitle: string;
  title: string;
  description: string;
  images?: string[];
  techs?: string[];
  category?: string;
  featured?: boolean;
};
type Result = {
  data?: Project[];
  filters?: { categories?: string[] };
  pagination?: { total?: number; page?: number; totalPages?: number };
};

export default function ProjectCatalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [featured, setFeatured] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        const params = new URLSearchParams({
          status: 'published',
          page: String(page),
          limit: '9',
        });
        if (search.trim()) params.set('search', search.trim());
        if (category) params.set('category', category);
        if (featured) params.set('featured', featured);
        setLoading(true);
        setError('');
        fetch(`/api/project?${params}`)
          .then(async (response) => {
            const body = await response.json();
            if (!response.ok || !body.success)
              throw new Error(body.message || 'Could not load projects.');
            setResult(body);
          })
          .catch((reason: unknown) =>
            setError(
              reason instanceof Error
                ? reason.message
                : 'Could not load projects.',
            ),
          )
          .finally(() => setLoading(false));
      },
      search ? 250 : 0,
    );
    return () => window.clearTimeout(timer);
  }, [search, category, featured, page]);

  const projects = result.data || [];
  const totalPages = result.pagination?.totalPages || 1;
  const reset = () => {
    setSearch('');
    setCategory('');
    setFeatured('');
    setPage(1);
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 px-5 py-10 text-white shadow-xl shadow-indigo-500/25 sm:px-9 sm:py-14 lg:px-14 lg:py-16">
        <div className="pointer-events-none absolute -top-44 -right-20 size-[28rem] rounded-full bg-indigo-600/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-64 left-1/3 size-[30rem] rounded-full bg-sky-500/15 blur-[110px]" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-indigo-200">
            <Sparkles size={14} />
            PROJECT ARCHIVE
          </div>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Ideas turned into{' '}
            <span className="text-indigo-300">real work.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
            Browse our published projects, explore the tools behind them, and
            find the work that fits your next big idea.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-300">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
              {result.pagination?.total ?? '—'} published projects
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
              Real work · Real technologies
            </span>
          </div>
        </div>
      </header>
      <section className="space-y-5">
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_190px_auto]">
            <label className="relative">
              <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search name, project, or technology"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-11 text-sm transition outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none focus:border-indigo-400"
            >
              <option value="">All categories</option>
              {(result.filters?.categories || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by featured status"
              value={featured}
              onChange={(event) => {
                setFeatured(event.target.value);
                setPage(1);
              }}
              className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none focus:border-indigo-400"
            >
              <option value="">All projects</option>
              <option value="true">Featured only</option>
              <option value="false">Non-featured</option>
            </select>
            <button
              onClick={reset}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              <SlidersHorizontal size={16} />
              Reset
            </button>
          </div>
        </div>
        <div className="mb-5 flex items-center justify-between text-sm text-slate-500">
          <span>
            {loading
              ? 'Finding projects…'
              : `${result.pagination?.total || 0} projects found`}
          </span>
          <span>
            Page {page} of {totalPages}
          </span>
        </div>
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="h-[370px] animate-pulse rounded-3xl bg-white"
              />
            ))}
          </div>
        ) : projects.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project._id}
                className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-gradient-to-br from-indigo-50 to-sky-100"
                >
                  {project.images?.[0] ? (
                    <img
                      src={project.images[0]}
                      alt={`${project.name} project preview`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-indigo-300">
                      <FolderKanban size={52} />
                    </div>
                  )}
                  <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {project.category || 'Project'}
                  </span>
                  {project.featured && (
                    <span className="absolute top-4 right-4 rounded-full bg-indigo-600 px-3 py-1.5 text-[10px] font-bold text-white uppercase">
                      Featured
                    </span>
                  )}
                </Link>
                <div className="p-5 sm:p-6">
                  <p className="text-xs font-bold tracking-[.15em] text-indigo-600 uppercase">
                    {project.shortTitle}
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-slate-950">
                    {project.name}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(project.techs || []).slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-slate-800 transition group-hover:text-indigo-600"
                  >
                    Explore project <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <FolderKanban className="mx-auto size-10 text-indigo-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No matching projects
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Try changing the search or filters to see more work.
            </p>
            <button
              onClick={reset}
              className="brand-button mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20"
            >
              Clear filters
              <ArrowRight size={15} />
            </button>
          </div>
        )}
        {totalPages > 1 && (
          <nav
            aria-label="Project pages"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (number) => (
                <button
                  key={number}
                  aria-current={page === number ? 'page' : undefined}
                  onClick={() => setPage(number)}
                  className={`grid size-10 place-items-center rounded-xl text-sm font-bold ${page === number ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300'}`}
                >
                  {number}
                </button>
              ),
            )}
            <button
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((value) => Math.min(totalPages, value + 1))
              }
              className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}

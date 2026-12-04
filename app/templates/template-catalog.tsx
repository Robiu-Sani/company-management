'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LayoutTemplate,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';

type TemplateRecord = {
  _id: string;
  projectName: string;
  image?: { url?: string };
  description: string;
  category: string;
  tags: string[];
  createdAt?: string;
};
const pageSize = 12;

export function TemplateCatalog() {
  const [items, setItems] = useState<TemplateRecord[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
      sort,
    });
    if (query.trim()) params.set('search', query.trim());
    if (category !== 'all') params.set('category', category);
    try {
      const response = await fetch(`/api/template?${params}`, {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(
          result.message || 'Could not load the template collection.',
        );
      setItems(result.data || []);
      setCategories(result.filters?.categories || []);
      setTotal(result.pagination?.total || 0);
      setPages(Math.max(1, result.pagination?.totalPages || 1));
    } catch (issue) {
      setError(
        issue instanceof Error
          ? issue.message
          : 'Could not load the template collection.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, query, category, sort]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), query ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, query]);

  function updateCategory(value: string) {
    setCategory(value);
    setPage(1);
  }
  function updateSort(value: string) {
    setSort(value);
    setPage(1);
  }
  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 px-5 py-10 text-white shadow-xl shadow-indigo-500/25 sm:px-9 sm:py-14 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-28 -z-10 size-[30rem] rounded-full bg-indigo-500/25 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-52 left-1/4 -z-10 size-[28rem] rounded-full bg-cyan-400/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '19px 19px',
          }}
        />
        <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/75">
              <Sparkles className="size-3.5 text-cyan-200" />
              The template collection
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              A better starting
              <br />
              <span className="text-cyan-200">for what’s next.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
              Explore real projects from our catalog. Find a direction, narrow
              the list, and discover a design that fits your goals.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5">
            <LayoutTemplate className="size-5 text-cyan-200" />
            <p className="mt-3 text-3xl font-semibold tabular-nums">{total}</p>
            <p className="mt-1 text-xs text-white/55">Available templates</p>
            <p className="mt-3 text-xs text-white/60">
              Updated from the live catalog
            </p>
          </div>
        </div>
      </header>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
              Browse and discover
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Find your next favorite
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Search names, descriptions, or tags and filter by category.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block sm:w-72">
              <Search className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
              <input
                value={query}
                onChange={(event) => updateQuery(event.target.value)}
                placeholder="Search templates"
                aria-label="Search templates"
                className="bg-card focus:border-primary/50 focus:ring-primary/10 h-11 w-full rounded-xl border pr-10 pl-10 text-sm outline-none focus:ring-4"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateQuery('')}
                  aria-label="Clear search"
                  className="text-muted-foreground hover:bg-muted absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <label className="bg-card flex h-11 items-center gap-2 rounded-xl border px-3">
              <span className="text-muted-foreground text-xs">Category</span>
              <select
                value={category}
                onChange={(event) => updateCategory(event.target.value)}
                className="max-w-40 bg-transparent text-sm font-medium outline-none"
              >
                <option value="all">All categories</option>
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="bg-card flex h-11 items-center gap-2 rounded-xl border px-3">
              <span className="text-muted-foreground text-xs">Sort</span>
              <select
                value={sort}
                onChange={(event) => updateSort(event.target.value)}
                className="bg-transparent text-sm font-medium outline-none"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </label>
          </div>
        </div>
        <div className="text-muted-foreground flex items-center justify-between border-b pb-3 text-xs">
          <span>
            {total.toLocaleString()} {total === 1 ? 'template' : 'templates'}{' '}
            found
          </span>
          <span>
            {page} / {pages}
          </span>
        </div>
        {error && (
          <div
            role="alert"
            className="border-destructive/25 bg-destructive/5 text-destructive flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm"
          >
            <span>{error}</span>
            <button
              onClick={() => void load()}
              className="border-destructive/20 inline-flex h-9 items-center gap-2 rounded-lg border px-3"
            >
              <RefreshCw className="size-3.5" />
              Try again
            </button>
          </div>
        )}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="bg-card h-[390px] animate-pulse rounded-3xl border"
              />
            ))}
          </div>
        ) : items.length ? (
          <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <TemplateCard key={item._id} template={item} />
            ))}
          </div>
        ) : (
          !error && (
            <div className="bg-card rounded-3xl border border-dashed px-5 py-16 text-center">
              <LayoutTemplate className="text-muted-foreground/40 mx-auto size-9" />
              <h3 className="mt-3 text-lg font-semibold">
                No templates match those filters
              </h3>
              <p className="text-muted-foreground mt-1 text-sm">
                Try another search or category.
              </p>
              <button
                onClick={() => {
                  updateQuery('');
                  updateCategory('all');
                }}
                className="mt-4 rounded-lg border px-3 py-2 text-sm"
              >
                Clear filters
              </button>
            </div>
          )
        )}
        {!loading && pages > 1 && (
          <nav
            aria-label="Template pages"
            className="bg-card flex items-center justify-between rounded-2xl border p-3"
          >
            <span className="text-muted-foreground px-2 text-xs">
              Showing {((page - 1) * pageSize + 1).toLocaleString()}–
              {Math.min(page * pageSize, total).toLocaleString()} of{' '}
              {total.toLocaleString()}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium disabled:opacity-40"
              >
                <ArrowLeft className="size-3.5" />
                <span className="hidden sm:inline">Previous</span>
              </button>
              <span className="text-muted-foreground px-1 text-xs tabular-nums">
                {page} / {pages}
              </span>
              <button
                disabled={page >= pages}
                onClick={() => setPage((value) => value + 1)}
                className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium disabled:opacity-40"
              >
                <span className="hidden sm:inline">Next</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </nav>
        )}
      </section>
      <section className="bg-muted/30 flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Need a design shaped around your idea?
          </h2>
          <p className="text-muted-foreground mt-1 max-w-xl text-sm leading-6">
            Tell us what you’re building and we can help you choose a direction
            or plan something custom.
          </p>
        </div>
        <Link
          href="/request"
          className="bg-primary text-primary-foreground inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
        >
          Request a website <ArrowUpRight className="size-4" />
        </Link>
      </section>
    </main>
  );
}

function TemplateCard({ template }: { template: TemplateRecord }) {
  return (
    <article className="group bg-card hover:border-primary/25 flex h-full flex-col overflow-hidden rounded-3xl border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="bg-muted relative aspect-[16/10] overflow-hidden">
        {template.image?.url ? (
          <img
            src={template.image.url}
            alt={`${template.projectName} website template preview`}
            loading="lazy"
            className="size-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center">
            <LayoutTemplate className="text-muted-foreground/40 size-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/45 via-blue-950/10 to-transparent" />
        <span className="absolute top-4 left-4 rounded-full border border-white/20 bg-indigo-950/55 px-3 py-1.5 text-[10px] font-semibold text-white shadow-lg shadow-indigo-950/20 backdrop-blur">
          {template.category || 'General'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Link
          href={`/templates/${template._id}`}
          className="flex items-start justify-between gap-3"
        >
          <h3 className="group-hover:text-primary text-lg font-semibold tracking-tight transition-colors">
            {template.projectName}
          </h3>
          <ArrowUpRight className="text-muted-foreground/50 group-hover:text-primary mt-1 size-4 shrink-0 transition" />
        </Link>
        <p className="text-muted-foreground mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6">
          {template.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(template.tags || []).slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="bg-muted/30 text-muted-foreground rounded-full border px-2.5 py-1 text-[10px]"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <Link
            href={`/templates/${template._id}`}
            className="bg-primary text-primary-foreground inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold"
          >
            Explore template <ArrowRight className="size-3.5" />
          </Link>
          <Link
            href={`/request?template=${encodeURIComponent(template.projectName)}`}
            className="text-muted-foreground hover:text-primary text-xs font-medium transition"
          >
            Request similar
          </Link>
        </div>
      </div>
    </article>
  );
}

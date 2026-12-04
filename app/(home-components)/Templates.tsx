/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  LayoutTemplate,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

type TemplateRecord = {
  _id: string;
  projectName: string;
  image?: { url?: string };
  description: string;
  category: string;
  tags: string[];
};

export default function Templates() {
  const [items, setItems] = useState<TemplateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await fetch('/api/template?limit=6&page=1&sort=newest', {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error('Could not load templates');
      setItems((result.data || []).slice(0, 6));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section
      aria-labelledby="home-template-title"
      className="bg-background relative isolate overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="bg-primary/5 pointer-events-none absolute top-0 -right-40 -z-10 size-96 rounded-full blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-40 -z-10 size-96 rounded-full bg-blue-500/5 blur-[120px]"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="bg-card text-primary inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold">
              <Sparkles className="size-3.5" />
              Made to get you moving
            </span>
            <h2
              id="home-template-title"
              className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl"
            >
              Start with a design
              <br className="hidden sm:block" /> that{' '}
              <span className="text-primary">feels like you.</span>
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl text-sm leading-7 sm:text-base">
              Browse real designs from the live collection, made for teams,
              creators, and growing businesses.
            </p>
          </div>
          <Link
            href="/templates"
            className="group bg-card hover:border-primary/30 hover:bg-primary/5 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition"
          >
            See all templates{' '}
            <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
        {loading ? (
          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="bg-card h-[340px] animate-pulse rounded-3xl border"
              />
            ))}
          </div>
        ) : items.length ? (
          <div className="mt-9 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item._id}
                className="group bg-card hover:border-primary/25 flex h-full flex-col overflow-hidden rounded-3xl border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="bg-muted relative aspect-[16/10] overflow-hidden">
                  {item.image?.url ? (
                    <img
                      src={item.image.url}
                      alt={`${item.projectName} template preview`}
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
                    {item.category || 'General'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="group-hover:text-primary text-lg font-semibold tracking-tight transition-colors">
                    {item.projectName}
                  </h3>
                  <p className="text-muted-foreground mt-2 line-clamp-2 min-h-12 text-sm leading-6">
                    {item.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(item.tags || []).slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="bg-muted/30 text-muted-foreground rounded-full border px-2.5 py-1 text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/templates/${item._id}`}
                    className="text-primary mt-5 inline-flex h-10 items-center justify-between gap-2 border-t pt-4 text-sm font-semibold"
                  >
                    Explore template{' '}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-card mx-auto mt-9 max-w-xl rounded-3xl border border-dashed px-5 py-10 text-center">
            <LayoutTemplate className="text-muted-foreground/45 mx-auto size-8" />
            <h3 className="mt-3 font-semibold">
              {error
                ? 'Templates are taking a moment'
                : 'New templates are on the way'}
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {error
                ? 'We couldn’t load the collection right now.'
                : 'Check back soon or tell us what kind of website you need.'}
            </p>
            {error && (
              <button
                onClick={() => void load()}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"
              >
                <RefreshCw className="size-3.5" />
                Try again
              </button>
            )}
          </div>
        )}
        <div className="mt-9 flex flex-col items-center gap-3">
          <Link
            href="/templates"
            className="group bg-primary text-primary-foreground shadow-primary/10 hover:bg-primary/90 inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5"
          >
            Explore all templates{' '}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="text-muted-foreground text-xs">
            Want a one-of-a-kind site?{' '}
            <Link
              href="/request"
              className="text-primary font-medium hover:underline"
            >
              Start a custom request
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  MessageSquareQuote,
  Star,
} from 'lucide-react';

type Testimonial = {
  _id: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: string;
  content: string;
  rating: number;
  project?: string;
  location?: string;
  verified?: boolean;
};

type ApiResponse = {
  success: boolean;
  data: Testimonial[];
  pagination?: { total: number; page: number; totalPages: number };
  message?: string;
};

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadTestimonials() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(
          `/api/testimonial?status=published&page=${page}&limit=3`,
          { cache: 'no-store', signal: controller.signal },
        );
        const result = (await response.json()) as ApiResponse;
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Testimonials could not be loaded.');
        }
        setItems(Array.isArray(result.data) ? result.data : []);
        setTotal(result.pagination?.total ?? 0);
        setPages(Math.max(1, result.pagination?.totalPages ?? 1));
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === 'AbortError') return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Testimonials could not be loaded.',
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadTestimonials();
    return () => controller.abort();
  }, [page]);

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative isolate overflow-hidden bg-background py-20 text-foreground sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-16 -z-10 h-96 w-96 rounded-full bg-primary/8 blur-3xl"
      />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <aside className="flex flex-col items-start lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <MessageSquareQuote aria-hidden="true" className="size-4 text-primary" />
            From our clients
          </div>
          <h2
            id="testimonials-heading"
            className="max-w-md text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl"
          >
            Good work feels even better <span className="text-primary">together.</span>
          </h2>
          <p className="mt-5 max-w-sm text-base leading-7 text-muted-foreground">
            A few notes from the people who trusted us with their next big idea.
          </p>

          <div className="mt-9 flex items-center gap-4 border-l-2 border-primary/40 py-1 pl-4">
            <span className="text-3xl font-semibold tracking-tight">{total}</span>
            <span className="max-w-28 text-sm leading-5 text-muted-foreground">
              published client stories
            </span>
          </div>

          <Link
            href="/request"
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            Start your project
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </aside>

        <div className="min-w-0 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
            <p className="text-sm font-medium text-muted-foreground">Client perspectives</p>
            <span className="font-mono text-xs text-muted-foreground">
              {loading ? '…' : `${items.length ? (page - 1) * 3 + 1 : 0}—${Math.min(page * 3, total)} / ${total}`}
            </span>
          </div>

          {error && (
            <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
              {error}
            </div>
          )}

          {!error && loading && (
            <div className="grid gap-4 sm:grid-cols-2">
              {[0, 1, 2].map((item) => (
                <div key={item} className={`${item === 0 ? 'sm:col-span-2' : ''} h-56 animate-pulse rounded-3xl border border-border bg-muted/50`} />
              ))}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
              <MessageSquareQuote aria-hidden="true" className="mx-auto size-8 text-primary" />
              <p className="mt-4 font-medium">New stories are on the way.</p>
              <p className="mt-1 text-sm text-muted-foreground">Check back soon to hear from our clients.</p>
            </div>
          )}

          {!loading && !error && items.length > 0 && (
            <>
              <p className="mb-4 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs leading-5 text-muted-foreground">
                Sample entries are illustrative placeholders, not actual client endorsements.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((item, index) => {
                  const featured = index === 0;
                  const cardTheme = featured
                    ? 'border-primary/20 bg-primary text-primary-foreground'
                    : 'border-border bg-card text-card-foreground';
                  const mutedTheme = featured ? 'text-primary-foreground/70' : 'text-muted-foreground';

                  return (
                    <article
                      key={item._id}
                      className={`${featured ? 'sm:col-span-2 sm:p-8' : 'p-6'} relative flex min-h-64 flex-col overflow-hidden rounded-3xl border p-6 transition-transform duration-300 hover:-translate-y-1 ${cardTheme}`}
                    >
                      <span aria-hidden="true" className={`pointer-events-none absolute right-6 top-3 font-serif text-8xl leading-none ${featured ? 'text-primary-foreground/10' : 'text-primary/10'}`}>
                        “
                      </span>
                      {item.project && (
                        <span className={`relative z-10 mb-5 w-fit rounded-full border px-3 py-1 text-xs font-medium ${featured ? 'border-primary-foreground/20 bg-primary-foreground/10' : 'border-border bg-muted/50 text-muted-foreground'}`}>
                          {item.project}
                        </span>
                      )}
                      <div aria-label={`${item.rating} out of 5 stars`} className={`relative z-10 mb-4 flex gap-1 ${featured ? 'text-primary-foreground' : 'text-primary'}`}>
                        {Array.from({ length: Math.max(0, Math.min(5, item.rating || 0)) }, (_, star) => (
                          <Star key={star} aria-hidden="true" className="size-3.5 fill-current" />
                        ))}
                      </div>
                      <blockquote className={`relative z-10 max-w-2xl text-base leading-7 ${featured ? 'sm:text-lg sm:leading-8' : ''}`}>
                        “{item.content}”
                      </blockquote>
                      <footer className={`relative z-10 mt-auto flex items-center gap-3 border-t pt-5 ${featured ? 'border-primary-foreground/20' : 'border-border'}`}>
                        {item.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.avatar} alt="" className="size-11 rounded-full object-cover ring-2 ring-background/20" />
                        ) : (
                          <span aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${featured ? 'bg-primary-foreground/15' : 'bg-muted text-primary'}`}>
                            {item.name.trim().charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold">
                            <span className="truncate">{item.name}</span>
                            {item.verified && <BadgeCheck aria-label="Verified" className="size-4 shrink-0 text-primary" />}
                          </p>
                          <p className={`truncate text-xs ${mutedTheme}`}>
                            {[item.role, item.company, item.location].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                      </footer>
                    </article>
                  );
                })}
              </div>

              {pages > 1 && (
                <nav aria-label="Testimonial pages" className="mt-6 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonials"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-card transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                  </button>
                  <span className="px-2 text-sm tabular-nums text-muted-foreground">{page} / {pages}</span>
                  <button
                    type="button"
                    aria-label="Next testimonials"
                    disabled={page >= pages}
                    onClick={() => setPage((current) => Math.min(pages, current + 1))}
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-card transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

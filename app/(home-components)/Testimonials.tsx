/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  MapPin,
  MessageSquareQuote,
  RefreshCw,
  Sparkles,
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
  featured?: boolean;
};
const pageSize = 3;

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `/api/testimonial?status=published&page=${page}&limit=${pageSize}`,
        { cache: 'no-store' },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || 'Testimonials could not be loaded.');
      setItems(result.data || []);
      setTotal(result.pagination?.total || 0);
      setPages(Math.max(1, result.pagination?.totalPages || 1));
    } catch (issue) {
      setItems([]);
      setError(
        issue instanceof Error
          ? issue.message
          : 'Testimonials could not be loaded.',
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section
      aria-labelledby="home-testimonials-title"
      className="bg-muted/25 relative isolate overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-40 -z-10 size-96 rounded-full bg-indigo-500/5 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="bg-primary/5 pointer-events-none absolute -right-40 bottom-0 -z-10 size-96 rounded-full blur-[120px]"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="bg-card text-primary inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold">
              <MessageSquareQuote className="size-3.5" />
              Client experiences
            </span>
            <h2
              id="home-testimonials-title"
              className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl"
            >
              Words from the people
              <br className="hidden sm:block" />{' '}
              <span className="text-primary">we’ve worked with.</span>
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl text-sm leading-7 sm:text-base">
              Real feedback shared by clients about their projects and
              experience.
            </p>
          </div>
          <div className="bg-card flex items-center gap-2 self-start rounded-xl border px-3 py-2 sm:self-auto">
            <Sparkles className="size-4 text-amber-500" />
            <span className="text-xs font-medium">
              {loading
                ? 'Loading client stories'
                : `${total} ${total === 1 ? 'published story' : 'published stories'}`}
            </span>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="border-destructive/25 bg-destructive/5 text-destructive mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm"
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
          <div className="mt-9 grid gap-4 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className={`bg-card h-72 animate-pulse rounded-3xl border ${index === 0 ? 'lg:col-span-2' : ''}`}
              />
            ))}
          </div>
        ) : items.length ? (
          <div
            aria-live="polite"
            className="mt-9 grid items-stretch gap-4 lg:grid-cols-3"
          >
            {items.map((item, index) => (
              <TestimonialCard
                key={item._id}
                testimonial={item}
                featured={index === 0}
              />
            ))}
          </div>
        ) : (
          !error && (
            <div className="bg-card mt-9 rounded-3xl border border-dashed px-5 py-14 text-center">
              <MessageSquareQuote className="text-muted-foreground/40 mx-auto size-9" />
              <h3 className="mt-3 text-lg font-semibold">
                Client stories are on the way
              </h3>
              <p className="text-muted-foreground mt-1 text-sm">
                Published testimonials will appear here.
              </p>
            </div>
          )
        )}

        {!loading && !error && pages > 1 && (
          <nav
            aria-label="Testimonial pages"
            className="bg-card mt-6 flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-muted-foreground px-2 text-xs">
              Page {page} of {pages} <span className="mx-1">·</span> Showing{' '}
              {Math.min((page - 1) * pageSize + 1, total)}–
              {Math.min(page * pageSize, total)} of {total}
            </p>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                onClick={() => setPage((value) => value - 1)}
                disabled={page <= 1}
                className="hover:bg-muted inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:opacity-40"
              >
                <ArrowLeft className="size-4" />
                Previous
              </button>
              <div
                className="flex items-center gap-1.5"
                aria-label={`Page ${page} of ${pages}`}
              >
                {Array.from({ length: pages }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setPage(index + 1)}
                    aria-label={`Go to testimonial page ${index + 1}`}
                    aria-current={page === index + 1 ? 'page' : undefined}
                    className={`size-2.5 rounded-full transition ${page === index + 1 ? 'bg-primary ring-primary/10 ring-4' : 'bg-muted-foreground/25 hover:bg-primary/50'}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setPage((value) => value + 1)}
                disabled={page >= pages}
                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition disabled:opacity-40"
              >
                Next
                <ArrowRight className="size-4" />
              </button>
            </div>
          </nav>
        )}

        <div className="bg-card mt-9 flex flex-col items-center justify-between gap-4 rounded-3xl border p-5 sm:flex-row sm:px-7">
          <div>
            <h3 className="font-semibold">
              Have a project you’re excited about?
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Let’s talk about what you want to build.
            </p>
          </div>
          <Link
            href="/request"
            className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
          >
            Start a project <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({
  testimonial,
  featured,
}: {
  testimonial: Testimonial;
  featured: boolean;
}) {
  const initials =
    testimonial.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'C';
  const stars = Math.max(1, Math.min(5, Number(testimonial.rating) || 5));
  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-3xl border p-5 shadow-sm sm:p-6 ${featured ? 'border-indigo-300/30 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-xl shadow-indigo-500/25 lg:col-span-2 lg:p-8' : 'bg-card'}`}
    >
      {featured && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-5 size-48 rounded-full border border-white/10"
          />
        </>
      )}
      <div className="relative flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold tracking-wider uppercase ${featured ? 'border-white/15 bg-white/[0.06] text-white/75' : 'bg-muted/50 text-muted-foreground'}`}
        >
          <span
            className={`size-1.5 rounded-full ${featured ? 'bg-emerald-300' : 'bg-primary/60'}`}
          />
          {testimonial.project || 'Client story'}
        </span>
        {testimonial.verified && (
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-medium ${featured ? 'text-emerald-200' : 'text-emerald-700'}`}
          >
            <BadgeCheck className="size-3.5" />
            Verified
          </span>
        )}
      </div>
      <div
        className="relative mt-6 flex items-center gap-1"
        aria-label={`${stars} out of 5 stars`}
      >
        {Array.from({ length: stars }, (_, index) => (
          <Star key={index} className="size-4 fill-amber-400 text-amber-400" />
        ))}
        <span
          className={`ml-1 text-xs ${featured ? 'text-white/60' : 'text-muted-foreground'}`}
        >
          {stars}.0
        </span>
      </div>
      <blockquote
        className={`relative mt-4 flex-1 text-base leading-7 ${featured ? 'font-medium sm:text-xl sm:leading-8' : 'text-muted-foreground'}`}
      >
        <span
          aria-hidden="true"
          className={`mr-1 font-serif text-2xl ${featured ? 'text-cyan-200' : 'text-primary'}`}
        >
          “
        </span>
        {testimonial.content}
        <span
          aria-hidden="true"
          className={`ml-1 font-serif text-2xl ${featured ? 'text-cyan-200' : 'text-primary'}`}
        >
          ”
        </span>
      </blockquote>
      <footer
        className={`relative mt-6 flex items-center gap-3 border-t pt-5 ${featured ? 'border-white/15' : 'border-border'}`}
      >
        {testimonial.avatar ? (
          <img
            src={testimonial.avatar}
            alt=""
            loading="lazy"
            className={`size-11 shrink-0 rounded-full object-cover ${featured ? 'ring-2 ring-white/20' : 'ring-border ring-1'}`}
          />
        ) : (
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold ${featured ? 'bg-white/10 text-white ring-2 ring-white/15' : 'bg-primary/10 text-primary'}`}
          >
            {initials}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-sm font-semibold ${featured ? 'text-white' : 'text-foreground'}`}
          >
            {testimonial.name}
          </p>
          <p
            className={`mt-0.5 truncate text-xs ${featured ? 'text-white/60' : 'text-muted-foreground'}`}
          >
            {[testimonial.role, testimonial.company]
              .filter(Boolean)
              .join(' · ') || 'Client'}
          </p>
        </div>
        {testimonial.location && (
          <span
            className={`hidden shrink-0 items-center gap-1 text-[10px] sm:inline-flex ${featured ? 'text-white/55' : 'text-muted-foreground'}`}
          >
            <MapPin className="size-3" />
            {testimonial.location}
          </span>
        )}
      </footer>
    </article>
  );
}

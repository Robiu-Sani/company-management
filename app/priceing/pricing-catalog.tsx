'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  PricingPlanCard,
  type PublicPricingPlan,
} from '@/app/components/pricing-plan-card';

const pageSize = 9;
const types = [
  'monthly',
  'yearly',
  'perperson',
  'userbase',
  'custom',
  'builded',
];
const typeLabels: Record<string, string> = {
  monthly: 'Monthly',
  yearly: 'Yearly',
  perperson: 'Per person',
  userbase: 'By team size',
  custom: 'Custom',
  builded: 'One-time',
};

export function PricingCatalog() {
  const [plans, setPlans] = useState<PublicPricingPlan[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [type, setType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const query = new URLSearchParams({
      status: 'published',
      page: String(page),
      limit: String(pageSize),
    });
    if (type !== 'all') query.set('type', type);
    try {
      const response = await fetch(`/api/priceing?${query}`, {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || 'Pricing plans could not be loaded.');
      setPlans(result.data || []);
      setTotal(result.pagination?.total || 0);
      setPages(Math.max(1, result.pagination?.totalPages || 1));
    } catch (issue) {
      setError(
        issue instanceof Error
          ? issue.message
          : 'Pricing plans could not be loaded.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, type]);
  useEffect(() => {
    void load();
  }, [load]);
  function chooseType(value: string) {
    setType(value);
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
              Clear options, no guesswork
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Plans that fit
              <br />
              <span className="text-cyan-200">the way you work.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
              Compare current offers, included features, and pricing details.
              Every published plan comes directly from our live pricing catalog.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4">
              <CircleDollarSign className="size-5 text-cyan-200" />
              <p className="mt-3 text-2xl font-semibold tabular-nums">
                {total}
              </p>
              <p className="mt-1 text-xs text-white/55">Published plans</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4">
              <BadgeCheck className="size-5 text-emerald-200" />
              <p className="mt-3 text-2xl font-semibold">Live</p>
              <p className="mt-1 text-xs text-white/55">Updated catalog</p>
            </div>
          </div>
        </div>
      </header>
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
              Pricing catalog
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Find your fit
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Plan details, tiers, and included features in one place.
            </p>
          </div>
          <label className="bg-card flex h-11 items-center gap-2 rounded-xl border px-3">
            <span className="text-muted-foreground text-xs">Show</span>
            <select
              value={type}
              onChange={(event) => chooseType(event.target.value)}
              className="max-w-48 bg-transparent text-sm font-medium outline-none"
            >
              <option value="all">All plan types</option>
              {types.map((value) => (
                <option key={value} value={value}>
                  {typeLabels[value]}
                </option>
              ))}
            </select>
          </label>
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
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="bg-card h-[480px] animate-pulse rounded-3xl border"
              />
            ))}
          </div>
        ) : plans.length ? (
          <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <PricingPlanCard key={plan._id} plan={plan} />
            ))}
          </div>
        ) : (
          !error && (
            <div className="bg-card rounded-3xl border border-dashed px-5 py-16 text-center">
              <CircleDollarSign className="text-muted-foreground/40 mx-auto size-9" />
              <h3 className="mt-3 text-lg font-semibold">
                No plans in this category yet
              </h3>
              <p className="text-muted-foreground mt-1 text-sm">
                Choose another plan type or ask us for a custom quote.
              </p>
            </div>
          )
        )}
        {!loading && total > pageSize && (
          <nav
            aria-label="Pricing pages"
            className="bg-card flex items-center justify-between rounded-2xl border p-3"
          >
            <span className="text-muted-foreground px-2 text-xs">
              Showing {((page - 1) * pageSize + 1).toLocaleString()}–
              {Math.min(page * pageSize, total).toLocaleString()} of{' '}
              {total.toLocaleString()} plans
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
            Need a plan made around you?
          </h2>
          <p className="text-muted-foreground mt-1 max-w-xl text-sm leading-6">
            Tell us about your project and we’ll help you figure out a sensible
            scope and next step.
          </p>
        </div>
        <a
          href="/request"
          className="bg-primary text-primary-foreground inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
        >
          Request a custom quote <ArrowRight className="size-4" />
        </a>
      </section>
    </main>
  );
}

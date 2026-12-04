'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CircleDollarSign,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  PricingPlanCard,
  type PublicPricingPlan,
} from '@/app/components/pricing-plan-card';

export default function PricingSection() {
  const [plans, setPlans] = useState<PublicPricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function loadPlans() {
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(
        '/api/priceing?status=published&limit=3&page=1',
        { cache: 'no-store' },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error('Pricing could not be loaded');
      setPlans(result.data || []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPlans();
  }, []);

  return (
    <section
      aria-labelledby="home-pricing-title"
      className="bg-background relative isolate overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="bg-primary/5 pointer-events-none absolute top-20 -left-40 -z-10 size-96 rounded-full blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 size-96 rounded-full bg-blue-500/5 blur-[120px]"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="bg-card text-primary inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold">
            <Sparkles className="size-3.5" />
            Published pricing
          </span>
          <h2
            id="home-pricing-title"
            className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl"
          >
            A clear path to{' '}
            <span className="text-primary">your next build.</span>
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-sm leading-7 sm:text-base">
            Compare the plans currently available. Features and prices are kept
            in sync with our live pricing catalog.
          </p>
        </div>
        {loading ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-card h-[420px] animate-pulse rounded-3xl border"
              />
            ))}
          </div>
        ) : plans.length ? (
          <div className="mt-10 grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <PricingPlanCard key={plan._id} plan={plan} compact />
            ))}
          </div>
        ) : (
          <div className="bg-card mx-auto mt-10 max-w-xl rounded-3xl border border-dashed px-5 py-10 text-center">
            <CircleDollarSign className="text-muted-foreground/45 mx-auto size-8" />
            <h3 className="mt-3 font-semibold">
              {error
                ? 'Pricing is taking a moment'
                : 'Custom plans are available'}
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {error
                ? 'We couldn’t load the published plans right now.'
                : 'Tell us what you are building and we’ll help scope the right option.'}
            </p>
            {error && (
              <button
                onClick={() => void loadPlans()}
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
            href="/priceing"
            className="group bg-primary text-primary-foreground shadow-primary/10 hover:bg-primary/90 inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5"
          >
            See all pricing{' '}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="text-muted-foreground text-xs">
            Need something different?{' '}
            <Link
              href="/request"
              className="text-primary font-medium hover:underline"
            >
              Request a custom quote
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

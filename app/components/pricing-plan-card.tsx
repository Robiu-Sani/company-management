import Link from 'next/link';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import type { IPricing } from '@/app/models/Pricing';

export type PublicPricingPlan = IPricing & { _id: string };

function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency: currency || 'BDT',
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency || 'BDT'} ${value.toLocaleString()}`;
  }
}

function priceText(plan: PublicPricingPlan) {
  if (plan.customQuote || plan.pricingType === 'custom')
    return { amount: 'Custom', unit: 'tailored quote' };
  if (plan.pricingType === 'userbase' && plan.tiers?.length) {
    const firstTier = [...plan.tiers].sort((a, b) => a.price - b.price)[0];
    return {
      amount: `${money(firstTier.price, plan.currency)}+`,
      unit: 'based on team size',
    };
  }
  const amount = money(Number(plan.price) || 0, plan.currency);
  const units: Record<string, string> = {
    monthly: '/ month',
    yearly: '/ year',
    perperson: '/ person',
    userbase: '/ user',
    builded: 'one time',
    custom: 'tailored quote',
  };
  return { amount, unit: units[plan.pricingType] || '' };
}

export function PricingPlanCard({
  plan,
  compact = false,
}: {
  plan: PublicPricingPlan;
  compact?: boolean;
}) {
  const featured = Boolean(plan.highlighted || plan.popular);
  const price = priceText(plan);
  const features = (plan.features || []).filter(Boolean);
  const allTiers = plan.pricingType === 'userbase' ? plan.tiers || [] : [];
  const tiers = compact ? allTiers.slice(0, 2) : allTiers;
  const requestedHref =
    plan.buttonLink?.trim() || `/request?plan=${encodeURIComponent(plan.slug)}`;
  const href = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(requestedHref)
    ? requestedHref
    : `/request?plan=${encodeURIComponent(plan.slug)}`;
  const external = /^https?:\/\//i.test(href);

  return (
    <article
      className={`group bg-card relative flex h-full flex-col overflow-hidden rounded-3xl border transition duration-300 hover:-translate-y-1 hover:shadow-xl ${featured ? 'border-primary/45 shadow-primary/10 shadow-lg' : 'border-border/80 hover:border-primary/25 shadow-sm'}`}
    >
      {featured && (
        <div className="from-primary/40 via-primary to-primary/30 absolute inset-x-0 top-0 h-1 bg-gradient-to-r" />
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span
            className={`grid size-11 place-items-center rounded-2xl ${featured ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'}`}
          >
            <Sparkles className="size-5" />
          </span>
          {(plan.popular || plan.highlighted) && (
            <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              {plan.popular ? 'Popular choice' : 'Featured'}
            </span>
          )}
        </div>
        <h2 className="mt-5 text-xl font-semibold tracking-tight">
          {plan.name}
        </h2>
        {plan.subtitle && (
          <p className="text-primary mt-1 text-sm font-medium">
            {plan.subtitle}
          </p>
        )}
        {plan.description && (
          <p className="text-muted-foreground mt-3 min-h-10 text-sm leading-6">
            {plan.description}
          </p>
        )}
        <div className="mt-5 border-y py-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {price.amount}
            </span>
            <span className="text-muted-foreground text-xs">{price.unit}</span>
          </div>
          {plan.yearlyDiscount > 0 && (
            <p className="mt-2 inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
              Save {plan.yearlyDiscount}% yearly
            </p>
          )}
          {plan.pricingType === 'userbase' &&
            (plan.minUsers || plan.maxUsers) && (
              <p className="text-muted-foreground mt-2 text-xs">
                {plan.minUsers || 1}
                {plan.maxUsers ? `–${plan.maxUsers}` : '+'} users
              </p>
            )}
        </div>
        {tiers.length > 0 && (
          <div className="bg-muted/40 mt-4 rounded-xl p-3">
            <p className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wider uppercase">
              Team tiers
            </p>
            <div className="space-y-2">
              {tiers.map((tier, index) => (
                <div
                  key={`${tier.minUsers}-${tier.maxUsers}-${index}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate">
                    {tier.label ||
                      `${tier.minUsers}${tier.maxUsers ? `–${tier.maxUsers}` : '+'} people`}
                  </span>
                  <span className="shrink-0 font-medium">
                    {money(tier.price, plan.currency)}
                  </span>
                </div>
              ))}
            </div>
            {compact && allTiers.length > tiers.length && (
              <p className="text-muted-foreground mt-2 text-[10px]">
                +{allTiers.length - tiers.length} more tiers
              </p>
            )}
          </div>
        )}
        <div className="mt-5 flex-1">
          <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
            What’s included
          </p>
          {features.length ? (
            <ul className="space-y-2.5">
              {features
                .slice(0, compact ? 5 : features.length)
                .map((feature, index) => (
                  <li
                    key={`${feature}-${index}`}
                    className="flex items-start gap-2.5 text-sm leading-5"
                  >
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-700">
                      <Check className="size-3" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">
              Project details are scoped to your needs.
            </p>
          )}
          {compact && features.length > 5 && (
            <p className="text-muted-foreground mt-3 pl-6 text-xs">
              +{features.length - 5} more features
            </p>
          )}
        </div>
        {external ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className={`mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${featured ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-background hover:bg-muted border'}`}
          >
            {plan.buttonText || 'Get started'}
            <ArrowUpRight className="size-4" />
          </a>
        ) : (
          <Link
            href={href}
            className={`mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${featured ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-background hover:bg-muted border'}`}
          >
            {plan.buttonText || 'Get started'}
            <ArrowUpRight className="size-4" />
          </Link>
        )}
      </div>
    </article>
  );
}

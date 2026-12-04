'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

type Tier = {
  minUsers: number;
  maxUsers: number | null;
  price: number;
  label?: string;
};
type Pricing = {
  _id: string;
  name: string;
  slug: string;
  subtitle?: string;
  description?: string;
  pricingType: string;
  price: number;
  currency: string;
  yearlyDiscount: number;
  minUsers: number;
  maxUsers: number | null;
  tiers: Tier[];
  features: string[];
  customQuote: boolean;
  buttonText: string;
  buttonLink: string;
  highlighted: boolean;
  popular: boolean;
  status: 'draft' | 'published';
  order: number;
  createdAt?: string;
};
type Form = Omit<Pricing, '_id' | 'createdAt' | 'tiers' | 'features'> & {
  tiersText: string;
  featuresText: string;
};
const initial: Form = {
  name: '',
  slug: '',
  subtitle: '',
  description: '',
  pricingType: 'monthly',
  price: 0,
  currency: 'BDT',
  yearlyDiscount: 0,
  minUsers: 1,
  maxUsers: null,
  tiersText: '',
  featuresText: '',
  customQuote: false,
  buttonText: 'Get Started',
  buttonLink: '/contact',
  highlighted: false,
  popular: false,
  status: 'draft',
  order: 0,
};
const types = [
  'monthly',
  'yearly',
  'perperson',
  'userbase',
  'custom',
  'builded',
];
const human = (value: string) =>
  value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const escapeHtml = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ] || char,
  );

function toForm(item?: Pricing): Form {
  if (!item) return { ...initial };
  return {
    name: item.name,
    slug: item.slug,
    subtitle: item.subtitle || '',
    description: item.description || '',
    pricingType: item.pricingType,
    price: item.price,
    currency: item.currency,
    yearlyDiscount: item.yearlyDiscount,
    minUsers: item.minUsers,
    maxUsers: item.maxUsers,
    tiersText: (item.tiers || [])
      .map(
        (t) => `${t.minUsers}|${t.maxUsers ?? ''}|${t.price}|${t.label || ''}`,
      )
      .join('\n'),
    featuresText: (item.features || []).join('\n'),
    customQuote: item.customQuote,
    buttonText: item.buttonText,
    buttonLink: item.buttonLink,
    highlighted: item.highlighted,
    popular: item.popular,
    status: item.status,
    order: item.order,
  };
}

function payload(form: Form) {
  const tiers = form.tiersText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [minUsers, maxUsers, price, label] = line
        .split('|')
        .map((part) => part.trim());
      return {
        minUsers: Number(minUsers),
        maxUsers: maxUsers ? Number(maxUsers) : null,
        price: Number(price),
        label: label || '',
      };
    });
  return {
    ...form,
    maxUsers:
      form.maxUsers === null || Number.isNaN(Number(form.maxUsers))
        ? null
        : Number(form.maxUsers),
    tiers,
    features: form.featuresText
      .split('\n')
      .map((feature) => feature.trim())
      .filter(Boolean),
  };
}

export function PricingManager() {
  const [items, setItems] = useState<Pricing[]>([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Pricing | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Form>({ ...initial });

  const load = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      type?: string;
      status?: string;
    }) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(overrides?.page ?? page),
        limit: '50',
      });
      const term = overrides?.search ?? search;
      const selectedType = overrides?.type ?? type;
      const selectedStatus = overrides?.status ?? status;
      if (term) query.set('search', term);
      if (selectedType !== 'all') query.set('type', selectedType);
      if (selectedStatus !== 'all') query.set('status', selectedStatus);
      try {
        const response = await fetch(`/api/priceing?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load pricing plans');
        setItems(result.data || []);
        setPages(Math.max(1, result.pagination?.totalPages || 1));
        setStats(result.stats || { total: 0, published: 0, drafts: 0 });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Could not load pricing plans',
        );
      } finally {
        setLoading(false);
      }
    },
    [page, search, type, status],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  function openCreate() {
    setEditing(null);
    setForm({ ...initial });
    setFormOpen(true);
  }
  function openEdit(item: Pricing) {
    setEditing(item);
    setForm(toForm(item));
    setFormOpen(true);
  }
  function closeForm() {
    if (!saving) {
      setEditing(null);
      setForm({ ...initial });
      setFormOpen(false);
    }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editing ? `/api/priceing/${editing._id}` : '/api/priceing',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload(form)),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save pricing plan');
      toast.success(editing ? 'Pricing plan updated' : 'Pricing plan created');
      setEditing(null);
      setForm({ ...initial });
      setFormOpen(false);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save pricing plan',
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: Pricing) {
    if (!window.confirm(`Delete “${item.name}”? This cannot be undone.`))
      return;
    try {
      const response = await fetch(`/api/priceing/${item._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not delete pricing plan');
      toast.success('Pricing plan deleted');
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not delete pricing plan',
      );
    }
  }
  async function printAll() {
    const popup = window.open('', '_blank', 'width=1100,height=800');
    if (!popup) {
      toast.error('Allow pop-ups to print pricing plans.');
      return;
    }
    try {
      const all: Pricing[] = [];
      let current = 1;
      let totalPages = 1;
      do {
        const query = new URLSearchParams({
          page: String(current),
          limit: '100',
        });
        if (search) query.set('search', search);
        if (type !== 'all') query.set('type', type);
        if (status !== 'all') query.set('status', status);
        const response = await fetch(`/api/priceing?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not prepare print view');
        all.push(...(result.data || []));
        totalPages = result.pagination?.totalPages || 1;
        current++;
      } while (current <= totalPages);
      const rows = all
        .map(
          (item) =>
            `<tr><td><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.slug)}</small></td><td>${escapeHtml(human(item.pricingType))}</td><td>${item.customQuote ? 'Custom quote' : `${escapeHtml(item.currency)} ${Number(item.price).toLocaleString()}`}</td><td>${escapeHtml(item.status)}</td><td>${escapeHtml(item.features.join(', '))}</td></tr>`,
        )
        .join('');
      popup.document.write(
        `<!doctype html><html><head><title>Pricing plans</title><meta charset="utf-8"><style>body{font:14px Arial;color:#172033;margin:32px}h1{margin-bottom:4px}p{color:#64748b}table{width:100%;border-collapse:collapse;margin-top:22px}th,td{text-align:left;border-bottom:1px solid #ddd;padding:10px;vertical-align:top}th{background:#f1f5f9;text-transform:uppercase;font-size:11px}small{display:block;color:#64748b;margin-top:4px}@media print{body{margin:12mm}}</style></head><body><h1>Pricing plans</h1><p>${all.length} plans · Printed ${new Date().toLocaleString()}</p><table><thead><tr><th>Plan</th><th>Type</th><th>Price</th><th>Status</th><th>Features</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
    } catch (error) {
      popup.close();
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not print pricing plans',
      );
    }
  }
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  const visiblePage = (next: number) => {
    setPage(next);
    void load({ page: next });
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div>
          <p className="text-muted-foreground text-sm">Offers and billing</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Pricing plans
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Create, organize, and publish the plans shown on your site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void printAll()}
            className="hover:bg-muted inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium"
          >
            <Printer className="size-4" />
            Print all
          </button>
          <button
            onClick={openCreate}
            className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
          >
            <Plus className="size-4" />
            Create plan
          </button>
        </div>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          ['All plans', stats.total],
          ['Published', stats.published],
          ['Drafts', stats.drafts],
        ].map(([label, value]) => (
          <article
            key={String(label)}
            className="bg-card rounded-2xl border p-4"
          >
            <CircleDollarSign className="text-primary size-5" />
            <p className="text-muted-foreground mt-3 text-sm">{label}</p>
            <p className="mt-1 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </section>
      <section className="bg-card grid gap-3 rounded-2xl border p-3 sm:grid-cols-[1fr_190px_150px] sm:p-4">
        <label className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search plans, details, features…"
            className="bg-background focus:ring-primary/30 h-10 w-full rounded-xl border pr-3 pl-9 text-sm outline-none focus:ring-2"
          />
        </label>
        <select
          value={type}
          onChange={(event) => {
            setType(event.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All plan types</option>
          {types.map((value) => (
            <option key={value} value={value}>
              {human(value)}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <header className="flex items-center justify-between border-b px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Plan catalog</h2>
            <p className="text-muted-foreground text-xs">
              Page {page} of {pages} · 50 plans per page
            </p>
          </div>
          <span className="bg-muted rounded-full px-3 py-1 text-xs">
            {items.length} shown
          </span>
        </header>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-5 py-3">Plan</th>
                <th className="px-4 py-3">Type / price</th>
                <th className="px-4 py-3">Features</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-muted-foreground p-10 text-center"
                  >
                    Loading plans…
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        /{item.slug} · Order {item.order}
                      </p>
                      <p className="text-muted-foreground mt-1 max-w-xs truncate text-xs">
                        {item.subtitle || item.description}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium">{human(item.pricingType)}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {item.customQuote
                          ? 'Custom quote'
                          : `${item.currency} ${Number(item.price).toLocaleString()}`}
                      </p>
                    </td>
                    <td className="text-muted-foreground max-w-xs px-4 py-4 text-xs">
                      {item.features.slice(0, 3).join(' · ') ||
                        'No features listed'}
                      {item.features.length > 3
                        ? ` · +${item.features.length - 3} more`
                        : ''}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}
                      >
                        {human(item.status)}
                      </span>
                      {item.popular && (
                        <p className="text-primary mt-2 text-[11px]">Popular</p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => void remove(item)}
                          className="text-destructive hover:bg-destructive/10 grid size-9 place-items-center rounded-lg border"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
              {!loading && !items.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-muted-foreground p-12 text-center"
                  >
                    No pricing plans match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="divide-y md:hidden">
          {loading ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Loading plans…
            </p>
          ) : (
            items.map((item) => (
              <article key={item._id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{item.name}</h3>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {human(item.pricingType)} ·{' '}
                      {item.customQuote
                        ? 'Custom quote'
                        : `${item.currency} ${Number(item.price).toLocaleString()}`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}
                  >
                    {human(item.status)}
                  </span>
                </div>
                <p className="text-muted-foreground line-clamp-2 text-sm">
                  {item.subtitle ||
                    item.description ||
                    item.features.join(' · ')}
                </p>
                <div className="flex justify-end gap-2 border-t pt-3">
                  <button
                    onClick={() => openEdit(item)}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"
                  >
                    <Pencil className="size-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => void remove(item)}
                    className="text-destructive inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
          {!loading && !items.length && (
            <p className="text-muted-foreground p-10 text-center text-sm">
              No pricing plans match these filters.
            </p>
          )}
        </div>
        <footer className="flex items-center justify-end gap-2 border-t p-3">
          <button
            disabled={page <= 1}
            onClick={() => visiblePage(page - 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-muted-foreground px-2 text-sm">
            {page} / {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => visiblePage(page + 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </footer>
      </section>
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <form
            onSubmit={save}
            className="bg-background max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Pricing setup
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Edit plan' : 'Create a plan'}
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Fill in the details shown on the public pricing page.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
                aria-label="Close form"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Plan name
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Slug
                <input
                  value={form.slug}
                  onChange={(e) => update('slug', e.target.value)}
                  placeholder="Generated from the plan name"
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Subtitle
                <input
                  value={form.subtitle}
                  onChange={(e) => update('subtitle', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Plan type
                <select
                  value={form.pricingType}
                  onChange={(e) => update('pricingType', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                >
                  {types.map((item) => (
                    <option key={item} value={item}>
                      {human(item)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Price
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => update('price', Number(e.target.value))}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Currency
                <input
                  maxLength={8}
                  value={form.currency}
                  onChange={(e) =>
                    update('currency', e.target.value.toUpperCase())
                  }
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Yearly discount (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.yearlyDiscount}
                  onChange={(e) =>
                    update('yearlyDiscount', Number(e.target.value))
                  }
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Display order
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', Number(e.target.value))}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              {form.pricingType === 'userbase' && (
                <>
                  <label className="space-y-1.5 text-sm font-medium">
                    Minimum users
                    <input
                      type="number"
                      min="1"
                      value={form.minUsers}
                      onChange={(e) =>
                        update('minUsers', Number(e.target.value))
                      }
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Maximum users (optional)
                    <input
                      type="number"
                      min="1"
                      value={form.maxUsers ?? ''}
                      onChange={(e) =>
                        update(
                          'maxUsers',
                          e.target.value ? Number(e.target.value) : null,
                        )
                      }
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                </>
              )}
              <label className="space-y-1.5 text-sm font-medium">
                Button label
                <input
                  value={form.buttonText}
                  onChange={(e) => update('buttonText', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Button URL
                <input
                  value={form.buttonLink}
                  onChange={(e) => update('buttonLink', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Features{' '}
                <span className="text-muted-foreground font-normal">
                  (one per line)
                </span>
                <textarea
                  rows={5}
                  value={form.featuresText}
                  onChange={(e) => update('featuresText', e.target.value)}
                  className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                User tiers{' '}
                <span className="text-muted-foreground font-normal">
                  (min | max | price | label)
                </span>
                <textarea
                  rows={5}
                  value={form.tiersText}
                  onChange={(e) => update('tiersText', e.target.value)}
                  placeholder={'1 | 10 | 500 | Starter\n11 | 50 | 1200 | Team'}
                  className="bg-background w-full rounded-xl border px-3 py-2 font-mono text-xs font-normal"
                />
              </label>
              <label className="flex h-10 items-center gap-2 rounded-xl border px-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.customQuote}
                  onChange={(e) => update('customQuote', e.target.checked)}
                />
                Use custom quote
              </label>
              <label className="flex h-10 items-center gap-2 rounded-xl border px-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.highlighted}
                  onChange={(e) => update('highlighted', e.target.checked)}
                />
                Highlight this plan
              </label>
              <label className="flex h-10 items-center gap-2 rounded-xl border px-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.popular}
                  onChange={(e) => update('popular', e.target.checked)}
                />
                Mark as popular
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Visibility
                <select
                  value={form.status}
                  onChange={(e) =>
                    update('status', e.target.value as Form['status'])
                  }
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
            </div>
            <footer className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForm}
                className="h-10 rounded-xl border px-4 text-sm"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="bg-primary text-primary-foreground h-10 rounded-xl px-5 text-sm font-semibold disabled:opacity-50"
              >
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create plan'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

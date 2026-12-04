'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  MessageSquareQuote,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ImageUploadDropzone } from '@/components/image-upload-dropzone';

type Testimonial = {
  _id: string;
  name: string;
  slug: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
  project: string;
  projectLink: string;
  companyWebsite: string;
  location: string;
  featured: boolean;
  verified: boolean;
  status: 'draft' | 'published';
  order: number;
  createdAt?: string;
};

type Form = Omit<Testimonial, '_id' | 'createdAt'>;

const initial: Form = {
  name: '',
  slug: '',
  role: '',
  company: '',
  avatar: '',
  content: '',
  rating: 5,
  project: '',
  projectLink: '',
  companyWebsite: '',
  location: '',
  featured: false,
  verified: false,
  status: 'draft',
  order: 0,
};

const inputClass =
  'h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none transition focus:border-primary/50 focus:ring-4 focus:ring-primary/10';

function toForm(item?: Testimonial): Form {
  if (!item) return { ...initial };
  return {
    name: item.name || '',
    slug: item.slug || '',
    role: item.role || '',
    company: item.company || '',
    avatar: item.avatar || '',
    content: item.content || '',
    rating: item.rating || 5,
    project: item.project || '',
    projectLink: item.projectLink || '',
    companyWebsite: item.companyWebsite || '',
    location: item.location || '',
    featured: Boolean(item.featured),
    verified: Boolean(item.verified),
    status: item.status || 'draft',
    order: item.order || 0,
  };
}

export function TestimonialManager() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Form>({ ...initial });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ page: String(page), limit: '12' });
      if (search.trim()) query.set('search', search.trim());
      if (status !== 'all') query.set('status', status);
      const response = await fetch(`/api/testimonial?${query}`, {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not load testimonials.');
      }
      setItems(result.data || []);
      setPages(Math.max(1, result.pagination?.totalPages || 1));
      setStats(result.stats || { total: 0, published: 0, drafts: 0 });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load testimonials.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  function openCreate() {
    setEditing(null);
    setForm({ ...initial });
    setFormOpen(true);
  }

  function openEdit(item: Testimonial) {
    setEditing(item);
    setForm(toForm(item));
    setFormOpen(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editing ? `/api/testimonial/${editing._id}` : '/api/testimonial',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not save testimonial.');
      }
      toast.success(editing ? 'Testimonial updated.' : 'Testimonial created.');
      setFormOpen(false);
      setEditing(null);
      setForm({ ...initial });
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save testimonial.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Testimonial) {
    if (!window.confirm(`Delete the testimonial from ${item.name}?`)) return;
    try {
      const response = await fetch(`/api/testimonial/${item._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not delete testimonial.');
      }
      toast.success('Testimonial deleted.');
      if (items.length === 1 && page > 1) setPage((value) => value - 1);
      else await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not delete testimonial.',
      );
    }
  }

  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
            Content management
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Testimonials
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Review feedback, edit entries, and choose which testimonials appear
            on the home page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold shadow-sm"
        >
          <Plus className="size-4" /> Add testimonial
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['All testimonials', stats.total],
          ['Published', stats.published],
          ['Drafts', stats.drafts],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-card p-4 shadow-sm">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search people, companies, or feedback"
              aria-label="Search testimonials"
              className={`${inputClass} pl-10`}
            />
          </label>
          <select
            aria-label="Filter testimonials by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className={`${inputClass} sm:w-44`}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((index) => (
              <div key={index} className="bg-muted/60 h-20 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : items.length ? (
          <div className="divide-y">
            {items.map((item) => (
              <article
                key={item._id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt=""
                      className="size-12 shrink-0 rounded-full border object-cover"
                    />
                  ) : (
                    <div className="bg-primary/10 text-primary grid size-12 shrink-0 place-items-center rounded-full">
                      <MessageSquareQuote className="size-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-semibold">{item.name}</h2>
                      {item.verified && (
                        <BadgeCheck
                          className="size-4 text-emerald-600"
                          aria-label="Verified"
                        />
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 truncate text-xs">
                      {[item.role, item.company, item.project]
                        .filter(Boolean)
                        .join(' · ') || 'No role or project details'}
                    </p>
                    <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
                      {item.content}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-600"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    <Star className="size-3.5 fill-current" /> {item.rating}/5
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium hover:bg-muted"
                    >
                      <Pencil className="size-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(item)}
                      aria-label={`Delete testimonial from ${item.name}`}
                      className="grid size-9 place-items-center rounded-lg border text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-5 py-16 text-center">
            <MessageSquareQuote className="text-muted-foreground/40 mx-auto size-9" />
            <h2 className="mt-3 font-semibold">No testimonials found</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Add client feedback to build your testimonials collection.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between border-t p-3">
          <p className="text-muted-foreground px-2 text-xs">
            Page {page} of {pages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="h-9 rounded-lg border px-3 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pages || loading}
              onClick={() => setPage((value) => Math.min(pages, value + 1))}
              className="h-9 rounded-lg border px-3 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {formOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setFormOpen(false);
            }
          }}
        >
          <form
            onSubmit={save}
            className="max-h-[94dvh] w-full max-w-3xl space-y-5 overflow-y-auto rounded-t-3xl border bg-background p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Client feedback
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Edit testimonial' : 'Add testimonial'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                disabled={saving}
                aria-label="Close testimonial form"
                className="grid size-9 place-items-center rounded-lg border hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Client name
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                URL slug
                <input
                  value={form.slug}
                  onChange={(event) => update('slug', event.target.value)}
                  placeholder="Generated from the client name"
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Role
                <input
                  value={form.role}
                  onChange={(event) => update('role', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Company
                <input
                  value={form.company}
                  onChange={(event) => update('company', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Project
                <input
                  value={form.project}
                  onChange={(event) => update('project', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Location
                <input
                  value={form.location}
                  onChange={(event) => update('location', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Rating
                <select
                  value={form.rating}
                  onChange={(event) => update('rating', Number(event.target.value))}
                  className={inputClass}
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} out of 5
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Display order
                <input
                  type="number"
                  value={form.order}
                  onChange={(event) => update('order', Number(event.target.value))}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Project link
                <input
                  type="url"
                  value={form.projectLink}
                  onChange={(event) => update('projectLink', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Company website
                <input
                  type="url"
                  value={form.companyWebsite}
                  onChange={(event) => update('companyWebsite', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Testimonial
                <textarea
                  required
                  maxLength={3000}
                  rows={5}
                  value={form.content}
                  onChange={(event) => update('content', event.target.value)}
                  className="w-full resize-y rounded-xl border bg-background p-3 text-sm leading-6 outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
                />
              </label>
              <div className="sm:col-span-2">
                <ImageUploadDropzone
                  label="Client avatar"
                  value={form.avatar}
                  onChange={(value) => update('avatar', value)}
                />
              </div>
              <label className="space-y-1.5 text-sm font-medium">
                Publishing status
                <select
                  value={form.status}
                  onChange={(event) =>
                    update('status', event.target.value as Form['status'])
                  }
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 self-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) => update('featured', event.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Featured on home
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.verified}
                    onChange={(event) => update('verified', event.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Verified feedback
                </label>
              </div>
            </div>

            <footer className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setFormOpen(false)}
                className="h-10 rounded-xl border px-4 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-primary text-primary-foreground h-10 rounded-xl px-5 text-sm font-semibold disabled:opacity-60"
              >
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create testimonial'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </div>
  );
}

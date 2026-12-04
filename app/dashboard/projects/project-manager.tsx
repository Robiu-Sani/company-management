'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ImageUploadDropzone } from '@/components/image-upload-dropzone';

type Project = {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  shortTitle: string;
  title: string;
  description: string;
  techs: string[];
  link?: string;
  githubLink?: string;
  category?: string;
  client?: string;
  featured: boolean;
  status: 'draft' | 'published';
  order: number;
  createdAt?: string;
};
type Form = Omit<Project, '_id' | 'createdAt' | 'images' | 'techs'> & {
  images: string[];
  techsText: string;
};
const initial: Form = {
  name: '',
  slug: '',
  images: [],
  shortTitle: '',
  title: '',
  description: '',
  techsText: '',
  link: '',
  githubLink: '',
  category: 'Web Development',
  client: '',
  featured: false,
  status: 'draft',
  order: 0,
};
const escapeHtml = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ] || char,
  );
function toForm(item?: Project): Form {
  return item
    ? {
        name: item.name,
        slug: item.slug,
        images: item.images || [],
        shortTitle: item.shortTitle,
        title: item.title,
        description: item.description,
        techsText: (item.techs || []).join('\n'),
        link: item.link || '',
        githubLink: item.githubLink || '',
        category: item.category || 'Web Development',
        client: item.client || '',
        featured: item.featured,
        status: item.status,
        order: item.order,
      }
    : { ...initial };
}
function payload(form: Form) {
  return {
    ...form,
    images: form.images,
    techs: form.techsText
      .split(/[\n,]/)
      .map((value) => value.trim())
      .filter(Boolean),
  };
}

export function ProjectManager() {
  const [items, setItems] = useState<Project[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [featured, setFeatured] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Form>({ ...initial });

  const load = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      category?: string;
      status?: string;
      featured?: string;
    }) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(overrides?.page ?? page),
        limit: '50',
      });
      const term = overrides?.search ?? search;
      const selectedCategory = overrides?.category ?? category;
      const selectedStatus = overrides?.status ?? status;
      const selectedFeatured = overrides?.featured ?? featured;
      if (term) query.set('search', term);
      if (selectedCategory !== 'all') query.set('category', selectedCategory);
      if (selectedStatus !== 'all') query.set('status', selectedStatus);
      if (selectedFeatured !== 'all') query.set('featured', selectedFeatured);
      try {
        const response = await fetch(`/api/project?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load projects');
        setItems(result.data || []);
        setPages(Math.max(1, result.pagination?.totalPages || 1));
        setTotal(result.pagination?.total || 0);
        setCategories(result.filters?.categories || []);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Could not load projects',
        );
      } finally {
        setLoading(false);
      }
    },
    [page, search, category, status, featured],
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
  function openEdit(item: Project) {
    setEditing(item);
    setForm(toForm(item));
    setFormOpen(true);
  }
  function closeForm() {
    if (!saving) {
      setFormOpen(false);
      setEditing(null);
      setForm({ ...initial });
    }
  }
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editing ? `/api/project/${editing._id}` : '/api/project',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload(form)),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save project');
      toast.success(editing ? 'Project updated' : 'Project created');
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save project',
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: Project) {
    if (!window.confirm(`Delete “${item.name}”? This cannot be undone.`))
      return;
    try {
      const response = await fetch(`/api/project/${item._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not delete project');
      toast.success('Project deleted');
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not delete project',
      );
    }
  }
  async function printAll() {
    const popup = window.open('', '_blank', 'width=1100,height=800');
    if (!popup) {
      toast.error('Allow pop-ups to print projects.');
      return;
    }
    try {
      const all: Project[] = [];
      let current = 1;
      let totalPages = 1;
      do {
        const query = new URLSearchParams({
          page: String(current),
          limit: '100',
        });
        if (search) query.set('search', search);
        if (category !== 'all') query.set('category', category);
        if (status !== 'all') query.set('status', status);
        if (featured !== 'all') query.set('featured', featured);
        const response = await fetch(`/api/project?${query}`, {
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
            `<tr><td><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.slug)}</small></td><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.category || '—')}</td><td>${escapeHtml(item.techs.join(', '))}</td><td>${escapeHtml(item.status)}${item.featured ? ' · Featured' : ''}</td><td>${escapeHtml(item.link || '—')}</td></tr>`,
        )
        .join('');
      popup.document.write(
        `<!doctype html><html><head><title>Projects</title><meta charset="utf-8"><style>body{font:14px Arial;color:#172033;margin:32px}h1{margin-bottom:4px}p{color:#64748b}table{width:100%;border-collapse:collapse;margin-top:22px}th,td{text-align:left;border-bottom:1px solid #ddd;padding:10px;vertical-align:top}th{background:#f1f5f9;text-transform:uppercase;font-size:11px}small{display:block;color:#64748b;margin-top:4px}@media print{body{margin:12mm}}</style></head><body><h1>Projects</h1><p>${all.length} projects · Printed ${new Date().toLocaleString()}</p><table><thead><tr><th>Project</th><th>Title</th><th>Category</th><th>Technology</th><th>Status</th><th>Live link</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
    } catch (error) {
      popup.close();
      toast.error(
        error instanceof Error ? error.message : 'Could not print projects',
      );
    }
  }
  const visiblePage = (next: number) => {
    setPage(next);
    void load({ page: next });
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div>
          <p className="text-muted-foreground text-sm">Portfolio management</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Projects
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Manage portfolio entries, featured work, and project links.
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
            Create project
          </button>
        </div>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        <article className="bg-card rounded-2xl border p-4">
          <FolderKanban className="text-primary size-5" />
          <p className="text-muted-foreground mt-3 text-sm">
            Matching projects
          </p>
          <p className="mt-1 text-2xl font-semibold">{total}</p>
        </article>
        <article className="bg-card rounded-2xl border p-4">
          <p className="text-muted-foreground text-sm">
            Published on this page
          </p>
          <p className="mt-1 text-2xl font-semibold">
            {items.filter((item) => item.status === 'published').length}
          </p>
        </article>
        <article className="bg-card rounded-2xl border p-4">
          <p className="text-muted-foreground text-sm">Featured on this page</p>
          <p className="mt-1 text-2xl font-semibold">
            {items.filter((item) => item.featured).length}
          </p>
        </article>
      </section>
      <section className="bg-card grid gap-3 rounded-2xl border p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[1fr_190px_155px_170px]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search project, title, tech…"
            className="bg-background focus:ring-primary/30 h-10 w-full rounded-xl border pr-3 pl-9 text-sm outline-none focus:ring-2"
          />
        </label>
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All categories</option>
          {categories.map((value) => (
            <option key={value} value={value}>
              {value}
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
        <select
          value={featured}
          onChange={(event) => {
            setFeatured(event.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">Featured and regular</option>
          <option value="true">Featured only</option>
          <option value="false">Not featured</option>
        </select>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <header className="flex items-center justify-between border-b px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Project catalog</h2>
            <p className="text-muted-foreground text-xs">
              Page {page} of {pages} · 50 projects per page
            </p>
          </div>
          <span className="bg-muted rounded-full px-3 py-1 text-xs">
            {total} total
          </span>
        </header>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-5 py-3">Project</th>
                <th className="px-4 py-3">Category / technologies</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Links</th>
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
                    Loading projects…
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.images?.[0] ? (
                          <img
                            src={item.images[0]}
                            alt=""
                            className="size-12 rounded-xl border object-cover"
                          />
                        ) : (
                          <div className="bg-muted grid size-12 place-items-center rounded-xl">
                            <FolderKanban className="text-muted-foreground size-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-muted-foreground mt-1 max-w-xs truncate text-xs">
                            {item.shortTitle} · /{item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p>{item.category || 'Uncategorized'}</p>
                      <p className="text-muted-foreground mt-1 max-w-xs truncate text-xs">
                        {item.techs.join(' · ') || 'No technologies listed'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}
                      >
                        {item.status}
                      </span>
                      {item.featured && (
                        <p className="text-primary mt-2 text-[11px]">
                          Featured
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        {item.link && (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                            title="Open project"
                          >
                            <ExternalLink className="size-4" />
                          </a>
                        )}
                        {item.githubLink && (
                          <a
                            href={item.githubLink}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                            title="Open source link"
                          >
                            GH
                          </a>
                        )}
                      </div>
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
                    No projects match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="divide-y md:hidden">
          {loading ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Loading projects…
            </p>
          ) : (
            items.map((item) => (
              <article key={item._id} className="space-y-3 p-4">
                <div className="flex gap-3">
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt=""
                      className="size-16 shrink-0 rounded-xl border object-cover"
                    />
                  ) : (
                    <div className="bg-muted grid size-16 shrink-0 place-items-center rounded-xl">
                      <FolderKanban className="text-muted-foreground size-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-semibold">{item.name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-1 truncate text-xs">
                      {item.shortTitle} · {item.category}
                    </p>
                    <p className="text-muted-foreground mt-1 truncate text-xs">
                      {item.techs.join(' · ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t pt-3">
                  <div className="flex gap-2">
                    {item.featured && (
                      <span className="bg-primary/10 text-primary rounded-full px-2.5 py-1 text-xs">
                        Featured
                      </span>
                    )}
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary inline-flex items-center gap-1 text-xs"
                      >
                        Open link <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm"
                    >
                      <Pencil className="size-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => void remove(item)}
                      className="text-destructive inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm"
                    >
                      <Trash2 className="size-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
          {!loading && !items.length && (
            <p className="text-muted-foreground p-10 text-center text-sm">
              No projects match these filters.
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
                  Portfolio
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Edit project' : 'Create a project'}
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Add the project details and links for your portfolio.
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
                Project name
                <input
                  required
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
                  placeholder="Generated from project name"
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Short title
                <input
                  required
                  value={form.shortTitle}
                  onChange={(e) => update('shortTitle', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Display title
                <input
                  required
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Category
                <input
                  list="project-category-options"
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
                <datalist id="project-category-options">
                  {categories.map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Client
                <input
                  value={form.client}
                  onChange={(e) => update('client', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Live URL
                <input
                  type="url"
                  value={form.link}
                  onChange={(e) => update('link', e.target.value)}
                  placeholder="https://…"
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Source URL
                <input
                  type="url"
                  value={form.githubLink}
                  onChange={(e) => update('githubLink', e.target.value)}
                  placeholder="https://github.com/…"
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Description
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
                />
              </label>
              <div className="sm:col-span-2">
                <ImageUploadDropzone label="Project images" multiple value={form.images} onChange={(images) => update('images', images)} />
              </div>
              <label className="space-y-1.5 text-sm font-medium">
                Technologies{' '}
                <span className="text-muted-foreground font-normal">
                  (one per line or comma separated)
                </span>
                <textarea
                  rows={4}
                  value={form.techsText}
                  onChange={(e) => update('techsText', e.target.value)}
                  className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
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
              <label className="flex h-10 items-center gap-2 rounded-xl border px-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => update('featured', e.target.checked)}
                />
                Feature this project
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
                {saving
                  ? 'Saving…'
                  : editing
                    ? 'Save changes'
                    : 'Create project'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

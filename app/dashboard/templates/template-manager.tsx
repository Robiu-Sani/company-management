'use client';

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  Plus,
  Printer,
  Search,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { MarkdownPreview } from '@/app/components/markdown-preview';

type Template = {
  _id: string;
  projectName: string;
  image: { url: string; publicId: string };
  description: string;
  category: string;
  tags: string[];
  isActive: boolean;
  createdAt?: string;
};
type Form = {
  projectName: string;
  description: string;
  category: string;
  tagsText: string;
  isActive: boolean;
};
const blank: Form = {
  projectName: '',
  description: '',
  category: 'General',
  tagsText: '',
  isActive: true,
};
const esc = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ] || char,
  );

export function TemplateManager() {
  const [items, setItems] = useState<Template[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [active, setActive] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Form>({ ...blank });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [draggingImage, setDraggingImage] = useState(false);
  const [descriptionPreview, setDescriptionPreview] = useState(false);

  const load = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      category?: string;
      active?: string;
      sort?: string;
    }) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(overrides?.page ?? page),
        limit: '50',
        sort: overrides?.sort ?? sort,
        active: overrides?.active ?? active,
      });
      const term = overrides?.search ?? search;
      const selectedCategory = overrides?.category ?? category;
      if (term) query.set('search', term);
      if (selectedCategory !== 'all') query.set('category', selectedCategory);
      try {
        const response = await fetch(`/api/template?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load templates');
        setItems(result.data || []);
        setPages(Math.max(1, result.pagination?.totalPages || 1));
        setCategories(result.filters?.categories || []);
        setStats(result.stats || { total: 0, active: 0, inactive: 0 });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Could not load templates',
        );
      } finally {
        setLoading(false);
      }
    },
    [page, search, category, active, sort],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  function clearForm() {
    setForm({ ...blank });
    setImageFile(null);
    setImagePreview('');
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
  }
  function openCreate() {
    setEditing(null);
    clearForm();
    setFormOpen(true);
  }
  function openEdit(item: Template) {
    setEditing(item);
    clearForm();
    setForm({
      projectName: item.projectName,
      description: item.description,
      category: item.category || 'General',
      tagsText: (item.tags || []).join(', '),
      isActive: item.isActive,
    });
    setImagePreview(item.image?.url || '');
    setFormOpen(true);
  }
  function closeForm() {
    if (!saving) {
      setFormOpen(false);
      setEditing(null);
      clearForm();
    }
  }
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    selectImage(file);
  }
  function selectImage(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      toast.error('Choose a JPEG, PNG, WEBP, or AVIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Template images must be 5 MB or smaller.');
      return;
    }
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      data.set('projectName', form.projectName);
      data.set('description', form.description);
      data.set('category', form.category);
      data.set(
        'tags',
        JSON.stringify(
          form.tagsText
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        ),
      );
      data.set('isActive', String(form.isActive));
      if (imageFile) data.set('image', imageFile);
      const response = await fetch(
        editing ? `/api/template/${editing._id}` : '/api/template',
        { method: editing ? 'PATCH' : 'POST', body: data },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save template');
      toast.success(editing ? 'Template updated' : 'Template created');
      setFormOpen(false);
      setEditing(null);
      clearForm();
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save template',
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: Template) {
    if (
      !window.confirm(
        `Delete “${item.projectName}” and its uploaded image? This cannot be undone.`,
      )
    )
      return;
    try {
      const response = await fetch(`/api/template/${item._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not delete template');
      toast.success('Template deleted');
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not delete template',
      );
    }
  }
  async function printAll() {
    const popup = window.open('', '_blank', 'width=1100,height=800');
    if (!popup) {
      toast.error('Allow pop-ups to print templates.');
      return;
    }
    try {
      const all: Template[] = [];
      let current = 1;
      let totalPages = 1;
      do {
        const query = new URLSearchParams({
          page: String(current),
          limit: '50',
          sort: sort === 'random' ? 'newest' : sort,
          active,
        });
        if (search) query.set('search', search);
        if (category !== 'all') query.set('category', category);
        const response = await fetch(`/api/template?${query}`, {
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
            `<tr><td>${esc(item.projectName)}</td><td>${esc(item.category)}</td><td>${esc(item.tags.join(', '))}</td><td>${item.isActive ? 'Active' : 'Inactive'}</td><td>${esc(item.description)}</td></tr>`,
        )
        .join('');
      popup.document.write(
        `<!doctype html><html><head><title>Templates</title><meta charset="utf-8"><style>body{font:13px Arial;color:#172033;margin:30px}h1{margin:0 0 4px}p{color:#64748b}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #ddd;overflow-wrap:anywhere}th{background:#f1f5f9;text-transform:uppercase;font-size:10px}@media print{body{margin:10mm}}</style></head><body><h1>Templates</h1><p>${all.length} templates · Printed ${new Date().toLocaleString()}</p><table><thead><tr><th>Name</th><th>Category</th><th>Tags</th><th>Status</th><th>Description</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
    } catch (error) {
      popup.close();
      toast.error(
        error instanceof Error ? error.message : 'Could not print templates',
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
          <p className="text-muted-foreground text-sm">
            Catalog and availability
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Templates
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Manage catalog images, details, tags, and visibility.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void printAll()}
            className="inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm"
          >
            <Printer className="size-4" />
            Print all
          </button>
          <button
            onClick={openCreate}
            className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
          >
            <Plus className="size-4" />
            Create template
          </button>
        </div>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          ['All templates', stats.total],
          ['Active', stats.active],
          ['Inactive', stats.inactive],
        ].map(([label, value]) => (
          <article
            key={String(label)}
            className="bg-card rounded-2xl border p-4"
          >
            <Tags className="text-primary size-5" />
            <p className="text-muted-foreground mt-3 text-sm">{label}</p>
            <p className="mt-1 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </section>
      <section className="bg-card grid gap-3 rounded-2xl border p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[1fr_190px_180px_150px]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, description, tags…"
            className="bg-background h-10 w-full rounded-xl border pr-3 pl-9 text-sm"
          />
        </label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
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
          value={active}
          onChange={(e) => {
            setActive(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All visibility</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <header className="flex items-center justify-between border-b px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Template catalog</h2>
            <p className="text-muted-foreground text-xs">
              Page {page} of {pages} · 50 per page
            </p>
          </div>
          <span className="bg-muted rounded-full px-3 py-1 text-xs">
            {items.length} shown
          </span>
        </header>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-5 py-3">Template</th>
                <th className="px-4 py-3">Category / tags</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Description</th>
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
                    Loading templates…
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image?.url}
                          alt=""
                          className="size-12 rounded-xl border object-cover"
                        />
                        <div>
                          <p className="font-semibold">{item.projectName}</p>
                          <p className="text-muted-foreground mt-1 text-xs">
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p>{item.category}</p>
                      <p className="text-muted-foreground mt-1 max-w-xs truncate text-xs">
                        {item.tags.join(' · ')}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${item.isActive ? 'bg-emerald-500/10 text-emerald-700' : 'bg-muted text-muted-foreground'}`}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="max-w-sm px-4 py-4">
                      <MarkdownPreview
                        source={item.description}
                        className="text-muted-foreground line-clamp-3 text-xs"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label={`Edit ${item.projectName}`}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => void remove(item)}
                          className="text-destructive hover:bg-destructive/10 grid size-9 place-items-center rounded-lg border"
                          aria-label={`Delete ${item.projectName}`}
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
                    No templates match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="divide-y md:hidden">
          {loading ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Loading templates…
            </p>
          ) : (
            items.map((item) => (
              <article key={item._id} className="space-y-3 p-4">
                <div className="flex gap-3">
                  <img
                    src={item.image?.url}
                    alt=""
                    className="size-16 shrink-0 rounded-xl border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-semibold">
                        {item.projectName}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] ${item.isActive ? 'bg-emerald-500/10 text-emerald-700' : 'bg-muted text-muted-foreground'}`}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {item.category} · {item.tags.join(', ')}
                    </p>
                  </div>
                </div>
                <MarkdownPreview
                  source={item.description}
                  className="text-muted-foreground line-clamp-3 text-sm"
                />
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
              No templates match these filters.
            </p>
          )}
        </div>
        <footer className="flex items-center justify-end gap-2 border-t p-3">
          <button
            disabled={page <= 1}
            onClick={() => visiblePage(page - 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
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
          >
            <ChevronRight className="size-4" />
          </button>
        </footer>
      </section>
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <form
            onSubmit={save}
            className="bg-background max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Catalog
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Edit template' : 'Create a template'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Template name
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.projectName}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      projectName: e.target.value,
                    }))
                  }
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Category
                <input
                  list="template-categories"
                  value={form.category}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      category: e.target.value,
                    }))
                  }
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
                <datalist id="template-categories">
                  {categories.map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
              </label>
              <section className="overflow-hidden rounded-xl border sm:col-span-2">
                <div className="bg-muted/30 flex items-center justify-between border-b px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">Description</p>
                    <p className="text-muted-foreground text-xs">
                      Write with Markdown; preview before saving.
                    </p>
                  </div>
                  <div className="bg-background flex gap-1 rounded-lg border p-1">
                    <button
                      type="button"
                      onClick={() => setDescriptionPreview(false)}
                      className={`rounded px-2 py-1 text-xs ${!descriptionPreview ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescriptionPreview(true)}
                      className={`rounded px-2 py-1 text-xs ${descriptionPreview ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      Preview
                    </button>
                  </div>
                </div>
                {!descriptionPreview ? (
                  <>
                    <div className="flex flex-wrap gap-1 border-b p-2">
                      {[
                        ['H1', '# Heading'],
                        ['Bold', '**bold**'],
                        ['Italic', '*italic*'],
                        ['List', '- item'],
                        ['Link', '[text](https://example.com)'],
                        ['Code', '`code`'],
                      ].map(([label, snippet]) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() =>
                            setForm((current) => ({
                              ...current,
                              description: `${current.description}${current.description && !current.description.endsWith('\n') ? '\n' : ''}${snippet}`,
                            }))
                          }
                          className="rounded-md border px-2 py-1 text-[11px]"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      required
                      rows={8}
                      value={form.description}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          description: e.target.value,
                        }))
                      }
                      placeholder="# A short introduction\n\nDescribe what makes this template useful…"
                      className="bg-background w-full resize-y p-3 font-mono text-sm leading-6 outline-none"
                    />
                  </>
                ) : (
                  <div className="min-h-48 p-4">
                    <MarkdownPreview source={form.description} />
                  </div>
                )}
              </section>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                Tags{' '}
                <span className="text-muted-foreground font-normal">
                  (comma separated)
                </span>
                <input
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      tagsText: e.target.value,
                    }))
                  }
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                />
              </label>
              <label className="flex h-10 items-center gap-2 rounded-xl border px-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      isActive: e.target.checked,
                    }))
                  }
                />
                Visible in catalog
              </label>
              <div
                onDragOver={(event) => { event.preventDefault(); setDraggingImage(true); }}
                onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDraggingImage(false); }}
                onDrop={(event) => { event.preventDefault(); setDraggingImage(false); selectImage(event.dataTransfer.files[0]); }}
                className={`space-y-2 rounded-2xl border-2 border-dashed p-3 ${draggingImage ? 'border-primary bg-primary/5' : 'border-transparent'}`}
              >
                <span className="block text-sm font-medium">
                  {editing ? 'Replace image (optional)' : 'Template image'}
                </span>
                <label className="hover:bg-muted inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm">
                  <ImagePlus className="size-4" />
                  Drop image here or choose file
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={chooseImage}
                    className="sr-only"
                  />
                </label>
              </div>
              {imagePreview && (
                <div className="relative sm:col-span-2">
                  <img
                    src={imagePreview}
                    alt="Selected template preview"
                    className="max-h-60 w-full rounded-2xl border object-cover"
                  />
                  {imageFile && (
                    <p className="text-muted-foreground mt-1 text-xs">
                      {imageFile.name} ·{' '}
                      {(imageFile.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  )}
                </div>
              )}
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
                disabled={saving || (!editing && !imageFile)}
                className="bg-primary text-primary-foreground h-10 rounded-xl px-5 text-sm font-semibold disabled:opacity-50"
              >
                {saving
                  ? 'Uploading…'
                  : editing
                    ? 'Save changes'
                    : 'Create template'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

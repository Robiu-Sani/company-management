'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Pencil,
  Plus,
  Printer,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { MarkdownPreview } from '@/app/components/markdown-preview';
import { ImageUploadDropzone } from '@/components/image-upload-dropzone';
import {
  listSavedBlogs,
  removeSavedBlog,
  saveBlogLocally,
} from '@/app/utils/saved-blogs-store';

type Blog = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  category: string;
  tags: string[];
  author: string;
  authorImage?: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  seo: { metaTitle: string; metaDescription: string; keywords: string[] };
  views: number;
  createdAt?: string;
  publishedAt?: string;
};
type Form = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  category: string;
  tagsText: string;
  author: string;
  authorImage: string;
  status: Blog['status'];
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
  keywordsText: string;
};
const initial: Form = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  featuredImage: '',
  category: '',
  tagsText: '',
  author: '',
  authorImage: '',
  status: 'draft',
  isFeatured: false,
  metaTitle: '',
  metaDescription: '',
  keywordsText: '',
};
const statuses: Blog['status'][] = ['draft', 'published', 'archived'];
const nice = (value: string) =>
  value.replaceAll('-', ' ').replace(/\b\w/g, (char) => char.toUpperCase());
const esc = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ] || char,
  );
const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
function toForm(item?: Blog): Form {
  return item
    ? {
        title: item.title,
        slug: item.slug,
        excerpt: item.excerpt,
        content: item.content,
        featuredImage: item.featuredImage,
        category: item.category,
        tagsText: (item.tags || []).join(', '),
        author: item.author,
        authorImage: item.authorImage || '',
        status: item.status,
        isFeatured: item.isFeatured,
        metaTitle: item.seo?.metaTitle || '',
        metaDescription: item.seo?.metaDescription || '',
        keywordsText: (item.seo?.keywords || []).join(', '),
      }
    : { ...initial };
}

export function BlogManager() {
  const [items, setItems] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [featured, setFeatured] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [form, setForm] = useState<Form>({ ...initial });
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    void listSavedBlogs()
      .then((saved) => setSavedIds(new Set(saved.map((blog) => blog.id))))
      .catch(() => {});
  }, []);
  async function toggleSaved(item: Blog) {
    try {
      if (savedIds.has(item._id)) {
        await removeSavedBlog(item._id);
        setSavedIds((current) => {
          const next = new Set(current);
          next.delete(item._id);
          return next;
        });
        toast.success('Removed from saved blogs');
      } else {
        await saveBlogLocally({
          id: item._id,
          title: item.title,
          slug: item.slug,
          excerpt: item.excerpt,
          content: item.content,
          featuredImage: item.featuredImage,
          category: item.category,
          author: item.author,
          status: item.status,
        });
        setSavedIds((current) => new Set(current).add(item._id));
        toast.success('Saved for later');
      }
    } catch {
      toast.error('Could not update saved blogs');
    }
  }

  const load = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      category?: string;
      status?: string;
      featured?: string;
      sort?: string;
    }) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(overrides?.page ?? page),
        limit: '50',
        sort: overrides?.sort ?? sort,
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
        const response = await fetch(`/api/blog?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load blogs');
        setItems(result.data?.blogs || []);
        setPages(Math.max(1, result.data?.pagination?.totalPages || 1));
        setTotal(result.data?.pagination?.total || 0);
        setCategories(result.data?.categories || []);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Could not load blogs',
        );
      } finally {
        setLoading(false);
      }
    },
    [page, search, category, status, featured, sort],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  function openCreate() {
    setEditing(null);
    setForm({ ...initial });
    setPreviewMode(false);
    setFormOpen(true);
  }
  function openEdit(item: Blog) {
    setEditing(item);
    setForm(toForm(item));
    setPreviewMode(false);
    setFormOpen(true);
  }
  function closeForm() {
    if (!saving) {
      setFormOpen(false);
      setEditing(null);
    }
  }
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const finalSlug = form.slug.trim() || slugify(form.title);
    const body = {
      title: form.title.trim(),
      slug: finalSlug,
      excerpt: form.excerpt.trim(),
      content: form.content,
      featuredImage: form.featuredImage.trim(),
      category: form.category.trim(),
      tags: form.tagsText
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      author: form.author.trim(),
      authorImage: form.authorImage.trim(),
      status: form.status,
      isFeatured: form.isFeatured,
      seo: {
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        keywords: form.keywordsText
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
      },
    };
    try {
      const response = await fetch(
        editing ? `/api/blog/${editing._id}` : '/api/blog',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save blog');
      toast.success(editing ? 'Blog updated' : 'Blog created');
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save blog',
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: Blog) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`))
      return;
    try {
      const response = await fetch(`/api/blog/${item._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not delete blog');
      toast.success('Blog deleted');
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not delete blog',
      );
    }
  }
  function printRecords(records: Blog[]) {
    const popup = window.open('', '_blank', 'width=1100,height=800');
    if (!popup) {
      toast.error('Allow pop-ups to print blogs.');
      return;
    }
    const rows = records
      .map(
        (item) =>
          `<tr><td>${esc(item.title)}<small>/${esc(item.slug)}</small></td><td>${esc(item.category)}</td><td>${esc(item.author)}</td><td>${esc(item.status)}</td><td>${item.views.toLocaleString()}</td><td>${esc(item.excerpt)}</td></tr>`,
      )
      .join('');
    popup.document.write(
      `<!doctype html><html><head><title>Blog posts</title><meta charset="utf-8"><style>body{font:13px Arial;color:#172033;margin:30px}h1{margin:0 0 4px}p,small{color:#64748b}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #ddd;overflow-wrap:anywhere}th{background:#f1f5f9;text-transform:uppercase;font-size:10px}small{display:block;margin-top:4px}@media print{body{margin:10mm}}</style></head><body><h1>Blog posts</h1><p>${records.length} posts · Printed ${new Date().toLocaleString()}</p><table><thead><tr><th>Post</th><th>Category</th><th>Author</th><th>Status</th><th>Views</th><th>Excerpt</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
    );
    popup.document.close();
  }
  async function printAll() {
    try {
      const all: Blog[] = [];
      let current = 1;
      let totalPages = 1;
      do {
        const query = new URLSearchParams({
          page: String(current),
          limit: '100',
          sort,
        });
        if (search) query.set('search', search);
        if (category !== 'all') query.set('category', category);
        if (status !== 'all') query.set('status', status);
        if (featured !== 'all') query.set('featured', featured);
        const response = await fetch(`/api/blog?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not prepare print view');
        all.push(...(result.data?.blogs || []));
        totalPages = result.data?.pagination?.totalPages || 1;
        current++;
      } while (current <= totalPages);
      printRecords(all);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not print blogs',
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
          <p className="text-muted-foreground text-sm">Editorial workspace</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Blog posts
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Draft and publish articles with a live Markdown preview.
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
            Create blog
          </button>
        </div>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        <article className="bg-card rounded-2xl border p-4">
          <FileText className="text-primary size-5" />
          <p className="text-muted-foreground mt-3 text-sm">Matching posts</p>
          <p className="mt-1 text-2xl font-semibold">{total}</p>
        </article>
        <article className="bg-card rounded-2xl border p-4">
          <p className="text-muted-foreground text-sm">Drafts on this page</p>
          <p className="mt-1 text-2xl font-semibold">
            {items.filter((item) => item.status === 'draft').length}
          </p>
        </article>
        <article className="bg-card rounded-2xl border p-4">
          <p className="text-muted-foreground text-sm">
            Published on this page
          </p>
          <p className="mt-1 text-2xl font-semibold">
            {items.filter((item) => item.status === 'published').length}
          </p>
        </article>
      </section>
      <section className="bg-card grid gap-3 rounded-2xl border p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[1fr_180px_155px_150px_140px]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search title, excerpt, tags…"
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
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All statuses</option>
          {statuses.map((value) => (
            <option key={value} value={value}>
              {nice(value)}
            </option>
          ))}
        </select>
        <select
          value={featured}
          onChange={(e) => {
            setFeatured(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">Featured and regular</option>
          <option value="true">Featured</option>
          <option value="false">Not featured</option>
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
          <option value="popular">Popular</option>
          <option value="title">Title</option>
        </select>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <header className="flex items-center justify-between border-b px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Article library</h2>
            <p className="text-muted-foreground text-xs">
              {total} matching · page {page} of {pages} · 50 per page
            </p>
          </div>
          <span className="bg-muted rounded-full px-3 py-1 text-xs">
            {items.length} shown
          </span>
        </header>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-5 py-3">Article</th>
                <th className="px-4 py-3">Category / author</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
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
                    Loading blogs…
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.featuredImage && (
                          <img
                            src={item.featuredImage}
                            alt=""
                            className="size-12 rounded-xl border object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="max-w-sm truncate font-semibold">
                            {item.title}
                            {item.isFeatured && (
                              <Star className="ml-1 inline size-3.5 fill-amber-400 text-amber-500" />
                            )}
                          </p>
                          <p className="text-muted-foreground mt-1 max-w-sm truncate text-xs">
                            /{item.slug} ·{' '}
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : ''}
                          </p>
                          <p className="text-muted-foreground mt-1 max-w-sm truncate text-xs">
                            {item.excerpt}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p>{item.category}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {item.author}
                      </p>
                      <p className="text-muted-foreground mt-1 max-w-xs truncate text-[11px]">
                        {item.tags.join(' · ')}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : item.status === 'draft' ? 'bg-amber-500/10 text-amber-700' : 'bg-muted text-muted-foreground'}`}
                      >
                        {nice(item.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4">{item.views.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => void toggleSaved(item)}
                          className={`hover:bg-muted grid size-9 place-items-center rounded-lg border ${savedIds.has(item._id) ? 'text-primary' : ''}`}
                          aria-label={
                            savedIds.has(item._id)
                              ? 'Remove from saved blogs'
                              : 'Save blog'
                          }
                          title={savedIds.has(item._id) ? 'Saved' : 'Save blog'}
                        >
                          {savedIds.has(item._id) ? (
                            <BookmarkCheck className="size-4" />
                          ) : (
                            <Bookmark className="size-4" />
                          )}
                        </button>
                        <button
                          onClick={() => printRecords([item])}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label="Print article"
                        >
                          <Printer className="size-4" />
                        </button>
                        <button
                          onClick={() => openEdit(item)}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label="Edit article"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => void remove(item)}
                          className="text-destructive hover:bg-destructive/10 grid size-9 place-items-center rounded-lg border"
                          aria-label="Delete article"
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
                    No blog posts match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="divide-y md:hidden">
          {loading ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Loading blogs…
            </p>
          ) : (
            items.map((item) => (
              <article key={item._id} className="space-y-3 p-4">
                <div className="flex gap-3">
                  {item.featuredImage && (
                    <img
                      src={item.featuredImage}
                      alt=""
                      className="size-16 shrink-0 rounded-xl border object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-semibold">{item.title}</h3>
                      <span className="bg-muted shrink-0 rounded-full px-2 py-1 text-[10px]">
                        {nice(item.status)}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-1 truncate text-xs">
                      {item.category} · {item.author}
                    </p>
                    <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                      {item.excerpt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t pt-3">
                  <span className="text-muted-foreground flex items-center gap-1 text-xs">
                    <Eye className="size-3.5" />
                    {item.views} views
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => void toggleSaved(item)}
                      className={`grid size-9 place-items-center rounded-lg border ${savedIds.has(item._id) ? 'text-primary' : ''}`}
                      aria-label={
                        savedIds.has(item._id)
                          ? 'Remove from saved blogs'
                          : 'Save blog'
                      }
                    >
                      {savedIds.has(item._id) ? (
                        <BookmarkCheck className="size-4" />
                      ) : (
                        <Bookmark className="size-4" />
                      )}
                    </button>
                    <button
                      onClick={() => printRecords([item])}
                      className="grid size-9 place-items-center rounded-lg border"
                      aria-label="Print"
                    >
                      <Printer className="size-4" />
                    </button>
                    <button
                      onClick={() => openEdit(item)}
                      className="grid size-9 place-items-center rounded-lg border"
                      aria-label="Edit"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      onClick={() => void remove(item)}
                      className="text-destructive grid size-9 place-items-center rounded-lg border"
                      aria-label="Delete"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
          {!loading && !items.length && (
            <p className="text-muted-foreground p-10 text-center text-sm">
              No blog posts match these filters.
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
            className="bg-background max-h-[96dvh] w-full max-w-7xl overflow-y-auto rounded-t-3xl border p-4 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <header className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Editorial workspace
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Edit article' : 'Create an article'}
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Write the article in Markdown and preview the rendered result.
                </p>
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
            <div className="grid gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <section className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-medium">
                    Article title
                    <input
                      required
                      value={form.title}
                      onChange={(e) => update('title', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Slug
                    <input
                      required
                      value={form.slug}
                      onChange={(e) => update('slug', e.target.value)}
                      placeholder={slugify(form.title) || 'article-url'}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Excerpt
                    <input
                      required
                      maxLength={500}
                      value={form.excerpt}
                      onChange={(e) => update('excerpt', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <div className="sm:col-span-2">
                    <ImageUploadDropzone label="Featured image" value={form.featuredImage} onChange={(url) => update('featuredImage', url)} />
                  </div>
                  <label className="space-y-1.5 text-sm font-medium">
                    Category
                    <input
                      list="blog-categories"
                      value={form.category}
                      onChange={(e) => update('category', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                    <datalist id="blog-categories">
                      {categories.map((value) => (
                        <option key={value} value={value} />
                      ))}
                    </datalist>
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Author
                    <input
                      required
                      value={form.author}
                      onChange={(e) => update('author', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <ImageUploadDropzone label="Author photo" value={form.authorImage} onChange={(url) => update('authorImage', url)} />
                  <label className="space-y-1.5 text-sm font-medium">
                    Status
                    <select
                      value={form.status}
                      onChange={(e) =>
                        update('status', e.target.value as Form['status'])
                      }
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    >
                      {statuses.map((value) => (
                        <option key={value} value={value}>
                          {nice(value)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Tags{' '}
                    <span className="text-muted-foreground font-normal">
                      (comma separated)
                    </span>
                    <input
                      value={form.tagsText}
                      onChange={(e) => update('tagsText', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="flex h-10 items-center gap-2 rounded-xl border px-3 text-sm sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => update('isFeatured', e.target.checked)}
                    />
                    Feature this article
                  </label>
                </div>
                <div className="grid gap-3 rounded-2xl border p-3 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-medium">
                    SEO title
                    <input
                      value={form.metaTitle}
                      onChange={(e) => update('metaTitle', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    SEO keywords
                    <input
                      value={form.keywordsText}
                      onChange={(e) => update('keywordsText', e.target.value)}
                      placeholder="keyword, keyword"
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    SEO description
                    <textarea
                      rows={2}
                      value={form.metaDescription}
                      onChange={(e) =>
                        update('metaDescription', e.target.value)
                      }
                      className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
                    />
                  </label>
                </div>
              </section>
              <section className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border">
                <div className="bg-muted/30 flex items-center justify-between border-b px-3 py-2">
                  <div>
                    <p className="text-sm font-semibold">Article body</p>
                    <p className="text-muted-foreground text-xs">
                      Markdown is saved as the article content.
                    </p>
                  </div>
                  <div className="bg-background flex rounded-lg border p-1 xl:hidden">
                    <button
                      type="button"
                      onClick={() => setPreviewMode(false)}
                      className={`rounded-md px-3 py-1 text-xs ${!previewMode ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode(true)}
                      className={`rounded-md px-3 py-1 text-xs ${previewMode ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      Preview
                    </button>
                  </div>
                </div>
                <div className="grid flex-1 xl:grid-cols-2">
                  <div
                    className={`${previewMode ? 'hidden' : 'flex'} min-h-[440px] flex-col border-r xl:flex`}
                  >
                    <div className="flex flex-wrap gap-1 border-b p-2">
                      {[
                        ['H1', '# Heading'],
                        ['Bold', '**bold**'],
                        ['Italic', '*italic*'],
                        ['List', '- item'],
                        ['Link', '[text](https://example.com)'],
                        ['Code', '```\ncode\n```'],
                      ].map(([label, snippet]) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() =>
                            update(
                              'content',
                              `${form.content}${form.content && !form.content.endsWith('\n') ? '\n' : ''}${snippet}`,
                            )
                          }
                          className="hover:bg-muted rounded-md border px-2 py-1 text-[11px]"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="border-b p-3">
                      <ImageUploadDropzone
                        label="Insert images into the article"
                        multiple
                        value={[]}
                        onChange={(urls) =>
                          update(
                            'content',
                            `${form.content}${form.content ? '\n\n' : ''}${urls.map((url) => `![Article image](${url})`).join('\n\n')}`,
                          )
                        }
                      />
                    </div>
                    <textarea
                      aria-label="Markdown article content"
                      value={form.content}
                      onChange={(e) => update('content', e.target.value)}
                      placeholder="# Article title\n\nWrite your blog post using Markdown…"
                      className="bg-background min-h-[420px] flex-1 resize-y p-4 font-mono text-sm leading-6 outline-none"
                    />
                  </div>
                  <div
                    className={`${previewMode ? 'block' : 'hidden'} min-h-[440px] overflow-y-auto p-4 xl:block`}
                  >
                    <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">
                      Rendered preview
                    </p>
                    <h1 className="mb-2 text-2xl font-bold">
                      {form.title || 'Your article title'}
                    </h1>
                    {form.excerpt && (
                      <p className="text-muted-foreground mb-4">
                        {form.excerpt}
                      </p>
                    )}
                    {form.featuredImage && (
                      <img
                        src={form.featuredImage}
                        alt="Article cover preview"
                        className="mb-5 max-h-64 w-full rounded-xl object-cover"
                      />
                    )}
                    <MarkdownPreview source={form.content} />
                  </div>
                </div>
              </section>
            </div>
            <footer className="mt-5 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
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
                    ? 'Save article'
                    : 'Create article'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

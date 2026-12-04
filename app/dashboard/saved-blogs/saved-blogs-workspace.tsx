'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ExternalLink, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  listSavedBlogs,
  removeSavedBlog,
  type SavedBlog,
} from '@/app/utils/saved-blogs-store';

export function SavedBlogsWorkspace() {
  const [blogs, setBlogs] = useState<SavedBlog[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setBlogs(await listSavedBlogs());
    } catch {
      toast.error('Could not load saved blogs from this browser');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function remove(id: string) {
    try {
      await removeSavedBlog(id);
      setBlogs((current) => current.filter((blog) => blog.id !== id));
      toast.success('Removed from saved blogs');
    } catch {
      toast.error('Could not remove this blog');
    }
  }
  const filtered = blogs.filter((blog) =>
    `${blog.title} ${blog.excerpt} ${blog.category} ${blog.author}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card relative isolate overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="bg-primary/10 pointer-events-none absolute -top-20 -right-16 -z-10 size-72 rounded-full blur-3xl"
        />
        <p className="text-muted-foreground text-sm">Your reading list</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Saved blogs
        </h1>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
          Keep useful articles close. Your list is saved in this browser with
          IndexedDB.
        </p>
        <div className="text-muted-foreground mt-5 flex items-center gap-2 text-sm">
          <Bookmark className="text-primary size-4" />
          {blogs.length} saved {blogs.length === 1 ? 'article' : 'articles'}
        </div>
      </header>
      <section className="bg-card overflow-hidden rounded-2xl border">
        <div className="border-b p-4">
          <label className="relative block max-w-lg">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved articles"
              className="bg-background h-10 w-full rounded-xl border pr-3 pl-9 text-sm"
            />
          </label>
        </div>
        {loading ? (
          <div className="text-muted-foreground p-12 text-center text-sm">
            Loading your reading list…
          </div>
        ) : filtered.length ? (
          <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((blog) => (
              <article
                key={blog.id}
                className="bg-background flex min-w-0 flex-col overflow-hidden rounded-2xl border"
              >
                {blog.featuredImage ? (
                  <img
                    src={blog.featuredImage}
                    alt=""
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="bg-primary/5 grid h-32 place-items-center">
                    <Bookmark className="text-primary/40 size-8" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
                    <span className="truncate">
                      {blog.category || 'Article'}
                    </span>
                    <span className="shrink-0 capitalize">{blog.status}</span>
                  </div>
                  <h2 className="mt-2 line-clamp-2 text-lg font-semibold">
                    {blog.title}
                  </h2>
                  <p className="text-muted-foreground mt-2 line-clamp-3 flex-1 text-sm leading-6">
                    {blog.excerpt || 'No summary available.'}
                  </p>
                  <p className="text-muted-foreground mt-4 text-xs">
                    By {blog.author || 'Unknown author'} · Saved{' '}
                    {new Date(blog.savedAt).toLocaleDateString()}
                  </p>
                  <div className="mt-4 flex gap-2 border-t pt-3">
                    <Link
                      href={`/blog/${blog.slug}`}
                      className="bg-primary text-primary-foreground inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium"
                    >
                      Read article <ExternalLink className="size-4" />
                    </Link>
                    <button
                      onClick={() => void remove(blog.id)}
                      aria-label={`Remove ${blog.title}`}
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive grid size-9 shrink-0 place-items-center rounded-lg border"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Bookmark className="text-muted-foreground/40 mx-auto size-9" />
            <h2 className="mt-3 font-semibold">
              {blogs.length
                ? 'No saved blogs match'
                : 'Your reading list is empty'}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              {blogs.length
                ? 'Try a different search.'
                : 'Save an article from the journal and it will appear here.'}
            </p>
            <Link
              href="/blog"
              className="mt-4 inline-flex h-9 items-center rounded-lg border px-3 text-sm"
            >
              Browse articles
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

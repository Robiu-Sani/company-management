'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Globe2 } from 'lucide-react';

type Blog = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: 'draft' | 'published' | 'archived';
  category: string;
  createdAt?: string;
};

export default function WrittenBlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/profile', { cache: 'no-store' })
      .then((response) => response.json())
      .then((result) => {
        if (active && result.success) setBlogs(result.data?.blogs || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <div>
        <p className="text-xs font-bold tracking-[.16em] text-indigo-600 uppercase">Your writing</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Written blogs</h1>
        <p className="mt-2 text-sm text-slate-500">Track drafts and published articles submitted from your account.</p>
      </div>
      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-white" />
      ) : blogs.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {blogs.map((blog) => (
            <article key={blog._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-indigo-600">{blog.category}</span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${blog.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{blog.status}</span>
              </div>
              <h2 className="mt-3 text-lg font-bold">{blog.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{blog.excerpt}</p>
              <div className="mt-5 flex items-center justify-between border-t pt-4 text-xs text-slate-500">
                <span>{blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : 'Recently submitted'}</span>
                {blog.status === 'published' ? (
                  <Link className="inline-flex items-center gap-1.5 font-semibold text-indigo-700" href={`/blog/${blog.slug}`}><Globe2 className="size-4" />Read article</Link>
                ) : <span>Waiting for admin review</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <FileText className="mx-auto size-9 text-indigo-300" />
          <h2 className="mt-3 font-bold">You haven’t written a blog yet</h2>
          <p className="mt-1 text-sm text-slate-500">Start a draft and send it to the admin team for review.</p>
          <Link href="/profile/write-blog" className="mt-5 inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white">Write a blog</Link>
        </div>
      )}
    </section>
  );
}

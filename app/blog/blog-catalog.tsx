'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpenText, ChevronLeft, ChevronRight, Clock3, Search, Sparkles } from 'lucide-react';
import { SaveBlogButton } from '@/app/components/save-blog-button';

type Blog = { _id: string; title: string; slug: string; excerpt: string; content?: string; featuredImage: string; category: string; tags: string[]; author: string; publishedAt?: string; isFeatured?: boolean };
type Payload = { blogs?: Blog[]; categories?: string[]; pagination?: { total?: number; totalPages?: number } };

function dateLabel(date?: string) {
  if (!date) return 'Recently published';
  const parsed = new Date(date);
  return Number.isNaN(parsed.valueOf()) ? 'Recently published' : new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(parsed);
}

export default function BlogCatalog() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
        sort,
        status: 'published',
      });
      if (search.trim()) params.set('search', search.trim());
      if (category) params.set('category', category);
      setLoading(true); setError('');
      fetch(`/api/blog?${params}`, { cache: 'no-store' }).then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not load articles.');
        if (!active) return;
        const data: Payload = result.data || {};
        setBlogs(data.blogs || []); setCategories(data.categories || []); setTotal(data.pagination?.total || 0); setPages(Math.max(1, data.pagination?.totalPages || 1));
      }).catch((issue: unknown) => { if (active) setError(issue instanceof Error ? issue.message : 'Could not load articles.'); }).finally(() => { if (active) setLoading(false); });
    }, search ? 250 : 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [category, page, search, sort]);

  function clear() { setSearch(''); setCategory(''); setSort('newest'); setPage(1); }

  return <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
    <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 px-5 py-10 text-white shadow-xl shadow-indigo-500/25 sm:px-9 sm:py-14 lg:px-14 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-28 -z-10 size-[30rem] rounded-full bg-indigo-500/25 blur-[110px]"/><div aria-hidden="true" className="pointer-events-none absolute -bottom-52 left-1/4 -z-10 size-[28rem] rounded-full bg-cyan-400/15 blur-[110px]"/><div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]" style={{backgroundImage:'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',backgroundSize:'19px 19px'}}/>
      <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-end"><div className="max-w-3xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/75"><Sparkles className="size-3.5 text-cyan-200"/>Ideas worth sharing</span><h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">A little inspiration<br/><span className="text-cyan-200">for your next idea.</span></h1><p className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">Thoughtful guides, useful lessons, and fresh perspectives from our team.</p></div><div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5"><BookOpenText className="size-5 text-cyan-200"/><p className="mt-3 text-3xl font-semibold tabular-nums">{total}</p><p className="mt-1 text-xs text-white/55">Published articles</p><p className="mt-3 text-xs text-white/60">New ideas added regularly</p></div></div>
    </header>
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">The journal</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">Explore the latest stories</h2><p className="text-muted-foreground mt-1 text-sm">Search by title, topic, or tag and choose a category.</p></div><span className="text-sm text-muted-foreground">{loading ? 'Loading stories…' : `${total} ${total === 1 ? 'article' : 'articles'}`}</span></div>
      <div className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_220px_190px_auto]"><label className="relative"><Search className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2"/><input value={search} onChange={(event)=>{setSearch(event.target.value);setPage(1)}} placeholder="Search articles or tags" aria-label="Search articles" className="bg-muted/30 focus:border-primary/50 h-11 w-full rounded-xl border pr-4 pl-10 text-sm outline-none focus:ring-4 focus:ring-primary/10"/></label><select value={category} onChange={(event)=>{setCategory(event.target.value);setPage(1)}} aria-label="Filter by category" className="bg-muted/30 h-11 rounded-xl border px-3 text-sm outline-none"><option value="">All categories</option>{categories.map((item)=><option key={item} value={item}>{item}</option>)}</select><select value={sort} onChange={(event)=>{setSort(event.target.value);setPage(1)}} aria-label="Sort articles" className="bg-muted/30 h-11 rounded-xl border px-3 text-sm outline-none"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="popular">Most read</option><option value="title">Title A–Z</option></select><button onClick={clear} className="h-11 rounded-xl border px-4 text-sm font-medium transition hover:bg-muted">Reset</button></div>
      {error ? <div role="alert" className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">{error}</div> : loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({length:6},(_,i)=><div key={i} className="h-[370px] animate-pulse rounded-3xl bg-muted/60"/>)}</div> : blogs.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{blogs.map((blog)=><article key={blog._id} className="group overflow-hidden rounded-3xl border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"><Link href={`/blog/${encodeURIComponent(blog.slug)}`} className="relative block aspect-[16/10] overflow-hidden bg-gradient-to-br from-indigo-50 to-sky-100">{blog.featuredImage ? <img src={blog.featuredImage} alt={blog.title} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105"/> : <div className="grid size-full place-items-center text-primary/40"><BookOpenText className="size-12"/></div>}<span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700">{blog.category}</span></Link><div className="flex justify-end px-5 pt-3"><SaveBlogButton blog={{id:blog._id,title:blog.title,slug:blog.slug,excerpt:blog.excerpt,content:blog.content,featuredImage:blog.featuredImage||'',category:blog.category,author:blog.author,status:'published'}}/></div><div className="p-5 sm:p-6"><div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-3.5"/>{dateLabel(blog.publishedAt)}</div><h3 className="mt-3 line-clamp-2 text-xl font-semibold tracking-tight transition group-hover:text-primary"><Link href={`/blog/${encodeURIComponent(blog.slug)}`}>{blog.title}</Link></h3><p className="text-muted-foreground mt-3 line-clamp-3 text-sm leading-6">{blog.excerpt}</p><div className="mt-4 flex flex-wrap gap-2">{(blog.tags||[]).slice(0,3).map((tag)=><span key={tag} className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium">#{tag}</span>)}</div><div className="mt-5 flex items-center justify-between border-t pt-4"><span className="truncate text-xs font-medium text-muted-foreground">By {blog.author}</span><Link href={`/blog/${encodeURIComponent(blog.slug)}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Read story<ArrowUpRight className="size-4"/></Link></div></div></article>)}</div> : <div className="rounded-3xl border border-dashed bg-card px-6 py-16 text-center"><BookOpenText className="text-primary/50 mx-auto size-10"/><h3 className="mt-4 text-xl font-semibold">No articles found</h3><p className="text-muted-foreground mt-2 text-sm">Try another search or clear your filters.</p><button onClick={clear} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Clear filters<ArrowRight className="size-4"/></button></div>}
      {pages>1 && <nav aria-label="Blog pages" className="flex items-center justify-center gap-2 pt-2"><button disabled={page<=1||loading} onClick={()=>setPage((value)=>Math.max(1,value-1))} aria-label="Previous page" className="grid size-10 place-items-center rounded-xl border disabled:opacity-40"><ChevronLeft className="size-4"/></button>{Array.from({length:pages},(_,index)=>index+1).map((number)=><button key={number} aria-current={page===number?'page':undefined} onClick={()=>setPage(number)} className={`grid size-10 place-items-center rounded-xl text-sm font-semibold ${number===page?'bg-primary text-primary-foreground':'border hover:bg-muted'}`}>{number}</button>)}<button disabled={page>=pages||loading} onClick={()=>setPage((value)=>Math.min(pages,value+1))} aria-label="Next page" className="grid size-10 place-items-center rounded-xl border disabled:opacity-40"><ChevronRight className="size-4"/></button></nav>}
    </section>
  </main>;
}

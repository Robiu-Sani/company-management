/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpenText, CalendarDays, Clock3, Sparkles, UserRound } from 'lucide-react';
import { notFound } from 'next/navigation';
import connectDB from '@/app/lib/connectDB';
import Blog from '@/app/models/Blog';
import { MarkdownPreview } from '@/app/components/markdown-preview';
import { ShareArticle } from './share-article';
import { SaveBlogButton } from '@/app/components/save-blog-button';

export const instant = false;
type Props = { params: Promise<{ slug: string }> };
type Article = { id: string; title: string; slug: string; excerpt: string; content: string; featuredImage: string; category: string; tags: string[]; author: string; authorImage: string; seo: { metaTitle: string; metaDescription: string; keywords: string[] }; publishedAt?: string; updatedAt?: string };
type Related = { title: string; slug: string; excerpt: string; featuredImage: string; category: string; publishedAt?: string };

const getArticle = cache(async (slug: string): Promise<Article | null> => {
  const articleSlug = slug.trim();
  if (!articleSlug || articleSlug.length > 220) return null;
  await connectDB();
  const item = await Blog.findOne({ slug: articleSlug, status: 'published' }).select('title slug excerpt content featuredImage category tags author authorImage seo publishedAt updatedAt').lean();
  if (!item) return null;
  return { id: String(item._id), title: item.title, slug: item.slug, excerpt: item.excerpt, content: item.content, featuredImage: item.featuredImage || '', category: item.category, tags: item.tags || [], author: item.author, authorImage: item.authorImage || '', seo: { metaTitle: item.seo?.metaTitle || '', metaDescription: item.seo?.metaDescription || '', keywords: item.seo?.keywords || [] }, publishedAt: item.publishedAt?.toISOString(), updatedAt: item.updatedAt?.toISOString() };
});

function readingTime(content: string) { return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 220)); }
function plainText(markdown: string) { return markdown.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#>*_`~|]/g, ' ').replace(/\s+/g, ' ').trim(); }
function dateText(value?: string) { if (!value) return ''; const date = new Date(value); return Number.isNaN(date.valueOf()) ? '' : new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(date); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Article not found', robots: { index: false, follow: false } };
  const description = article.seo.metaDescription || article.excerpt || plainText(article.content).slice(0, 160);
  const title = article.seo.metaTitle || article.title;
  const articlePath = `/blog/${encodeURIComponent(article.slug)}`;
  return { title, description, keywords: article.seo.keywords, alternates: { canonical: articlePath }, authors: [{ name: article.author }], openGraph: { title, description, url: articlePath, type: 'article', publishedTime: article.publishedAt, modifiedTime: article.updatedAt, authors: [article.author], tags: article.tags, ...(article.featuredImage ? { images: [{ url: article.featuredImage, alt: article.title }] } : {}) }, twitter: { card: article.featuredImage ? 'summary_large_image' : 'summary', title, description, ...(article.featuredImage ? { images: [article.featuredImage] } : {}) } };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  await connectDB();
  let relatedRaw = await Blog.find({ status: 'published', slug: { $ne: article.slug }, ...(article.category ? { category: article.category } : {}) }).select('title slug excerpt featuredImage category publishedAt').sort({ publishedAt: -1, createdAt: -1 }).limit(3).lean();
  if (relatedRaw.length < 3) {
    const excluded = [article.slug, ...relatedRaw.map((item) => item.slug)];
    const extra = await Blog.find({ status: 'published', slug: { $nin: excluded } }).select('title slug excerpt featuredImage category publishedAt').sort({ publishedAt: -1, createdAt: -1 }).limit(3 - relatedRaw.length).lean();
    relatedRaw = [...relatedRaw, ...extra];
  }
  const related: Related[] = relatedRaw.map((item) => ({ title: item.title, slug: item.slug, excerpt: item.excerpt, featuredImage: item.featuredImage || '', category: item.category, publishedAt: item.publishedAt?.toISOString() }));
  const jsonLd = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: article.title, description: article.seo.metaDescription || article.excerpt, image: article.featuredImage ? [article.featuredImage] : undefined, datePublished: article.publishedAt, dateModified: article.updatedAt || article.publishedAt, author: { '@type': 'Person', name: article.author }, mainEntityOfPage: { '@type': 'WebPage', '@id': `/blog/${article.slug}` }, keywords: article.seo.keywords?.join(', ') };

  return <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}/>
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground"><Link href="/blog" className="inline-flex items-center gap-2 transition hover:text-primary"><ArrowLeft className="size-4"/>Journal</Link><span aria-hidden="true">/</span><span className="truncate font-medium text-foreground">{article.title}</span></nav>
    <header className="relative isolate overflow-hidden rounded-[2rem] border border-indigo-300/30 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-xl shadow-indigo-500/25">
      {article.featuredImage && <img src={article.featuredImage} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-30"/>}<div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-950/85 via-blue-900/65 to-cyan-900/55"/><div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-40 -z-10 size-[28rem] rounded-full bg-indigo-300/25 blur-[110px]"/>
      <div className="relative mx-auto max-w-4xl px-5 py-10 sm:px-9 sm:py-14 lg:px-14 lg:py-16"><div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/80"><Sparkles className="size-3.5 text-cyan-200"/>{article.category}</span>{article.tags.slice(0,3).map((tag)=><span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">#{tag}</span>)}</div><h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{article.title}</h1><p className="mt-5 max-w-3xl text-base leading-7 text-white/70">{article.excerpt}</p><div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/70"><span className="inline-flex items-center gap-2"><UserRound className="size-4 text-cyan-200"/>{article.author}</span>{article.publishedAt && <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-cyan-200"/>{dateText(article.publishedAt)}</span>}<span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-cyan-200"/>{readingTime(article.content)} min read</span></div></div>
    </header>
    <div className="mx-auto flex w-full max-w-4xl justify-end"><SaveBlogButton blog={{id:article.id,title:article.title,slug:article.slug,excerpt:article.excerpt,content:article.content,featuredImage:article.featuredImage,category:article.category,author:article.author,status:'published'}}/></div>
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <article className="min-w-0 rounded-3xl border bg-card p-5 shadow-sm sm:p-8 lg:p-10"><MarkdownPreview source={article.content} className="text-base leading-8 sm:text-[17px]"/><div className="mt-10 border-t pt-6"><ShareArticle title={article.title}/></div></article>
      <aside className="space-y-5"><section className="rounded-3xl border bg-card p-5 shadow-sm"><div className="flex items-center gap-2 font-semibold"><BookOpenText className="text-primary size-4"/>Article details</div><p className="text-muted-foreground mt-4 text-sm">Written by <span className="font-medium text-foreground">{article.author}</span></p>{article.publishedAt && <p className="text-muted-foreground mt-2 text-sm">Published {dateText(article.publishedAt)}</p>}<p className="text-muted-foreground mt-2 text-sm">{readingTime(article.content)} minute read</p><Link href="/blog" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Browse all articles<ArrowRight className="size-4"/></Link></section><section className="rounded-3xl border bg-muted/30 p-5"><p className="text-xs font-semibold uppercase tracking-[.15em] text-primary">Keep exploring</p><h2 className="mt-2 text-lg font-semibold">Good ideas travel further.</h2><p className="text-muted-foreground mt-2 text-sm leading-6">Share this article with someone who might find it useful.</p></section></aside>
    </div>
    {related.length > 0 && <section className="mx-auto max-w-6xl space-y-5"><div className="flex items-end justify-between gap-4"><div><p className="text-primary text-xs font-semibold uppercase tracking-[.16em]">Continue reading</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">More stories to read</h2></div><Link href="/blog" className="hidden items-center gap-2 text-sm font-semibold text-primary sm:inline-flex">All stories<ArrowRight className="size-4"/></Link></div><div className="grid gap-4 md:grid-cols-3">{related.map((item)=><article key={item.slug} className="group overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-1 hover:shadow-lg"><Link href={`/blog/${encodeURIComponent(item.slug)}`} className="relative block aspect-[16/9] overflow-hidden bg-muted">{item.featuredImage ? <img src={item.featuredImage} alt={item.title} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105"/> : <div className="grid size-full place-items-center"><BookOpenText className="text-muted-foreground/40 size-8"/></div>}</Link><div className="p-4"><p className="text-primary text-xs font-semibold">{item.category} · {dateText(item.publishedAt)}</p><h3 className="mt-2 line-clamp-2 font-semibold"><Link href={`/blog/${encodeURIComponent(item.slug)}`} className="transition group-hover:text-primary">{item.title}</Link></h3><p className="text-muted-foreground mt-2 line-clamp-2 text-sm leading-6">{item.excerpt}</p></div></article>)}</div></section>}
  </main>;
}

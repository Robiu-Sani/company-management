/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import mongoose from 'mongoose';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Layers3,
  Sparkles,
} from 'lucide-react';
import { notFound } from 'next/navigation';
import connectDB from '@/app/lib/connectDB';
import Template from '@/app/models/Template';
import { MarkdownPreview } from '@/app/components/markdown-preview';

export const instant = false;
type Props = { params: Promise<{ id: string }> };
type PublicTemplate = {
  id: string;
  projectName: string;
  image: string;
  description: string;
  category: string;
  tags: string[];
  createdAt?: string;
};

const getPublicTemplate = cache(
  async (id: string): Promise<PublicTemplate | null> => {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    await connectDB();
    const template = await Template.findOne({ _id: id, isActive: true })
      .select('projectName image description category tags createdAt')
      .lean();
    if (!template) return null;
    return {
      id: String(template._id),
      projectName: template.projectName,
      image: template.image?.url || '',
      description: template.description || '',
      category: template.category || 'General',
      tags: template.tags || [],
      createdAt: template.createdAt?.toISOString(),
    };
  },
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = await getPublicTemplate(id);
  if (!template)
    return {
      title: 'Template not found',
      robots: { index: false, follow: false },
    };
  const description =
    template.description
      .replace(/[#>*_`~\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 160) || `Explore the ${template.projectName} website template.`;
  return {
    title: `${template.projectName} Website Template`,
    description,
    alternates: { canonical: `/templates/${template.id}` },
    openGraph: {
      title: `${template.projectName} Website Template`,
      description,
      url: `/templates/${template.id}`,
      type: 'article',
      ...(template.image
        ? {
            images: [
              {
                url: template.image,
                alt: `${template.projectName} template preview`,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function TemplateDetailPage({ params }: Props) {
  const { id } = await params;
  const template = await getPublicTemplate(id);
  if (!template) notFound();

  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-2 text-sm"
      >
        <Link
          href="/templates"
          className="hover:text-primary inline-flex items-center gap-2 transition"
        >
          <ArrowLeft className="size-4" />
          Templates
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground truncate font-medium">
          {template.projectName}
        </span>
      </nav>
      <header className="bg-card relative isolate overflow-hidden rounded-[2rem] border shadow-sm">
        <div className="bg-muted relative aspect-[16/8] max-h-[620px] min-h-[240px] overflow-hidden sm:aspect-[16/7]">
          {template.image ? (
            <img
              src={template.image}
              alt={`${template.projectName} website template preview`}
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center">
              <Layers3 className="text-muted-foreground/35 size-16" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/85 via-blue-950/30 to-cyan-900/10" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                <Layers3 className="size-3.5" />
                {template.category}
              </span>
              {template.createdAt && (
                <span className="inline-flex items-center gap-1.5 text-xs text-white/75">
                  <CalendarDays className="size-3.5" />
                  {new Date(template.createdAt).toLocaleDateString('en', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {template.projectName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
              A website design from our template collection, ready to explore
              and make your own.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">
          <div className="flex flex-wrap gap-2">
            {template.tags.length ? (
              template.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-muted/30 text-muted-foreground rounded-full border px-3 py-1.5 text-xs"
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-muted-foreground text-sm">
                Thoughtfully designed for the web
              </span>
            )}
          </div>
          <Link
            href={`/request?template=${encodeURIComponent(template.projectName)}`}
            className="bg-primary text-primary-foreground shadow-primary/10 hover:bg-primary/90 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg transition"
          >
            Apply for this website <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
        <section
          aria-labelledby="template-description-heading"
          className="bg-card min-w-0 rounded-3xl border p-5 shadow-sm sm:p-8 lg:p-10"
        >
          <div className="mb-6 flex items-center gap-3 border-b pb-5">
            <span className="bg-primary/10 text-primary grid size-10 place-items-center rounded-xl">
              <Sparkles className="size-5" />
            </span>
            <div>
              <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
                Template overview
              </p>
              <h2
                id="template-description-heading"
                className="mt-1 text-lg font-semibold"
              >
                About this design
              </h2>
            </div>
          </div>
          <div className="min-h-32">
            <MarkdownPreview
              source={
                template.description ||
                'A flexible website template, ready to be shaped around your project.'
              }
              className="text-sm leading-7 sm:text-base"
            />
          </div>
        </section>
        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="bg-card rounded-3xl border p-5 shadow-sm sm:p-6">
            <p className="text-muted-foreground text-xs font-semibold tracking-[.16em] uppercase">
              A good starting point
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">
              Make it your own.
            </h2>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              Tell us what you’re looking for. We can help adapt this direction
              to your project and content.
            </p>
            <Link
              href={`/request?template=${encodeURIComponent(template.projectName)}`}
              className="bg-primary text-primary-foreground mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              Apply for this website <ArrowRight className="size-4" />
            </Link>
          </section>
          <section className="bg-muted/30 rounded-3xl border p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="size-4 text-emerald-600" />
              Designed for real projects
            </div>
            <p className="text-muted-foreground mt-2 text-xs leading-5">
              This catalog entry is managed by our team. Ask about
              customization, content, and the right technology for your needs.
            </p>
          </section>
          <Link
            href="/templates"
            className="bg-card hover:bg-muted inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition"
          >
            <ArrowLeft className="size-4" />
            Browse all templates
          </Link>
        </aside>
      </div>
    </main>
  );
}

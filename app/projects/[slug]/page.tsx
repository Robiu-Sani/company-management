/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  Code2,
  Layers3,
  Sparkles,
} from 'lucide-react';
import { notFound } from 'next/navigation';
import connectDB from '@/app/lib/connectDB';
import Project from '@/app/models/Project';
import { MarkdownPreview } from '@/app/components/markdown-preview';

export const instant = false;
type Props = { params: Promise<{ slug: string }> };
type PublicProject = {
  slug: string;
  name: string;
  shortTitle: string;
  title: string;
  description: string;
  images: string[];
  techs: string[];
  category: string;
  client: string;
  link: string;
  githubLink: string;
  createdAt?: string;
};

const getPublicProject = cache(
  async (slug: string): Promise<PublicProject | null> => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
    await connectDB();
    const project = await Project.findOne({ slug, status: 'published' })
      .select(
        'slug name shortTitle title description images techs category client link githubLink createdAt',
      )
      .lean();
    if (!project) return null;
    return {
      slug: project.slug,
      name: project.name,
      shortTitle: project.shortTitle,
      title: project.title,
      description: project.description || '',
      images: project.images || [],
      techs: project.techs || [],
      category: project.category || 'Project',
      client: project.client || '',
      link: project.link || '',
      githubLink: project.githubLink || '',
      createdAt: project.createdAt?.toISOString(),
    };
  },
);

const safeExternal = (value: string) =>
  /^https?:\/\//i.test(value) ? value : '';
const plainDescription = (text: string) =>
  text
    .replace(/[#>*_`~\[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  if (!project)
    return {
      title: 'Project not found',
      robots: { index: false, follow: false },
    };
  const description =
    plainDescription(project.description) ||
    `Explore ${project.name}, a ${project.category.toLowerCase()} project.`;
  return {
    title: `${project.name} | Projects`,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.name} | Projects`,
      description,
      url: `/projects/${project.slug}`,
      type: 'article',
      ...(project.images[0]
        ? {
            images: [
              {
                url: project.images[0],
                alt: `${project.name} project preview`,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  if (!project) notFound();
  const liveLink = safeExternal(project.link);
  const codeLink = safeExternal(project.githubLink);
  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-2 text-sm"
      >
        <Link
          href="/projects"
          className="hover:text-primary inline-flex items-center gap-2 transition"
        >
          <ArrowLeft className="size-4" />
          Projects
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground truncate font-medium">
          {project.name}
        </span>
      </nav>
      <header className="bg-card relative isolate overflow-hidden rounded-[2rem] border shadow-sm">
        <div className="relative aspect-[16/8] max-h-[650px] min-h-[250px] overflow-hidden bg-gradient-to-br from-indigo-50 to-sky-100 sm:aspect-[16/7]">
          {project.images[0] ? (
            <img
              src={project.images[0]}
              alt={`${project.name} project preview`}
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-indigo-300">
              <Layers3 className="size-20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/85 via-blue-950/30 to-cyan-900/10" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                <Layers3 className="size-3.5" />
                {project.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                <Sparkles className="size-3.5" />
                {project.shortTitle}
              </span>
            </div>
            <h1 className="max-w-4xl text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              {project.name}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-white/80 sm:text-lg">
              {project.title}
            </p>
          </div>
        </div>
      </header>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="bg-card min-w-0 rounded-3xl border p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-primary text-xs font-bold tracking-[.18em] uppercase">
              Project story
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              About this work
            </h2>
          </div>
          <MarkdownPreview
            source={project.description}
            className="text-base leading-8"
          />
        </section>
        <aside className="space-y-5">
          <section className="bg-card rounded-3xl border p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold">Project details</h2>
            {project.client && (
              <div className="mt-5 border-b pb-4">
                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                  Client
                </p>
                <p className="mt-1 text-sm font-semibold">{project.client}</p>
              </div>
            )}
            <div className="mt-5">
              <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                Built with
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.techs.length ? (
                  project.techs.map((tech) => (
                    <span
                      key={tech}
                      className="bg-muted rounded-lg px-3 py-2 text-xs font-semibold"
                    >
                      {tech}
                    </span>
                  ))
                ) : (
                  <span className="text-muted-foreground text-sm">
                    Details coming soon
                  </span>
                )}
              </div>
            </div>
            {liveLink && (
              <a
                href={liveLink}
                target="_blank"
                rel="noreferrer"
                className="bg-primary text-primary-foreground mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
              >
                Visit live project
                <ExternalLink className="size-4" />
              </a>
            )}
            {codeLink && (
              <a
                href={codeLink}
                target="_blank"
                rel="noreferrer"
                className="hover:bg-muted mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition"
              >
                <Code2 className="size-4" />
                View source
                <ArrowUpRight className="size-4" />
              </a>
            )}
          </section>
          <section className="bg-muted/30 rounded-3xl border p-5">
            <h2 className="font-semibold">Have a similar idea?</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              Share your goals and we can help plan a project that fits your
              needs.
            </p>
            <Link
              href={`/request?project=${encodeURIComponent(project.name)}`}
              className="bg-primary text-primary-foreground mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              Start a request
              <ArrowUpRight className="size-4" />
            </Link>
          </section>
        </aside>
      </div>
      {project.images.length > 1 && (
        <section className="grid gap-4 sm:grid-cols-2">
          {project.images.slice(1).map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="bg-muted overflow-hidden rounded-2xl border"
            >
              <img
                src={image}
                alt={`${project.name} gallery image ${index + 2}`}
                loading="lazy"
                className="max-h-[520px] w-full object-cover"
              />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}

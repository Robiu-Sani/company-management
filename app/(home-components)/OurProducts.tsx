'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FolderKanban,
  Layers3,
  Sparkles,
} from 'lucide-react';

type Project = {
  _id: string;
  slug: string;
  name: string;
  shortTitle: string;
  title: string;
  description: string;
  images?: string[];
  techs?: string[];
  category?: string;
  featured?: boolean;
};

export default function OurProducts() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [start, setStart] = useState(0);
  const [visible, setVisible] = useState(3);
  const [loading, setLoading] = useState(true);
  const visibleProjects = useMemo(
    () =>
      Array.from(
        { length: Math.min(visible, projects.length) },
        (_, offset) => projects[(start + offset) % projects.length],
      ).filter(Boolean),
    [projects, start, visible],
  );

  useEffect(() => {
    let active = true;
    fetch('/api/project?status=published&page=1&limit=6')
      .then((response) => response.json())
      .then((result) => {
        if (active && result.success)
          setProjects((result.data || []).slice(0, 6));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const update = () =>
      setVisible(
        window.matchMedia('(min-width: 1024px)').matches
          ? 3
          : window.matchMedia('(min-width: 640px)').matches
            ? 2
            : 1,
      );
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    if (projects.length <= visible) return;
    const timer = window.setInterval(
      () => setStart((value) => (value + 1) % projects.length),
      3000,
    );
    return () => window.clearInterval(timer);
  }, [projects.length, visible]);

  const move = (direction: number) =>
    setStart(
      (value) => (value + direction + projects.length) % projects.length,
    );

  return (
    <section className="relative overflow-hidden bg-slate-50/70 py-20 sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute top-10 -right-40 h-96 w-96 rounded-full bg-indigo-100/50 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 -left-40 h-96 w-96 rounded-full bg-blue-100/40 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3.5 py-2 text-xs font-bold text-indigo-600 shadow-sm">
              <Sparkles size={14} />
              SELECTED WORK
            </div>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              Projects built to{' '}
              <span className="text-indigo-600">make an impact.</span>
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              A rotating collection of recent work, ideas, and digital
              experiences.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {projects.length > visible && (
              <div className="flex gap-2">
                <button
                  aria-label="Previous projects"
                  onClick={() => move(-1)}
                  className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  aria-label="Next projects"
                  onClick={() => move(1)}
                  className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30"
            >
              Explore all projects
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[390px] animate-pulse rounded-3xl bg-white shadow-sm"
              />
            ))}
          </div>
        ) : projects.length ? (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project, index) => (
                <article
                  key={`${project._id}-${start}-${index}`}
                  className="group animate-in fade-in slide-in-from-left-4 duration-700 ease-out overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
                  >
                    {project.images?.[0] ? (
                      <img
                        src={project.images[0]}
                        alt={`${project.name} preview`}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="grid h-full place-items-center bg-gradient-to-br from-indigo-50 to-sky-100 text-indigo-300">
                        <FolderKanban size={54} />
                      </div>
                    )}
                    <span className="absolute top-4 left-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                      {project.category || 'Project'}
                    </span>
                    {project.featured && (
                      <span className="absolute top-4 right-4 rounded-full bg-indigo-600 px-3 py-1.5 text-[10px] font-bold tracking-wide text-white uppercase">
                        Featured
                      </span>
                    )}
                  </Link>
                  <div className="p-5 sm:p-6">
                    <p className="text-xs font-bold tracking-[.16em] text-indigo-600 uppercase">
                      {project.shortTitle}
                    </p>
                    <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">
                      {project.name}
                    </h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                      {project.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {(project.techs || []).slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-slate-800 transition group-hover:text-indigo-600"
                    >
                      View project details <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-7 flex items-center justify-between text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-2">
                <Layers3 size={14} />
                Showing {visibleProjects.length} of {projects.length} projects
              </span>
              <span>Auto advances every 3 seconds</span>
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center">
            <FolderKanban className="mx-auto size-9 text-indigo-300" />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              New projects are on the way
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Published work will appear here as it is added.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

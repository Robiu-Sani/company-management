'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Cloud,
  Code2,
  Database,
  Layers3,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import type { IconType } from 'react-icons';
import {
  SiAndroid,
  SiAngular,
  SiAstro,
  SiBootstrap,
  SiCloudflare,
  SiDjango,
  SiDocker,
  SiDotnet,
  SiExpo,
  SiExpress,
  SiFastapi,
  SiFirebase,
  SiFlask,
  SiFlutter,
  SiGithubactions,
  SiGo,
  SiHono,
  SiIos,
  SiJavascript,
  SiKotlin,
  SiLaravel,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenjdk,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiRemix,
  SiRust,
  SiSass,
  SiShadcnui,
  SiSpringboot,
  SiSqlite,
  SiSvelte,
  SiSupabase,
  SiSwift,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVuedotjs,
} from 'react-icons/si';

type Category =
  | 'Frontend'
  | 'Backend'
  | 'Database'
  | 'Languages'
  | 'Mobile'
  | 'Cloud & DevOps'
  | 'Styling & UI';
type Technology = {
  name: string;
  category: Category;
  summary: string;
  mark: string;
  color: string;
  tags: string[];
};
const technologies: Technology[] = [
  {
    name: 'React',
    category: 'Frontend',
    summary: 'Build interactive interfaces from reusable components.',
    mark: 'R',
    color: 'bg-sky-500/10 text-sky-600',
    tags: ['UI', 'Components', 'Meta'],
  },
  {
    name: 'Next.js',
    category: 'Frontend',
    summary: 'A full-stack React framework for fast, discoverable websites.',
    mark: 'N',
    color: 'bg-slate-900 text-white dark:bg-white dark:text-slate-900',
    tags: ['React', 'SSR', 'Full stack'],
  },
  {
    name: 'Vue.js',
    category: 'Frontend',
    summary: 'An approachable progressive framework for modern web apps.',
    mark: 'V',
    color: 'bg-emerald-500/10 text-emerald-600',
    tags: ['UI', 'Progressive'],
  },
  {
    name: 'Nuxt',
    category: 'Frontend',
    summary: 'A productive full-stack framework built around Vue.',
    mark: 'Nu',
    color: 'bg-emerald-600/10 text-emerald-700',
    tags: ['Vue', 'SSR'],
  },
  {
    name: 'Angular',
    category: 'Frontend',
    summary: 'A complete platform for structured, large-scale applications.',
    mark: 'A',
    color: 'bg-rose-500/10 text-rose-600',
    tags: ['TypeScript', 'Enterprise'],
  },
  {
    name: 'Svelte',
    category: 'Frontend',
    summary: 'A compiler-first approach to lean, expressive interfaces.',
    mark: 'S',
    color: 'bg-orange-500/10 text-orange-600',
    tags: ['UI', 'Compiler'],
  },
  {
    name: 'SvelteKit',
    category: 'Frontend',
    summary: 'Routing, rendering, and server features for Svelte projects.',
    mark: 'Sk',
    color: 'bg-orange-600/10 text-orange-700',
    tags: ['Svelte', 'Full stack'],
  },
  {
    name: 'Astro',
    category: 'Frontend',
    summary: 'Content-focused sites with a fast-by-default approach.',
    mark: 'As',
    color: 'bg-violet-500/10 text-violet-600',
    tags: ['Content', 'Islands'],
  },
  {
    name: 'Remix',
    category: 'Frontend',
    summary: 'Web standards and nested routing for resilient experiences.',
    mark: 'Rm',
    color: 'bg-indigo-500/10 text-indigo-600',
    tags: ['React', 'Web standards'],
  },
  {
    name: 'Express.js',
    category: 'Backend',
    summary: 'Flexible routing and middleware for Node.js servers.',
    mark: 'Ex',
    color: 'bg-slate-500/10 text-slate-700',
    tags: ['Node.js', 'API'],
  },
  {
    name: 'Hono',
    category: 'Backend',
    summary: 'A small, fast web framework for APIs across runtimes.',
    mark: 'H',
    color: 'bg-orange-500/10 text-orange-600',
    tags: ['API', 'Edge'],
  },
  {
    name: 'NestJS',
    category: 'Backend',
    summary: 'A structured Node.js framework for maintainable services.',
    mark: 'Ne',
    color: 'bg-rose-500/10 text-rose-600',
    tags: ['Node.js', 'TypeScript'],
  },
  {
    name: 'Django',
    category: 'Backend',
    summary: 'A batteries-included Python framework for secure web apps.',
    mark: 'Dj',
    color: 'bg-emerald-700/10 text-emerald-700',
    tags: ['Python', 'Full stack'],
  },
  {
    name: 'FastAPI',
    category: 'Backend',
    summary: 'A modern Python framework for typed, high-performance APIs.',
    mark: 'Fa',
    color: 'bg-teal-500/10 text-teal-600',
    tags: ['Python', 'API'],
  },
  {
    name: 'Flask',
    category: 'Backend',
    summary: 'A lightweight Python foundation for custom web services.',
    mark: 'Fl',
    color: 'bg-slate-500/10 text-slate-700',
    tags: ['Python', 'Flexible'],
  },
  {
    name: 'Laravel',
    category: 'Backend',
    summary: 'A developer-friendly PHP framework with expressive tools.',
    mark: 'La',
    color: 'bg-red-500/10 text-red-600',
    tags: ['PHP', 'Full stack'],
  },
  {
    name: 'Spring Boot',
    category: 'Backend',
    summary: 'A production-ready foundation for Java services and APIs.',
    mark: 'Sp',
    color: 'bg-green-600/10 text-green-700',
    tags: ['Java', 'Enterprise'],
  },
  {
    name: 'ASP.NET Core',
    category: 'Backend',
    summary: 'Cross-platform tools for building fast .NET web apps.',
    mark: '.N',
    color: 'bg-purple-500/10 text-purple-600',
    tags: ['C#', 'API'],
  },
  {
    name: 'Node.js',
    category: 'Backend',
    summary: 'Run JavaScript on the server for tools, services, and APIs.',
    mark: 'No',
    color: 'bg-lime-600/10 text-lime-700',
    tags: ['JavaScript', 'Runtime'],
  },
  {
    name: 'MongoDB',
    category: 'Database',
    summary: 'A document database for flexible, evolving application data.',
    mark: 'M',
    color: 'bg-green-600/10 text-green-700',
    tags: ['Document', 'NoSQL'],
  },
  {
    name: 'PostgreSQL',
    category: 'Database',
    summary: 'A dependable relational database with powerful SQL features.',
    mark: 'Pg',
    color: 'bg-blue-500/10 text-blue-600',
    tags: ['SQL', 'Relational'],
  },
  {
    name: 'MySQL',
    category: 'Database',
    summary: 'A widely used relational database for web applications.',
    mark: 'My',
    color: 'bg-sky-600/10 text-sky-700',
    tags: ['SQL', 'Relational'],
  },
  {
    name: 'SQLite',
    category: 'Database',
    summary: 'A small, serverless database stored directly in a file.',
    mark: 'Sq',
    color: 'bg-cyan-600/10 text-cyan-700',
    tags: ['SQL', 'Embedded'],
  },
  {
    name: 'Redis',
    category: 'Database',
    summary: 'An in-memory data store for caching, queues, and fast lookups.',
    mark: 'Re',
    color: 'bg-red-500/10 text-red-600',
    tags: ['Cache', 'Data store'],
  },
  {
    name: 'Supabase',
    category: 'Database',
    summary: 'Postgres-powered database, authentication, and storage tools.',
    mark: 'Su',
    color: 'bg-emerald-500/10 text-emerald-600',
    tags: ['PostgreSQL', 'Backend'],
  },
  {
    name: 'Firebase',
    category: 'Database',
    summary: 'Managed database and app services for web and mobile teams.',
    mark: 'Fi',
    color: 'bg-amber-500/10 text-amber-600',
    tags: ['Realtime', 'Backend'],
  },
  {
    name: 'JavaScript',
    category: 'Languages',
    summary: 'The language that brings interaction to the modern web.',
    mark: 'JS',
    color: 'bg-yellow-400/20 text-yellow-700',
    tags: ['Web', 'ECMAScript'],
  },
  {
    name: 'TypeScript',
    category: 'Languages',
    summary: 'JavaScript with types for clearer, more maintainable code.',
    mark: 'TS',
    color: 'bg-blue-600/10 text-blue-700',
    tags: ['Typed', 'JavaScript'],
  },
  {
    name: 'Python',
    category: 'Languages',
    summary: 'A readable, versatile language for apps, APIs, and automation.',
    mark: 'Py',
    color: 'bg-yellow-500/10 text-yellow-700',
    tags: ['Backend', 'Automation'],
  },
  {
    name: 'PHP',
    category: 'Languages',
    summary: 'A server-side language powering a large part of the web.',
    mark: 'PHP',
    color: 'bg-indigo-500/10 text-indigo-600',
    tags: ['Web', 'Server'],
  },
  {
    name: 'Java',
    category: 'Languages',
    summary: 'A mature language for scalable services and business software.',
    mark: 'J',
    color: 'bg-orange-500/10 text-orange-600',
    tags: ['Backend', 'Enterprise'],
  },
  {
    name: 'Kotlin',
    category: 'Languages',
    summary: 'A concise, modern language for JVM and Android development.',
    mark: 'Kt',
    color: 'bg-violet-500/10 text-violet-600',
    tags: ['JVM', 'Android'],
  },
  {
    name: 'Swift',
    category: 'Languages',
    summary: 'A powerful language for software across Apple platforms.',
    mark: 'Sw',
    color: 'bg-orange-500/10 text-orange-600',
    tags: ['Apple', 'Mobile'],
  },
  {
    name: 'Go',
    category: 'Languages',
    summary: 'A compiled language designed for simple, efficient services.',
    mark: 'Go',
    color: 'bg-cyan-500/10 text-cyan-700',
    tags: ['Backend', 'Systems'],
  },
  {
    name: 'Rust',
    category: 'Languages',
    summary: 'A systems language focused on performance and memory safety.',
    mark: 'Rs',
    color: 'bg-orange-700/10 text-orange-800',
    tags: ['Systems', 'Performance'],
  },
  {
    name: 'C#',
    category: 'Languages',
    summary: 'A versatile language for .NET apps, services, and games.',
    mark: 'C#',
    color: 'bg-purple-600/10 text-purple-700',
    tags: ['.NET', 'Games'],
  },
  {
    name: 'React Native',
    category: 'Mobile',
    summary: 'Create native mobile apps with React and shared JavaScript.',
    mark: 'RN',
    color: 'bg-sky-500/10 text-sky-600',
    tags: ['iOS', 'Android'],
  },
  {
    name: 'Expo',
    category: 'Mobile',
    summary: 'Tools and services that simplify React Native app delivery.',
    mark: 'Ex',
    color: 'bg-slate-800/10 text-slate-700',
    tags: ['React Native', 'Apps'],
  },
  {
    name: 'Flutter',
    category: 'Mobile',
    summary: 'Build expressive multiplatform apps from one Dart codebase.',
    mark: 'Fl',
    color: 'bg-sky-500/10 text-sky-600',
    tags: ['Dart', 'Cross-platform'],
  },
  {
    name: 'Android',
    category: 'Mobile',
    summary: 'Native app development for the Android platform.',
    mark: 'An',
    color: 'bg-green-500/10 text-green-700',
    tags: ['Kotlin', 'Native'],
  },
  {
    name: 'iOS',
    category: 'Mobile',
    summary: 'Native experiences for iPhone and iPad with Apple tools.',
    mark: 'iOS',
    color: 'bg-slate-500/10 text-slate-700',
    tags: ['Swift', 'Native'],
  },
  {
    name: 'Tailwind CSS',
    category: 'Styling & UI',
    summary: 'Compose custom interfaces with a utility-first CSS system.',
    mark: 'Tw',
    color: 'bg-cyan-500/10 text-cyan-700',
    tags: ['CSS', 'Utility-first'],
  },
  {
    name: 'CSS & Sass',
    category: 'Styling & UI',
    summary: 'Style responsive layouts, visual systems, and interactions.',
    mark: 'Cs',
    color: 'bg-blue-500/10 text-blue-600',
    tags: ['Styles', 'Responsive'],
  },
  {
    name: 'shadcn/ui',
    category: 'Styling & UI',
    summary: 'Accessible, customizable UI components built for your codebase.',
    mark: 'Sh',
    color: 'bg-slate-900/10 text-slate-800',
    tags: ['React', 'Components'],
  },
  {
    name: 'Bootstrap',
    category: 'Styling & UI',
    summary: 'A familiar component and grid system for responsive websites.',
    mark: 'Bs',
    color: 'bg-purple-500/10 text-purple-600',
    tags: ['CSS', 'Components'],
  },
  {
    name: 'AWS',
    category: 'Cloud & DevOps',
    summary: 'Cloud infrastructure and managed services for applications.',
    mark: 'AWS',
    color: 'bg-amber-500/10 text-amber-700',
    tags: ['Cloud', 'Infrastructure'],
  },
  {
    name: 'Vercel',
    category: 'Cloud & DevOps',
    summary: 'Deploy frontend projects and serverless functions with ease.',
    mark: 'Ve',
    color: 'bg-slate-900 text-white dark:bg-white dark:text-slate-900',
    tags: ['Hosting', 'Deploy'],
  },
  {
    name: 'Cloudflare',
    category: 'Cloud & DevOps',
    summary: 'Network, security, and edge computing for internet apps.',
    mark: 'Cf',
    color: 'bg-orange-500/10 text-orange-600',
    tags: ['Edge', 'Security'],
  },
  {
    name: 'Docker',
    category: 'Cloud & DevOps',
    summary: 'Package applications into consistent, portable containers.',
    mark: 'Do',
    color: 'bg-blue-500/10 text-blue-600',
    tags: ['Containers', 'DevOps'],
  },
  {
    name: 'GitHub Actions',
    category: 'Cloud & DevOps',
    summary: 'Automate testing, builds, and deployments in your workflow.',
    mark: 'GH',
    color: 'bg-slate-800/10 text-slate-700',
    tags: ['CI/CD', 'Automation'],
  },
  {
    name: 'Linux',
    category: 'Cloud & DevOps',
    summary: 'A reliable foundation for servers, tooling, and deployments.',
    mark: 'Lx',
    color: 'bg-amber-500/10 text-amber-700',
    tags: ['Servers', 'Open source'],
  },
];

const categoryIcons: Record<Category, typeof Code2> = {
  Frontend: Code2,
  Backend: Braces,
  Database,
  Languages: Braces,
  Mobile: Smartphone,
  'Cloud & DevOps': Cloud,
  'Styling & UI': Layers3,
};
const technologyMarks: Record<
  string,
  { icon: IconType | typeof Cloud; color: string }
> = {
  React: { icon: SiReact, color: '#61DAFB' },
  'Next.js': { icon: SiNextdotjs, color: '#64748B' },
  'Vue.js': { icon: SiVuedotjs, color: '#42B883' },
  Nuxt: { icon: SiVuedotjs, color: '#00DC82' },
  Angular: { icon: SiAngular, color: '#DD0031' },
  Svelte: { icon: SiSvelte, color: '#FF3E00' },
  SvelteKit: { icon: SiSvelte, color: '#FF3E00' },
  Astro: { icon: SiAstro, color: '#BC52EE' },
  Remix: { icon: SiRemix, color: '#64748B' },
  'Express.js': { icon: SiExpress, color: '#444444' },
  Hono: { icon: SiHono, color: '#E36002' },
  NestJS: { icon: SiNestjs, color: '#E0234E' },
  Django: { icon: SiDjango, color: '#092E20' },
  FastAPI: { icon: SiFastapi, color: '#009688' },
  Flask: { icon: SiFlask, color: '#333333' },
  Laravel: { icon: SiLaravel, color: '#FF2D20' },
  'Spring Boot': { icon: SiSpringboot, color: '#6DB33F' },
  'ASP.NET Core': { icon: SiDotnet, color: '#512BD4' },
  'Node.js': { icon: SiNodedotjs, color: '#5FA04E' },
  MongoDB: { icon: SiMongodb, color: '#47A248' },
  PostgreSQL: { icon: SiPostgresql, color: '#4169E1' },
  MySQL: { icon: SiMysql, color: '#4479A1' },
  SQLite: { icon: SiSqlite, color: '#003B57' },
  Redis: { icon: SiRedis, color: '#DC382D' },
  Supabase: { icon: SiSupabase, color: '#3FCF8E' },
  Firebase: { icon: SiFirebase, color: '#DD2C00' },
  JavaScript: { icon: SiJavascript, color: '#F7DF1E' },
  TypeScript: { icon: SiTypescript, color: '#3178C6' },
  Python: { icon: SiPython, color: '#3776AB' },
  PHP: { icon: SiPhp, color: '#777BB4' },
  Java: { icon: SiOpenjdk, color: '#F89820' },
  Kotlin: { icon: SiKotlin, color: '#7F52FF' },
  Swift: { icon: SiSwift, color: '#F05138' },
  Go: { icon: SiGo, color: '#00ADD8' },
  Rust: { icon: SiRust, color: '#DEA584' },
  'C#': { icon: SiDotnet, color: '#512BD4' },
  'React Native': { icon: SiReact, color: '#61DAFB' },
  Expo: { icon: SiExpo, color: '#4630EB' },
  Flutter: { icon: SiFlutter, color: '#02569B' },
  Android: { icon: SiAndroid, color: '#3DDC84' },
  iOS: { icon: SiIos, color: '#64748B' },
  'Tailwind CSS': { icon: SiTailwindcss, color: '#06B6D4' },
  'CSS & Sass': { icon: SiSass, color: '#CC6699' },
  'shadcn/ui': { icon: SiShadcnui, color: '#64748B' },
  Bootstrap: { icon: SiBootstrap, color: '#7952B3' },
  AWS: { icon: Cloud, color: '#FF9900' },
  Vercel: { icon: SiVercel, color: '#64748B' },
  Cloudflare: { icon: SiCloudflare, color: '#F38020' },
  Docker: { icon: SiDocker, color: '#2496ED' },
  'GitHub Actions': { icon: SiGithubactions, color: '#2088FF' },
  Linux: { icon: SiLinux, color: '#FCC624' },
};
const categories = [
  'All technologies',
  ...Array.from(new Set(technologies.map((item) => item.category))),
];

export default function TechnologyDirectory() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('All technologies');
  const visible = useMemo(
    () =>
      technologies.filter((item) => {
        const matchesCategory =
          selected === 'All technologies' || item.category === selected;
        const matchesQuery =
          `${item.name} ${item.category} ${item.summary} ${item.tags.join(' ')}`
            .toLowerCase()
            .includes(query.trim().toLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [query, selected],
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 px-5 py-10 text-white shadow-xl shadow-indigo-500/25 sm:px-9 sm:py-14 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-24 -z-10 size-[30rem] rounded-full bg-cyan-400/20 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-52 left-1/4 -z-10 size-[28rem] rounded-full bg-violet-500/20 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '19px 19px',
          }}
        />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/75">
            <Code2 className="size-3.5 text-cyan-200" />
            Our toolkit
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            The right tools
            <br />
            <span className="text-cyan-200">for what’s next.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
            Explore the technologies we use to shape fast websites, helpful
            apps, and dependable digital products—from the first interface to
            the database behind it.
          </p>
          <div className="mt-7 flex flex-wrap gap-2 text-xs text-white/65">
            <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5">
              {technologies.length}+ technologies
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5">
              {categories.length - 1} areas of expertise
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5">
              Thoughtful technology choices
            </span>
          </div>
        </div>
      </header>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
              Explore the stack
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              A toolkit for every layer
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Search by name or purpose, or choose a category to narrow things
              down.
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search technologies"
              aria-label="Search technologies"
              className="bg-card focus:border-primary/50 focus:ring-primary/10 h-11 w-full rounded-xl border pr-10 pl-10 text-sm outline-none focus:ring-4"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-muted-foreground hover:bg-muted absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>
        <nav
          aria-label="Technology categories"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelected(category)}
              aria-pressed={selected === category}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition ${selected === category ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground'}`}
            >
              {category === 'All technologies'
                ? `All (${technologies.length})`
                : `${category} (${technologies.filter((item) => item.category === category).length})`}
            </button>
          ))}
        </nav>
        <div
          aria-live="polite"
          className="text-muted-foreground flex items-center justify-between text-xs"
        >
          <span>
            {visible.length}{' '}
            {visible.length === 1 ? 'technology' : 'technologies'}{' '}
            {selected !== 'All technologies' ? `in ${selected}` : 'to explore'}
          </span>
          <span className="hidden sm:inline">
            Built around your goals, not trends alone
          </span>
        </div>
        {visible.length ? (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {visible.map((item) => {
              const CategoryIcon = categoryIcons[item.category];
              const brand = technologyMarks[item.name] || {
                icon: Code2,
                color: '#64748B',
              };
              const BrandIcon = brand.icon;
              return (
                <article
                  key={item.name}
                  style={{
                    borderColor: `color-mix(in srgb, ${brand.color} 28%, var(--border))`,
                    background: `linear-gradient(145deg, color-mix(in srgb, ${brand.color} 11%, var(--card)), var(--card) 68%)`,
                  }}
                  className="group relative overflow-hidden rounded-2xl border p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:rounded-3xl sm:p-5"
                >
                  <div
                    aria-hidden="true"
                    style={{
                      background: `radial-gradient(circle, color-mix(in srgb, ${brand.color} 18%, transparent), transparent 70%)`,
                    }}
                    className="pointer-events-none absolute -top-16 -right-12 size-40 opacity-60 transition group-hover:scale-125"
                  />
                  <div className="relative flex items-start justify-between gap-4">
                    <span
                      style={{
                        backgroundColor: `color-mix(in srgb, ${brand.color} 15%, transparent)`,
                      }}
                      className="grid size-14 shrink-0 place-items-center rounded-2xl ring-1 ring-black/[0.035] ring-inset"
                    >
                      <BrandIcon
                        aria-hidden="true"
                        style={{ color: brand.color }}
                        className="size-8"
                      />
                    </span>
                    <span className="border-border/70 bg-background/75 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur">
                      <CategoryIcon className="size-3.5" />
                      {item.category}
                    </span>
                  </div>
                  <div className="relative mt-5">
                    <h3 className="text-lg font-semibold tracking-tight">
                      {item.name}
                    </h3>
                    <p className="text-muted-foreground mt-2 min-h-10 text-sm leading-5">
                      {item.summary}
                    </p>
                  </div>
                  <div className="border-border/70 relative mt-4 flex flex-wrap gap-1.5 border-t pt-4">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-background/75 text-muted-foreground rounded-full px-2.5 py-1 text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-card rounded-3xl border border-dashed p-12 text-center">
            <Search className="text-muted-foreground/50 mx-auto size-8" />
            <h3 className="mt-3 font-semibold">No technologies found</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Try a different search or choose another category.
            </p>
            <button
              onClick={() => {
                setQuery('');
                setSelected('All technologies');
              }}
              className="mt-4 rounded-lg border px-3 py-2 text-sm"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      <section className="bg-muted/30 flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="text-primary flex items-center gap-2 text-xs font-semibold tracking-[.16em] uppercase">
            <SparkleMark />
            Build with intention
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            Have a project in mind?
          </h2>
          <p className="text-muted-foreground mt-1 max-w-xl text-sm leading-6">
            Tell us what you need. We’ll help choose a stack that fits your
            goals, timeline, and team.
          </p>
        </div>
        <Link
          href="/request"
          className="bg-primary text-primary-foreground inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
        >
          Talk about your project <ArrowRight className="size-4" />
        </Link>
      </section>
    </main>
  );
}

function SparkleMark() {
  return (
    <span aria-hidden="true" className="bg-primary size-1.5 rounded-full" />
  );
}

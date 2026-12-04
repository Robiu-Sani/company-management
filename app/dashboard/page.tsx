import Link from 'next/link';
import Image from 'next/image';
import { connection } from 'next/server';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  LayoutGrid,
  MessageSquareText,
  NotebookPen,
  Plus,
  Settings2,
  Sparkles,
  Users,
} from 'lucide-react';
import connectDB from '@/app/lib/connectDB';
import Blog from '@/app/models/Blog';
import Lead from '@/app/models/Lead';
import Request from '@/app/models/Request';
import Template from '@/app/models/Template';
import User from '@/app/models/user';
import { RevenueChart, type ActivityMonth } from './revenue-chart';

export const instant = false;
const brandName = process.env.NEXT_PUBLIC_NAME || 'WEBCRAFTR';
const shortcuts = [
  {
    title: 'New blog',
    hint: 'Write an article',
    href: '/dashboard/blog',
    icon: BookOpen,
    tone: 'bg-violet-500/10 text-violet-600',
  },
  {
    title: 'Requests',
    hint: 'Review inquiries',
    href: '/dashboard/requests',
    icon: MessageSquareText,
    tone: 'bg-blue-500/10 text-blue-600',
  },
  {
    title: 'Leads',
    hint: 'Manage contacts',
    href: '/dashboard/lead-data',
    icon: Users,
    tone: 'bg-emerald-500/10 text-emerald-600',
  },
  {
    title: 'Templates',
    hint: 'Browse your catalog',
    href: '/dashboard/templates',
    icon: LayoutGrid,
    tone: 'bg-amber-500/10 text-amber-600',
  },
  {
    title: 'Notes',
    hint: 'Capture a thought',
    href: '/dashboard/note',
    icon: NotebookPen,
    tone: 'bg-primary/10 text-primary',
  },
  {
    title: 'Calendar',
    hint: 'Plan your day',
    href: '/dashboard/calender',
    icon: CalendarDays,
    tone: 'bg-rose-500/10 text-rose-600',
  },
  {
    title: 'Projects',
    hint: 'Track your work',
    href: '/dashboard/projects',
    icon: FolderKanban,
    tone: 'bg-cyan-500/10 text-cyan-600',
  },
  {
    title: 'Settings',
    hint: 'Tune your workspace',
    href: '/dashboard/segings',
    icon: Settings2,
    tone: 'bg-slate-500/10 text-slate-600',
  },
];

export default async function Page() {
  await connection();
  await connectDB();
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [
    totalTemplates,
    activeTemplates,
    totalClients,
    pendingRequests,
    totalRequests,
    totalBlogs,
    newLeads,
    recentRequests,
  ] = await Promise.all([
    Template.countDocuments(),
    Template.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'user' }),
    Request.countDocuments({ status: 'pending' }),
    Request.countDocuments(),
    Blog.countDocuments(),
    Lead.countDocuments({ status: 'new' }),
    Request.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('websiteName contactMethod budget status createdAt')
      .lean(),
  ]);
  const [requestHistory, blogHistory] = await Promise.all([
    Request.find({ createdAt: { $gte: sixMonthsAgo } })
      .select('createdAt')
      .lean(),
    Blog.find({ createdAt: { $gte: sixMonthsAgo } })
      .select('createdAt')
      .lean(),
  ]);
  const activity: ActivityMonth[] = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return {
      month: new Intl.DateTimeFormat('en', { month: 'short' }).format(date),
      requests: 0,
      posts: 0,
    };
  });
  const baseline = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthIndex = (value: Date) =>
    (value.getFullYear() - baseline.getFullYear()) * 12 +
    value.getMonth() -
    baseline.getMonth();
  for (const item of requestHistory) {
    if (!item.createdAt) continue;
    const index = monthIndex(new Date(item.createdAt));
    if (activity[index]) activity[index].requests += 1;
  }
  for (const item of blogHistory) {
    if (!item.createdAt) continue;
    const index = monthIndex(new Date(item.createdAt));
    if (activity[index]) activity[index].posts += 1;
  }
  const metrics = [
    {
      title: 'People in your community',
      value: totalClients,
      note: 'Registered accounts',
      icon: Users,
      tone: 'bg-blue-500/10 text-blue-600',
    },
    {
      title: 'Ready to explore',
      value: activeTemplates,
      note: `${totalTemplates} templates in your catalog`,
      icon: LayoutGrid,
      tone: 'bg-violet-500/10 text-violet-600',
    },
    {
      title: 'New inquiries',
      value: pendingRequests,
      note: `${totalRequests} requests in total`,
      icon: MessageSquareText,
      tone: 'bg-amber-500/10 text-amber-600',
    },
    {
      title: 'Blog library',
      value: totalBlogs,
      note: 'Articles and drafts',
      icon: BookOpen,
      tone: 'bg-emerald-500/10 text-emerald-600',
    },
    {
      title: 'New leads',
      value: newLeads,
      note: 'Contacts to follow up',
      icon: Users,
      tone: 'bg-cyan-500/10 text-cyan-600',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 p-3 pb-5 sm:space-y-8 sm:p-6 lg:p-8">
      <header className="bg-card relative isolate hidden min-h-64 overflow-hidden rounded-[2rem] border shadow-sm sm:block lg:min-h-72">
        <div
          aria-hidden="true"
          className="bg-primary/10 pointer-events-none absolute -top-40 -right-28 -z-10 size-[34rem] rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage:
              'linear-gradient(to bottom right, black, transparent 80%)',
          }}
        />
        <div className="flex h-full min-h-64 flex-col justify-between gap-8 p-7 lg:min-h-72 lg:flex-row lg:items-end lg:p-10">
          <div className="max-w-2xl">
            <div className="bg-background/70 text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium">
              <Sparkles className="text-primary size-3.5" />
              Your workspace, in motion
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight lg:text-5xl">
              Good things are
              <br />
              <span className="text-primary">taking shape.</span>
            </h1>
            <p className="text-muted-foreground mt-4 max-w-lg text-sm leading-6">
              A home for your ideas, projects, and the people building alongside
              you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard/overview"
                className="bg-primary text-primary-foreground shadow-primary/15 inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg"
              >
                Open overview <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/dashboard/requests"
                className="bg-background/70 inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium"
              >
                Review requests <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
          <div className="grid min-w-[260px] grid-cols-2 gap-3">
            <div className="bg-background/70 rounded-2xl border p-4 backdrop-blur">
              <span className="bg-primary/10 text-primary grid size-9 place-items-center rounded-xl">
                <MessageSquareText className="size-4" />
              </span>
              <p className="mt-3 text-2xl font-semibold tabular-nums">
                {pendingRequests}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Waiting for a reply
              </p>
            </div>
            <div className="bg-background/70 rounded-2xl border p-4 backdrop-blur">
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="size-4" />
              </span>
              <p className="mt-3 text-2xl font-semibold tabular-nums">
                {activeTemplates}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Active templates
              </p>
            </div>
          </div>
        </div>
      </header>

      <section
        aria-label="Mobile account card"
        className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/30 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 p-5 text-white shadow-xl shadow-indigo-500/30 sm:hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 -z-10 size-64 rounded-full bg-cyan-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-14 -z-10 size-64 rounded-full bg-indigo-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '17px 17px',
          }}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center overflow-hidden rounded-xl bg-white/10 p-1.5 ring-1 ring-white/15">
              <Image
                src="/logo.png"
                alt={`${brandName} logo`}
                width={32}
                height={32}
                className="size-full object-contain"
                priority
              />
            </div>
            <span className="max-w-44 truncate text-sm font-semibold tracking-wide">
              {brandName}
            </span>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/80">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Workspace active
          </span>
        </div>
        <div className="mt-9 flex items-end justify-between">
          <div>
            <p className="text-xs text-white/60">Your workspace</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
              {totalClients.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-white/65">
              people in your community
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[.18em] text-white/50 uppercase">
              New requests
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {pendingRequests.toString().padStart(2, '0')}
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
          <div>
            <p className="text-[10px] tracking-wider text-white/45 uppercase">
              Available collection
            </p>
            <p className="mt-1 text-sm font-medium">
              {activeTemplates} active templates
            </p>
          </div>
          <Link
            href="/dashboard/overview"
            aria-label="Open workspace overview"
            className="grid size-10 place-items-center rounded-full bg-white text-slate-900 transition hover:scale-105"
          >
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-primary hidden text-xs font-semibold tracking-[.18em] uppercase sm:block">
            Your workspace
          </p>
          <h2 className="text-lg font-semibold tracking-tight sm:mt-1 sm:text-2xl">
            A little bit of everything
          </h2>
          <p className="text-muted-foreground mt-1 hidden text-sm sm:block">
            Pick up where you left off or jump into another part of your
            workspace.
          </p>
        </div>
        <Link
          href="/dashboard/overview"
          className="text-primary inline-flex items-center gap-1 text-xs font-medium sm:hidden"
        >
          Full overview <ArrowRight className="size-3.5" />
        </Link>
      </div>
      <section
        aria-label="Workspace sections"
        className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
      >
        {shortcuts.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group bg-card hover:border-primary/25 relative flex min-h-[118px] flex-col justify-between overflow-hidden rounded-2xl border p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:min-h-40 sm:rounded-3xl sm:p-5"
          >
            <div className="flex items-start justify-between">
              <span
                className={`grid size-10 place-items-center rounded-xl ${item.tone} sm:size-11 sm:rounded-2xl`}
              >
                <item.icon className="size-5" />
              </span>
              <ArrowUpRight className="text-muted-foreground/50 group-hover:text-primary size-4 transition" />
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-semibold sm:text-base">
                {item.title}
              </h3>
              <p className="text-muted-foreground mt-1 hidden text-xs sm:block">
                {item.hint}
              </p>
            </div>
          </Link>
        ))}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <article
            key={metric.title}
            className="bg-card flex items-center gap-3 rounded-2xl border p-4 shadow-sm sm:gap-4 sm:p-5"
          >
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl ${metric.tone}`}
            >
              <metric.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-muted-foreground truncate text-xs">
                {metric.title}
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
                {metric.value.toLocaleString()}
              </p>
              <p className="text-muted-foreground mt-0.5 hidden truncate text-xs sm:block">
                {metric.note}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.8fr)]">
        <RevenueChart data={activity} />
        <article className="bg-card overflow-hidden rounded-2xl border shadow-sm sm:rounded-3xl">
          <header className="flex items-center justify-between border-b p-4 sm:p-5">
            <div>
              <h2 className="font-semibold">Latest requests</h2>
              <p className="text-muted-foreground mt-1 text-xs">
                The newest conversations in your inbox
              </p>
            </div>
            <Link
              href="/dashboard/requests"
              className="hover:bg-muted grid size-9 place-items-center rounded-xl border"
              aria-label="View all requests"
            >
              <ArrowUpRight className="size-4" />
            </Link>
          </header>
          {recentRequests.length ? (
            <div className="divide-y">
              {recentRequests.map((request) => (
                <Link
                  href="/dashboard/requests"
                  key={String(request._id)}
                  className="hover:bg-muted/30 flex items-center gap-3 p-4 transition sm:px-5"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600">
                    <BriefcaseBusiness className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {request.websiteName}
                    </span>
                    <span className="text-muted-foreground mt-1 block truncate text-xs capitalize">
                      {String(request.status).replaceAll('_', ' ')} ·{' '}
                      {request.contactMethod}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">
                    ৳{Number(request.budget).toLocaleString('en-BD')}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center p-6 text-center">
              <span className="bg-muted grid size-11 place-items-center rounded-2xl">
                <Bell className="text-muted-foreground size-5" />
              </span>
              <p className="mt-3 text-sm font-medium">Inbox is clear</p>
              <p className="text-muted-foreground mt-1 text-xs">
                New website inquiries show up here.
              </p>
            </div>
          )}
        </article>
      </section>

      <section className="bg-muted/30 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:rounded-3xl sm:p-6">
        <div className="flex items-center gap-3">
          <span className="bg-background text-primary grid size-10 place-items-center rounded-xl shadow-sm">
            <Plus className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">Need a fresh start?</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              Create something new or organize today’s work.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Link
            href="/dashboard/blog"
            className="bg-card inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-medium sm:px-4 sm:text-sm"
          >
            <BookOpen className="size-4" />
            Write a blog
          </Link>
          <Link
            href="/dashboard/note"
            className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium sm:px-4 sm:text-sm"
          >
            <NotebookPen className="size-4" />
            Add a note
          </Link>
        </div>
      </section>
    </div>
  );
}

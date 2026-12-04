'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { addDays, format, isSameDay, startOfDay, subDays } from 'date-fns';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  NotebookPen,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';

type DbActivity = {
  id: string;
  kind: 'blog' | 'request' | 'lead' | 'template';
  title: string;
  detail: string;
  createdAt: string;
};
type LocalEntry = {
  id: string;
  date: string;
  title: string;
  body: string;
  link: string;
  updatedAt: number;
};
type Totals = {
  blogs: number;
  requests: number;
  leads: number;
  templates: number;
};
type OverviewData = { totals: Totals; activity: DbActivity[] };
const blank: OverviewData = {
  totals: { blogs: 0, requests: 0, leads: 0, templates: 0 },
  activity: [],
};

function readEntries(): Promise<LocalEntry[]> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined')
      return reject(new Error('IndexedDB unavailable'));
    const opening = indexedDB.open('webcraftr-workspace', 1);
    opening.onupgradeneeded = () => {
      if (!opening.result.objectStoreNames.contains('daily-entries'))
        opening.result.createObjectStore('daily-entries', { keyPath: 'id' });
    };
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const request = db
        .transaction('daily-entries', 'readonly')
        .objectStore('daily-entries')
        .getAll();
      request.onsuccess = () => {
        resolve(request.result as LocalEntry[]);
        db.close();
      };
      request.onerror = () => {
        reject(request.error);
        db.close();
      };
    };
  });
}

async function fetchJson(url: string) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(url);
  return response.json();
}

export function OverviewWorkspace() {
  const [day, setDay] = useState(() => startOfDay(new Date()));
  const [overview, setOverview] = useState(blank);
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const dateKey = format(day, 'yyyy-MM-dd');

  const refresh = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    const endpoints = [
      '/api/blog?limit=100&sort=newest',
      '/api/request?limit=50&sort=newest',
      '/api/leads?limit=100&page=1',
      '/api/template?limit=50&sort=newest&active=all',
    ];
    const results = await Promise.allSettled(endpoints.map(fetchJson));
    const next: OverviewData = { totals: { ...blank.totals }, activity: [] };
    const failed: string[] = [];
    const pushRows = (
      kind: DbActivity['kind'],
      rows: Record<string, unknown>[],
      total: number,
      titleField: string,
      detail: (row: Record<string, unknown>) => string,
    ) => {
      const totalField: keyof Totals =
        kind === 'blog'
          ? 'blogs'
          : kind === 'request'
            ? 'requests'
            : kind === 'lead'
              ? 'leads'
              : 'templates';
      next.totals[totalField] = total;
      for (const row of rows) {
        const createdAt = row.createdAt || row.updatedAt;
        if (createdAt)
          next.activity.push({
            id: `${kind}-${String(row._id)}`,
            kind,
            title: String(row[titleField] || `New ${kind}`),
            detail: detail(row),
            createdAt: String(createdAt),
          });
      }
    };
    const b = results[0];
    if (b.status === 'fulfilled' && b.value.success) {
      const p = b.value.data || {};
      pushRows(
        'blog',
        p.blogs || [],
        p.pagination?.total || 0,
        'title',
        (row) =>
          `${String(row.status || 'draft')} · ${String(row.author || 'Blog')}`,
      );
    } else failed.push('blogs');
    const r = results[1];
    if (r.status === 'fulfilled' && r.value.success)
      pushRows(
        'request',
        r.value.data || [],
        r.value.pagination?.total || 0,
        'websiteName',
        (row) =>
          `${String(row.status || 'pending')} · ${String(row.contactMethod || 'request')}`,
      );
    else failed.push('requests');
    const l = results[2];
    if (l.status === 'fulfilled' && l.value.success) {
      const p = l.value.data || {};
      pushRows(
        'lead',
        p.leads || [],
        p.total || 0,
        'name',
        (row) =>
          `${String(row.status || 'new')} · ${String(row.company || row.email || row.phone || 'Lead')}`,
      );
    } else failed.push('leads');
    const t = results[3];
    if (t.status === 'fulfilled' && t.value.success)
      pushRows(
        'template',
        t.value.data || [],
        t.value.stats?.total || t.value.pagination?.total || 0,
        'title',
        (row) =>
          `${String(row.category || 'Template')} · ${row.isActive ? 'active' : 'inactive'}`,
      );
    else failed.push('templates');
    next.activity.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    setOverview(next);
    setError(failed.length ? `Could not load ${failed.join(', ')}.` : '');
    try {
      setEntries(await readEntries());
    } catch {
      setEntries([]);
      setError((current) =>
        [current, 'Local IndexedDB entries are unavailable.']
          .filter(Boolean)
          .join(' '),
      );
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void refresh();
    const onFocus = () => void refresh(true);
    window.addEventListener('focus', onFocus);
    const timer = window.setInterval(() => void refresh(true), 60000);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const dailyActivity = overview.activity.filter((item) =>
    isSameDay(new Date(item.createdAt), day),
  );
  const dailyEntries = entries.filter((entry) => entry.date === dateKey);
  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const date = subDays(day, 6 - i);
        return {
          date,
          count:
            overview.activity.filter((item) =>
              isSameDay(new Date(item.createdAt), date),
            ).length +
            entries.filter((entry) => entry.date === format(date, 'yyyy-MM-dd'))
              .length,
        };
      }),
    [day, overview.activity, entries],
  );
  const weekMax = Math.max(1, ...week.map((item) => item.count));
  const totalCount =
    Object.values(overview.totals).reduce((sum, count) => sum + count, 0) +
    entries.length;
  const metrics = [
    {
      name: 'Blog posts',
      count: overview.totals.blogs,
      icon: BookOpen,
      color: 'bg-violet-500/10 text-violet-600',
    },
    {
      name: 'Requests',
      count: overview.totals.requests,
      icon: FileText,
      color: 'bg-blue-500/10 text-blue-600',
    },
    {
      name: 'Leads',
      count: overview.totals.leads,
      icon: Users,
      color: 'bg-emerald-500/10 text-emerald-600',
    },
    {
      name: 'Templates',
      count: overview.totals.templates,
      icon: Activity,
      color: 'bg-amber-500/10 text-amber-600',
    },
    {
      name: 'Notes & plans',
      count: entries.length,
      icon: NotebookPen,
      color: 'bg-primary/10 text-primary',
    },
  ];
  const activityRow = (item: DbActivity) => (
    <article key={item.id} className="flex items-center gap-3 p-4 sm:px-5">
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-xl ${item.kind === 'blog' ? 'bg-violet-500/10 text-violet-600' : item.kind === 'request' ? 'bg-blue-500/10 text-blue-600' : item.kind === 'lead' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}
      >
        {item.kind === 'blog' ? (
          <BookOpen className="size-4" />
        ) : item.kind === 'request' ? (
          <FileText className="size-4" />
        ) : item.kind === 'lead' ? (
          <Users className="size-4" />
        ) : (
          <Activity className="size-4" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.title}</p>
        <p className="text-muted-foreground mt-1 truncate text-xs capitalize">
          {item.kind} · {item.detail}
        </p>
      </div>
      <time className="text-muted-foreground shrink-0 text-xs">
        {format(new Date(item.createdAt), 'h:mm a')}
      </time>
    </article>
  );

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card relative isolate overflow-hidden rounded-3xl border p-5 shadow-sm sm:p-7">
        <div
          aria-hidden="true"
          className="bg-primary/10 pointer-events-none absolute -top-32 -right-20 -z-10 size-96 rounded-full blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-primary flex items-center gap-2 text-sm font-medium">
              <Sparkles className="size-4" />
              Workspace pulse
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Daily overview
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
              A clear view of database activity and the notes you’ve saved on
              this device.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setDay((value) => subDays(value, 1))}
              aria-label="Previous day"
              className="hover:bg-muted grid size-10 place-items-center rounded-xl border"
            >
              <ArrowLeft className="size-4" />
            </button>
            <label className="bg-background flex h-10 items-center gap-2 rounded-xl border px-3">
              <CalendarDays className="text-primary size-4" />
              <input
                aria-label="Choose overview date"
                type="date"
                value={dateKey}
                onChange={(event) => {
                  if (event.target.value)
                    setDay(
                      startOfDay(new Date(`${event.target.value}T12:00:00`)),
                    );
                }}
                className="min-w-0 bg-transparent text-sm outline-none"
              />
            </label>
            <button
              onClick={() => setDay((value) => addDays(value, 1))}
              aria-label="Next day"
              className="hover:bg-muted grid size-10 place-items-center rounded-xl border"
            >
              <ArrowRight className="size-4" />
            </button>
            <button
              onClick={() => setDay(startOfDay(new Date()))}
              className="h-10 rounded-xl border px-3 text-sm"
            >
              Today
            </button>
            <button
              onClick={() => void refresh(true)}
              disabled={refreshing}
              aria-label="Refresh overview"
              className="hover:bg-muted grid size-10 place-items-center rounded-xl border disabled:opacity-60"
            >
              <RefreshCw
                className={`size-4 ${refreshing ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-sm">
          <span className="font-medium">
            {format(day, 'EEEE, MMMM d, yyyy')}
          </span>
          <span className="text-muted-foreground">
            {totalCount.toLocaleString()} records across your workspace
          </span>
        </div>
      </header>
      {error && (
        <div
          role="status"
          className="text-muted-foreground rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <article
            key={metric.name}
            className="bg-card rounded-2xl border p-4 shadow-sm"
          >
            <span
              className={`grid size-10 place-items-center rounded-xl ${metric.color}`}
            >
              <metric.icon className="size-5" />
            </span>
            <p className="text-muted-foreground mt-4 text-xs">{metric.name}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {loading ? '—' : metric.count.toLocaleString()}
            </p>
          </article>
        ))}
      </section>
      <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,.7fr)]">
        <article className="bg-card overflow-hidden rounded-2xl border shadow-sm">
          <header className="flex items-start justify-between border-b p-5">
            <div>
              <h2 className="font-semibold">
                Activity for {format(day, 'MMMM d')}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Database updates and IndexedDB entries.
              </p>
            </div>
            <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-medium">
              {dailyActivity.length + dailyEntries.length} items
            </span>
          </header>
          {loading ? (
            <div className="space-y-4 p-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="bg-muted h-14 animate-pulse rounded-xl"
                />
              ))}
            </div>
          ) : dailyActivity.length || dailyEntries.length ? (
            <div className="divide-y">
              {dailyActivity.map(activityRow)}
              {dailyEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="flex items-center gap-3 p-4 sm:px-5"
                >
                  <span className="bg-primary/10 text-primary grid size-9 shrink-0 place-items-center rounded-xl">
                    <NotebookPen className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {entry.title || 'Untitled note'}
                    </p>
                    <p className="text-muted-foreground mt-1 truncate text-xs">
                      {entry.body || entry.link || 'Personal calendar entry'}
                    </p>
                  </div>
                  <Link
                    href="/dashboard/note"
                    className="text-primary shrink-0 text-xs"
                  >
                    Open
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center">
              <CalendarDays className="text-muted-foreground/40 mx-auto size-8" />
              <h3 className="mt-3 font-medium">A quiet day</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                No saved activity was found on this date.
              </p>
              <Link
                href="/dashboard/calender"
                className="mt-4 inline-flex h-9 items-center rounded-lg border px-3 text-sm"
              >
                Add a calendar entry
              </Link>
            </div>
          )}
        </article>
        <aside className="space-y-5">
          <article className="bg-card rounded-2xl border p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Your week</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Records created each day
                </p>
              </div>
              <Activity className="text-primary size-5" />
            </div>
            <div className="mt-6 grid h-36 grid-cols-7 items-end gap-2">
              {week.map((item) => (
                <div
                  key={item.date.toISOString()}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-muted-foreground text-[10px]">
                    {item.count || ''}
                  </span>
                  <div
                    className={`w-full max-w-8 rounded-t-lg transition-all ${isSameDay(item.date, day) ? 'bg-primary' : 'bg-primary/25'}`}
                    style={{
                      height: `${Math.max(8, (item.count / weekMax) * 88)}%`,
                    }}
                  />
                  <span className="text-muted-foreground text-[10px]">
                    {format(item.date, 'EEEEE')}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-muted-foreground mt-4 border-t pt-3 text-xs">
              {week.reduce((sum, item) => sum + item.count, 0)} items across 7
              days
            </div>
          </article>
          <article className="bg-card rounded-2xl border p-5 shadow-sm">
            <h2 className="font-semibold">Recent records</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Latest database activity
            </p>
            <div className="mt-4 divide-y">
              {overview.activity.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setDay(startOfDay(new Date(item.createdAt)))}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left first:pt-0"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {item.title}
                    </span>
                    <span className="text-muted-foreground mt-0.5 block text-xs capitalize">
                      {item.kind}
                    </span>
                  </span>
                  <span className="text-muted-foreground shrink-0 text-xs">
                    {format(new Date(item.createdAt), 'MMM d')}
                  </span>
                </button>
              ))}
            </div>
          </article>
        </aside>
      </section>
      <footer className="bg-muted/30 text-muted-foreground rounded-xl border p-4 text-xs leading-5">
        Database records are loaded from your workspace. Notes and calendar
        entries are read from this browser’s IndexedDB and stay on this device.
      </footer>
    </main>
  );
}

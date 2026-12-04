'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Clock3, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { EmployeeWorkspace } from '@/app/profile/employee-workspace';

type Work = {
  _id: string;
  title: string;
  status: string;
  durationMinutes: number;
  assignedAt?: string;
  createdAt?: string;
  endedAt?: string;
};
type Day = { date: string; minutes: number; hours: number };
type EmployeeReport = {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  cancelledTasks: number;
  totalMinutes: number;
  totalHours: number;
  dailyBreakdown: Day[];
};
type Summary = Omit<EmployeeReport, 'dailyBreakdown'>;

const utcDate = (date: Date) => date.toISOString().slice(0, 10);
const prettyMinutes = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

export default function WorkPage() {
  const [now] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => utcDate(new Date()));
  const [works, setWorks] = useState<Work[]>([]);
  const [report, setReport] = useState<EmployeeReport | null>(null);
  const [summary, setSummary] = useState<Summary>({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, cancelledTasks: 0, totalMinutes: 0, totalHours: 0 });
  const [loading, setLoading] = useState(true);
  const selectedDate = useMemo(() => new Date(`${selectedDay}T00:00:00Z`), [selectedDay]);
  const month = selectedDate.getUTCMonth() + 1;
  const year = selectedDate.getUTCFullYear();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [workResponse, reportResponse] = await Promise.all([
        fetch('/api/employee-work?view=my-work', { cache: 'no-store' }),
        fetch(`/api/employee-work?view=monthly&month=${month}&year=${year}`, { cache: 'no-store' }),
      ]);
      const [workResult, reportResult] = await Promise.all([workResponse.json(), reportResponse.json()]);
      if (!workResponse.ok) throw new Error(workResult.message || 'Could not load assigned work.');
      if (!reportResponse.ok) throw new Error(reportResult.message || 'Could not load work reports.');
      setWorks(workResult.data?.work || []);
      const ownReport = reportResult.data?.employees?.[0] as EmployeeReport | undefined;
      setReport(ownReport || null);
      setSummary(ownReport || { totalTasks: 0, completedTasks: 0, pendingTasks: 0, cancelledTasks: 0, totalMinutes: 0, totalHours: 0 });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load your work.');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { void load(); }, [load]);

  const dayReport = useMemo(() => {
    const dayTasks = works.filter((work) => (work.assignedAt || work.createdAt || '').slice(0, 10) === selectedDay);
    const completed = works.filter((work) => work.status === 'completed' && (work.endedAt || '').slice(0, 10) === selectedDay);
    const minutes = report?.dailyBreakdown.find((day) => day.date === selectedDay)?.minutes || 0;
    return { tasks: dayTasks.length, completed: completed.length, minutes };
  }, [report, selectedDay, works]);

  const monthName = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(selectedDate);
  const monthDays = report?.dailyBreakdown || [];

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 p-6 text-white shadow-xl shadow-indigo-900/10 sm:p-9">
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white/70">Employee workspace</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Your work, all in one place</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">Start a work session, handle assigned tasks, and follow your daily and monthly progress.</p>
          </div>
          <button onClick={() => void load()} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold transition hover:bg-white/20 disabled:opacity-60">
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />Refresh reports
          </button>
        </div>
      </header>

      <EmployeeWorkspace />

      <section className="space-y-4" aria-labelledby="daily-report-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.15em] text-indigo-600 uppercase">Daily report</p>
            <h2 id="daily-report-heading" className="mt-1 text-2xl font-black">A focused look at your day</h2>
          </div>
          <label className="text-sm font-semibold text-slate-600">Report date
            <input type="date" value={selectedDay} max={utcDate(now)} onChange={(event) => setSelectedDay(event.target.value)} className="ml-2 h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900" />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Time tracked', value: prettyMinutes(dayReport.minutes), icon: Clock3 },
            { label: 'Tasks assigned', value: dayReport.tasks, icon: BriefcaseBusiness },
            { label: 'Tasks completed', value: dayReport.completed, icon: CheckCircle2 },
          ].map(({ label, value, icon: Icon }) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Icon className="size-5 text-indigo-600" />
              <p className="mt-4 text-sm text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-black tabular-nums">{value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="monthly-report-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.15em] text-indigo-600 uppercase">Monthly report</p>
            <h2 id="monthly-report-heading" className="mt-1 text-2xl font-black">{monthName} {year}</h2>
          </div>
          <label className="text-sm font-semibold text-slate-600">Choose month
            <input type="month" value={`${year}-${String(month).padStart(2, '0')}`} max={`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`} onChange={(event) => {
              if (!event.target.value) return;
              const [nextYear, nextMonth] = event.target.value.split('-');
              setSelectedDay(`${nextYear}-${nextMonth}-01`);
            }} className="ml-2 h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900" />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Hours tracked', value: `${summary.totalHours}h`, icon: Clock3 },
            { label: 'Tasks assigned', value: summary.totalTasks, icon: BriefcaseBusiness },
            { label: 'Tasks completed', value: summary.completedTasks, icon: CheckCircle2 },
            { label: 'Tasks still open', value: summary.pendingTasks, icon: CalendarDays },
          ].map(({ label, value, icon: Icon }) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Icon className="size-5 text-indigo-600" />
              <p className="mt-4 text-sm text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-black tabular-nums">{value}</p>
            </article>
          ))}
        </div>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h3 className="font-bold">Daily time breakdown</h3>
            <p className="mt-1 text-sm text-slate-500">Recorded work sessions, grouped by day.</p>
          </div>
          {loading ? <p className="p-6 text-sm text-slate-500">Loading report…</p> : monthDays.length ? (
            <div className="grid gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
              {monthDays.map((day) => (
                <button key={day.date} onClick={() => setSelectedDay(day.date)} className={`flex items-center justify-between gap-3 bg-white px-5 py-4 text-left transition hover:bg-indigo-50 ${selectedDay === day.date ? 'ring-2 ring-inset ring-indigo-500' : ''}`}>
                  <span className="text-sm font-semibold">{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${day.date}T00:00:00Z`))}</span>
                  <span className="text-sm font-bold tabular-nums text-indigo-700">{prettyMinutes(day.minutes)}</span>
                </button>
              ))}
            </div>
          ) : <p className="p-8 text-center text-sm text-slate-500">No tracked work in this month yet.</p>}
        </section>
      </section>
    </div>
  );
}

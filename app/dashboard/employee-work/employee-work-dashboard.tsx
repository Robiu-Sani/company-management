'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Printer,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Utensils,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';

type Employee = { _id: string; name: string; email?: string; phone?: string; avatar?: string };
type Availability = {
  employee: Employee;
  availability: 'available' | 'working' | 'on-break' | 'offline';
  statusMessage?: string;
  activeWork?: { title?: string } | null;
};
type Work = {
  _id: string;
  employee: Employee | string;
  title: string;
  description?: string;
  project?: string;
  status: string;
  durationMinutes: number;
  estimatedMinutes?: number;
  targetDate?: string;
  createdAt: string;
};
type Report = {
  employee: string;
  employeeName: string;
  employeeEmail?: string;
  employeeAvatar?: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  cancelledTasks: number;
  totalMinutes: number;
  totalHours: number;
  dailyBreakdown: Array<{ date: string; minutes: number; hours: number }>;
};

const statuses = [
  'all',
  'assigned',
  'accepted',
  'in-progress',
  'on-break',
  'completed',
  'cancelled',
  'declined',
];
const nice = (value: string) =>
  value.replaceAll('-', ' ').replace(/\b\w/g, (x) => x.toUpperCase());
const mins = (n = 0) => `${Math.floor(n / 60)}h ${n % 60}m`;

export function EmployeeWorkDashboard() {
  const [tab, setTab] = useState<'work' | 'report'>('work');
  const [works, setWorks] = useState<Work[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalHours: 0,
    totalEmployees: 0,
  });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    employeeId: '',
    title: '',
    project: '',
    description: '',
    targetDate: '',
  });

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [workRes, peopleRes] = await Promise.all([
        fetch(
          `/api/employee-work?view=logs&page=${page}&limit=50&status=${status === 'all' ? '' : status}&search=${encodeURIComponent(search)}`,
          { cache: 'no-store' },
        ),
        fetch(
          '/api/user?employee=true&employeeApproved=true&status=active&limit=50',
          { cache: 'no-store' },
        ),
      ]);
      const [workData, peopleData] = await Promise.all([
        workRes.json(),
        peopleRes.json(),
      ]);
      if (!workRes.ok)
        throw new Error(workData.message || 'Could not load work records');
      if (!peopleRes.ok)
        throw new Error(peopleData.message || 'Could not load employees');
      setWorks(workData.data?.works || []);
      setPages(Math.max(1, workData.data?.pagination?.totalPages || 1));
      setEmployees(peopleData.data || []);
      if (!form.employeeId && peopleData.data?.[0])
        setForm((f) => ({ ...f, employeeId: peopleData.data[0]._id }));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load work data',
      );
    } finally {
      setBusy(false);
    }
  }, [page, status, search, form.employeeId]);
  const loadReport = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/employee-work?view=monthly&month=${month}&year=${year}`,
        { cache: 'no-store' },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not load monthly report');
      setReports(result.data?.employees || []);
      setSummary(
        result.data?.summary || {
          totalTasks: 0,
          completedTasks: 0,
          totalHours: 0,
          totalEmployees: 0,
        },
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load report',
      );
    }
  }, [month, year]);
  const loadAvailability = useCallback(async () => {
    try {
      const response = await fetch('/api/employee-work?view=availability', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not load employee availability');
      setAvailability(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load employee availability');
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    void loadReport();
  }, [loadReport]);
  useEffect(() => {
    void loadAvailability();
  }, [loadAvailability]);

  async function assign(event: FormEvent) {
    event.preventDefault();
    if (!form.employeeId) {
      toast.error('Approve an employee before assigning work.');
      return;
    }
    try {
      const response = await fetch('/api/employee-work', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'assign_work', ...form }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not assign work');
      toast.success('Work assigned');
      setForm((f) => ({
        ...f,
        title: '',
        description: '',
        project: '',
        targetDate: '',
      }));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Assignment failed');
    }
  }
  async function update(work: Work, action: string) {
    try {
      const response = await fetch(`/api/employee-work/${work._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not update work');
      toast.success('Work updated');
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Update failed');
    }
  }
  const employeeName = (work: Work) =>
    typeof work.employee === 'object' ? work.employee.name : 'Employee';
  const printReport = () => window.print();

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card flex flex-col gap-4 rounded-3xl border p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-muted-foreground text-sm">Team operations</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Employee work
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Assign work, review progress, and track recorded time.
          </p>
        </div>
        <button
          onClick={() => {
            void load();
            void loadReport();
            void loadAvailability();
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm"
        >
          <RefreshCw className="size-4" />
          Refresh
        </button>
      </header>
      <nav className="bg-card flex gap-2 rounded-2xl border p-2">
        <button
          onClick={() => setTab('work')}
          className={`rounded-xl px-4 py-2 text-sm font-medium ${tab === 'work' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
        >
          <BriefcaseBusiness className="mr-2 inline size-4" />
          Assignments
        </button>
        <button
          onClick={() => setTab('report')}
          className={`rounded-xl px-4 py-2 text-sm font-medium ${tab === 'report' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
        >
          <CalendarDays className="mr-2 inline size-4" />
          Monthly report
        </button>
      </nav>
      <section className="bg-card overflow-hidden rounded-2xl border">
        <div className="flex items-center justify-between gap-3 border-b p-4 sm:p-5">
          <div>
            <h2 className="font-semibold">Employee availability</h2>
            <p className="text-muted-foreground mt-1 text-sm">Reach employees while they are working or taking a break.</p>
          </div>
          <button type="button" onClick={() => void loadAvailability()} aria-label="Refresh employee availability" className="grid size-9 shrink-0 place-items-center rounded-xl border hover:bg-muted">
            <RefreshCw className="size-4" />
          </button>
        </div>
        {availability.some((item) => item.availability === 'working' || item.availability === 'on-break') ? (
          <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {availability.filter((item) => item.availability === 'working' || item.availability === 'on-break').map((item) => {
              const onBreak = item.availability === 'on-break';
              const employee = item.employee;
              const mealMessage = `Hi ${employee.name}, please let me know your meal preference while you are on break.`;
              const messageHref = `/dashboard/message?contact=${encodeURIComponent(employee._id)}`;
              return (
                <article key={employee._id} className="rounded-2xl border bg-background p-4">
                  <div className="flex items-start gap-3">
                    {employee.avatar ? <img src={employee.avatar} alt="" className="size-11 rounded-full object-cover" /> : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary">{employee.name.slice(0, 1).toUpperCase()}</span>}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{employee.name}</h3>
                      <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${onBreak ? 'bg-amber-500/10 text-amber-700' : 'bg-emerald-500/10 text-emerald-700'}`}>
                        <span className={`size-1.5 rounded-full ${onBreak ? 'bg-amber-500' : 'bg-emerald-500'}`} />{onBreak ? 'On break' : 'Working'}
                      </span>
                      {(item.activeWork?.title || item.statusMessage) && <p className="text-muted-foreground mt-2 truncate text-xs">{item.activeWork?.title || item.statusMessage}</p>}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {employee.phone ? <a href={`tel:${employee.phone.replace(/[^+\d]/g, '')}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium hover:bg-muted"><Phone className="size-3.5" />Call</a> : <span className="inline-flex h-9 items-center rounded-xl border px-3 text-xs text-muted-foreground">No phone</span>}
                    <a href={messageHref} className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium hover:bg-muted"><MessageCircle className="size-3.5" />Message</a>
                    {onBreak && <a href={`${messageHref}&compose=meal`} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"><Utensils className="size-3.5" />Meal</a>}
                  </div>
                  {onBreak && <p className="text-muted-foreground mt-2 text-xs">Meal opens a message to coordinate their meal.</p>}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="text-muted-foreground p-6 text-center text-sm">No employees are currently working or on break.</p>
        )}
      </section>
      {tab === 'work' ? (
        <>
          <form
            onSubmit={assign}
            className="bg-card grid gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-6 lg:p-5"
          >
            <div className="lg:col-span-6">
              <h2 className="flex items-center gap-2 font-semibold">
                <Plus className="size-4" />
                Assign work
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                The employee accepts and sets their time estimate before
                starting.
              </p>
            </div>
            <select
              value={form.employeeId}
              onChange={(e) =>
                setForm((f) => ({ ...f, employeeId: e.target.value }))
              }
              className="bg-background h-10 rounded-xl border px-3 lg:col-span-2"
            >
              <option value="">Choose employee</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.name}
                </option>
              ))}
            </select>
            <input
              required
              minLength={2}
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Work title"
              className="bg-background h-10 rounded-xl border px-3 lg:col-span-2"
            />
            <input
              value={form.project}
              onChange={(e) =>
                setForm((f) => ({ ...f, project: e.target.value }))
              }
              placeholder="Project (optional)"
              className="bg-background h-10 rounded-xl border px-3"
            />
            <input
              type="date"
              value={form.targetDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, targetDate: e.target.value }))
              }
              className="bg-background h-10 rounded-xl border px-3"
            />
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Instructions"
              rows={2}
              className="bg-background rounded-xl border px-3 py-2 lg:col-span-5"
            />
            <button className="bg-primary text-primary-foreground h-10 self-end rounded-xl px-4 text-sm font-medium">
              Assign task
            </button>
          </form>
          <section className="bg-card overflow-hidden rounded-2xl border">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold">Work board</h2>
                <p className="text-muted-foreground text-sm">
                  Up to 50 records per page
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="relative">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search work"
                    className="bg-background h-10 rounded-xl border pr-3 pl-9"
                  />
                </label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="bg-background h-10 rounded-xl border px-3"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s === 'all' ? 'All states' : nice(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="divide-y">
              {busy ? (
                <p className="text-muted-foreground p-8 text-center text-sm">
                  Loading work…
                </p>
              ) : works.length ? (
                works.map((work) => (
                  <article
                    key={work._id}
                    className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium">{work.title}</h3>
                        <span className="bg-muted rounded-full px-2.5 py-1 text-xs">
                          {nice(work.status)}
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1 text-sm">
                        {employeeName(work)}
                        {work.project ? ` · ${work.project}` : ''}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        Logged {mins(work.durationMinutes)}
                        {work.estimatedMinutes
                          ? ` · Estimate ${mins(work.estimatedMinutes)}`
                          : ''}
                        {work.targetDate
                          ? ` · Due ${new Date(work.targetDate).toLocaleDateString()}`
                          : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {work.status === 'assigned' && (
                        <span className="text-muted-foreground self-center text-xs">
                          Waiting for employee acceptance
                        </span>
                      )}
                      {work.status === 'in-progress' && (
                        <span className="inline-flex items-center gap-1 self-center text-xs text-emerald-700">
                          <Clock3 className="size-4" />
                          Timer running
                        </span>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <p className="text-muted-foreground p-10 text-center text-sm">
                  No work records found.
                </p>
              )}
            </div>
            <footer className="flex items-center justify-end gap-2 border-t p-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((v) => v - 1)}
                className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="text-muted-foreground px-2 text-sm">
                {page} / {pages}
              </span>
              <button
                disabled={page >= pages}
                onClick={() => setPage((v) => v + 1)}
                className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </footer>
          </section>
        </>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Employees active this month',
                value: summary.totalEmployees,
                icon: Users,
              },
              {
                label: 'Tasks assigned',
                value: summary.totalTasks,
                icon: BriefcaseBusiness,
              },
              {
                label: 'Tasks completed',
                value: summary.completedTasks,
                icon: CalendarDays,
              },
              { label: 'Team hours', value: summary.totalHours, icon: Clock3 },
            ].map((item) => (
              <article
                key={item.label}
                className="bg-card rounded-2xl border p-4"
              >
                <item.icon className="text-primary size-5" />
                <p className="text-muted-foreground mt-3 text-sm">
                  {item.label}
                </p>
                <p className="mt-1 text-2xl font-semibold">{item.value}</p>
              </article>
            ))}
          </section>
          <section className="bg-card overflow-hidden rounded-2xl border">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold">Monthly team report</h2>
                <p className="text-muted-foreground text-sm">
                  Time is split across UTC calendar days from recorded work
                  sessions.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="bg-background h-10 rounded-xl border px-3"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2024, i).toLocaleString(undefined, {
                        month: 'long',
                      })}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="bg-background h-10 w-24 rounded-xl border px-3"
                />
                <button
                  onClick={printReport}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm"
                >
                  <Printer className="size-4" />
                  Print
                </button>
              </div>
            </div>
            <div className="divide-y">
              {reports.length ? (
                reports.map((report) => (
                  <article key={report.employee} className="p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="font-semibold">{report.employeeName}</h3>
                        <p className="text-muted-foreground text-sm">
                          {report.employeeEmail || ''}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-4">
                        <span>
                          <b>{report.totalHours}h</b>
                          <small className="text-muted-foreground ml-1">
                            worked
                          </small>
                        </span>
                        <span>
                          <b>{report.totalTasks}</b>
                          <small className="text-muted-foreground ml-1">
                            tasks
                          </small>
                        </span>
                        <span>
                          <b>{report.completedTasks}</b>
                          <small className="text-muted-foreground ml-1">
                            done
                          </small>
                        </span>
                        <span>
                          <b>{report.pendingTasks}</b>
                          <small className="text-muted-foreground ml-1">
                            open
                          </small>
                        </span>
                      </div>
                    </div>
                    {report.dailyBreakdown?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {report.dailyBreakdown.map((day) => (
                          <span
                            key={day.date}
                            className="bg-muted rounded-lg px-2.5 py-1 text-xs"
                          >
                            {new Date(
                              `${day.date}T00:00:00`,
                            ).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                            : {mins(day.minutes)}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))
              ) : (
                <p className="text-muted-foreground p-10 text-center text-sm">
                  No tracked work in this month.
                </p>
              )}
            </div>
          </section>
        </>
      )}
      <p className="text-muted-foreground text-center text-xs">
        Work records are automatically removed after one year.
      </p>
    </main>
  );
}

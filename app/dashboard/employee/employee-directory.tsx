'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Printer,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

type Employee = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  isEmployeeApproved: boolean;
  lastLogin?: string;
};
type Session = {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  revokedAt?: string | null;
  status: string;
  ipAddress?: string;
};

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleString() : '—';

export function EmployeeDirectory() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selected, setSelected] = useState<Employee | null>(null);
  const [query, setQuery] = useState('');
  const [approval, setApproval] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        employee: 'true',
        employeeApproved: approval,
        search: query,
        page: String(page),
        limit: '50',
      });
      const response = await fetch(`/api/user?${params}`, {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not load employees');
      setEmployees(result.data || []);
      setPages(Math.max(1, result.pagination?.totalPages || 1));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load employees',
      );
    } finally {
      setLoading(false);
    }
  }, [approval, query, page]);
  useEffect(() => {
    void load();
  }, [load]);

  async function decide(employee: Employee, approved: boolean) {
    try {
      const response = await fetch(`/api/user/${employee._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          approved
            ? { isEmployeeApproved: true }
            : { isEmployee: false, isEmployeeApproved: false },
        ),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not update employee');
      toast.success(approved ? 'Employee approved' : 'Employee access removed');
      if (selected?._id === employee._id) setSelected(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Update failed');
    }
  }

  async function openDetails(employee: Employee) {
    setSelected(employee);
    setSessions([]);
    try {
      const response = await fetch(
        `/api/admin/auth-sessions?userId=${employee._id}&limit=50`,
        { cache: 'no-store' },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not load sign-in history');
      setSessions(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not load sign-in history',
      );
    }
  }

  function print() {
    window.print();
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card flex flex-col gap-4 rounded-3xl border p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-muted-foreground text-sm">People and access</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Employees
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Review employee requests, account status, and recent sign-in
            activity.
          </p>
        </div>
        <button
          onClick={print}
          className="hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium"
        >
          <Printer className="size-4" />
          Print employee list
        </button>
      </header>
      <section className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <label className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone…"
            className="bg-background focus:ring-primary/30 h-11 w-full rounded-xl border pr-4 pl-10 outline-none focus:ring-2"
          />
        </label>
        <select
          value={approval}
          onChange={(e) => {
            setApproval(e.target.value);
            setPage(1);
          }}
          className="bg-background h-11 rounded-xl border px-3"
        >
          <option value="all">All employee states</option>
          <option value="true">Approved</option>
          <option value="false">Needs review</option>
        </select>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-semibold">Employee directory</h2>
            <p className="text-muted-foreground text-sm">
              Showing up to 50 people per page
            </p>
          </div>
          <span className="bg-muted rounded-full px-3 py-1 text-xs">
            Page {page} / {pages}
          </span>
        </div>
        <div className="divide-y">
          {loading ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Loading employees…
            </p>
          ) : employees.length ? (
            employees.map((employee) => (
              <article
                key={employee._id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="bg-primary/10 text-primary grid size-11 shrink-0 place-items-center overflow-hidden rounded-full">
                    {employee.avatar ? (
                      <img
                        src={employee.avatar}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <UserRound className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{employee.name}</p>
                    <p className="text-muted-foreground truncate text-sm">
                      {employee.email || employee.phone || 'No contact details'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${employee.isEmployeeApproved ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}
                  >
                    {employee.isEmployeeApproved ? 'Approved' : 'Needs review'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${employee.isActive ? 'bg-muted text-muted-foreground' : 'bg-red-500/10 text-red-700'}`}
                  >
                    {employee.isActive ? 'Account active' : 'Blocked'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => void openDetails(employee)}
                    className="hover:bg-muted h-9 rounded-lg border px-3 text-sm"
                  >
                    Details
                  </button>
                  {employee.isEmployeeApproved ? (
                    <button
                      onClick={() => void decide(employee, false)}
                      className="h-9 rounded-lg border border-red-200 px-3 text-sm text-red-700 hover:bg-red-50"
                    >
                      Disapprove
                    </button>
                  ) : (
                    <button
                      onClick={() => void decide(employee, true)}
                      className="bg-primary text-primary-foreground inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm"
                    >
                      <Check className="size-4" />
                      Approve
                    </button>
                  )}
                </div>
              </article>
            ))
          ) : (
            <p className="text-muted-foreground p-10 text-center text-sm">
              No employees match these filters.
            </p>
          )}
        </div>
        <footer className="flex items-center justify-end gap-2 border-t p-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-muted-foreground px-2 text-sm">
            {page} of {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </footer>
      </section>
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Employee details"
            className="bg-background max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm">
                  Employee profile
                </p>
                <h2 className="mt-1 text-2xl font-semibold">{selected.name}</h2>
                <p className="text-muted-foreground text-sm">
                  {selected.email || selected.phone || 'Contact not provided'}
                </p>
              </div>
              <button
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border p-3">
                <p className="text-muted-foreground text-xs">Account</p>
                <p className="mt-1 font-medium">
                  {selected.isActive ? 'Active' : 'Blocked'}
                </p>
              </div>
              <div className="rounded-xl border p-3">
                <p className="text-muted-foreground text-xs">
                  Employee approval
                </p>
                <p className="mt-1 font-medium">
                  {selected.isEmployeeApproved ? 'Approved' : 'Pending'}
                </p>
              </div>
              <div className="rounded-xl border p-3">
                <p className="text-muted-foreground text-xs">Last login</p>
                <p className="mt-1 text-sm font-medium">
                  {date(selected.lastLogin)}
                </p>
              </div>
            </div>
            <div className="mt-6">
              <h3 className="flex items-center gap-2 font-semibold">
                <Clock3 className="size-4" />
                Sign-in and sign-out history
              </h3>
              <p className="text-muted-foreground mt-1 mb-3 text-xs">
                Session records are kept for up to 90 days.
              </p>
              <div className="max-h-72 divide-y overflow-y-auto rounded-xl border">
                {sessions.length ? (
                  sessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex flex-col justify-between gap-1 p-3 text-sm sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-medium">
                          Signed in {date(session.createdAt)}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {session.ipAddress || 'IP not recorded'} · Last
                          activity {date(session.lastSeenAt)}
                        </p>
                      </div>
                      <span className="text-muted-foreground text-xs">
                        {session.revokedAt
                          ? `Signed out ${date(session.revokedAt)}`
                          : session.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground p-5 text-center text-sm">
                    No recent session records.
                  </p>
                )}
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => window.print()}
                className="inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm"
              >
                <Printer className="size-4" />
                Print details
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

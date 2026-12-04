'use client';

import * as React from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Clock3,
  Computer,
  Eye,
  Globe2,
  History,
  LogOut,
  MapPin,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

type SessionState = 'active' | 'signed-out' | 'expired';
type SessionUser = {
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  role?: 'user' | 'admin';
  isActive?: boolean;
};
type SessionRecord = {
  id: string;
  userId: string;
  user: SessionUser;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  lastSeenAt: string;
  accessExpiresAt: string;
  expiresAt: string;
  deleteAt: string;
  revokedAt: string | null;
  revokeReason: string;
  status: SessionState;
  legacyMigrated?: boolean;
};
type SessionSummary = {
  active: number;
  signedOut: number;
  expired: number;
  today: number;
};
type SessionsResponse = {
  success: boolean;
  message?: string;
  data?: SessionRecord[];
  pagination?: { total: number; page: number; totalPages: number };
  summary?: SessionSummary;
  retentionDays?: number;
};

const PAGE_SIZE = 50;
const emptySummary: SessionSummary = {
  active: 0,
  signedOut: 0,
  expired: 0,
  today: 0,
};

async function readJson<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      result.message || 'Something went wrong. Please try again.',
    );
  return result as T;
}

function safe(value: unknown) {
  const escapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) => escapes[character] || character,
  );
}

function dateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
}

function initials(name?: string) {
  return (
    (name || 'User')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

function getDevice(userAgent: string) {
  const browser = /Edg\//i.test(userAgent)
    ? 'Edge'
    : /Firefox\//i.test(userAgent)
      ? 'Firefox'
      : /Chrome\//i.test(userAgent)
        ? 'Chrome'
        : /Safari\//i.test(userAgent)
          ? 'Safari'
          : 'Unknown browser';
  const system = /Android/i.test(userAgent)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(userAgent)
      ? 'iOS'
      : /Windows/i.test(userAgent)
        ? 'Windows'
        : /Mac OS/i.test(userAgent)
          ? 'macOS'
          : /Linux/i.test(userAgent)
            ? 'Linux'
            : 'Unknown device';
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
  return { browser, system, mobile };
}

function printWindow(title: string, content: string) {
  const popup = window.open('', '_blank', 'width=1150,height=820');
  if (!popup) {
    toast.error('Allow pop-ups to open the print view.');
    return null;
  }
  popup.document.open();
  popup.document.write(
    `<!doctype html><html><head><title>${safe(title)}</title><meta charset="utf-8"><style>*{box-sizing:border-box}body{font:13px Arial,sans-serif;color:#172033;margin:28px}h1{font-size:24px;margin:0 0 5px}.sub{color:#64748b;margin:0 0 20px}table{width:100%;border-collapse:collapse;font-size:11px}th,td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;vertical-align:top}th{background:#f1f5f9;text-transform:uppercase;font-size:10px}td small{display:block;margin-top:3px;color:#64748b}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.item{border:1px solid #e2e8f0;border-radius:8px;padding:12px}.item b{display:block;color:#64748b;font-size:10px;text-transform:uppercase;margin-bottom:5px}.item span{overflow-wrap:anywhere}@media print{body{margin:12mm}thead{display:table-header-group}tr{break-inside:avoid}}</style></head><body>${content}<script>window.onload=()=>window.print()</script></body></html>`,
  );
  popup.document.close();
  return popup;
}

function StateBadge({ status }: { status: SessionState }) {
  const label =
    status === 'active'
      ? 'Active'
      : status === 'expired'
        ? 'Expired'
        : 'Signed out';
  return (
    <Badge
      variant={
        status === 'active'
          ? 'outline'
          : status === 'expired'
            ? 'secondary'
            : 'ghost'
      }
      className={
        status === 'active'
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
          : ''
      }
    >
      <span
        className={`mr-1.5 size-1.5 rounded-full ${status === 'active' ? 'bg-emerald-500' : status === 'expired' ? 'bg-amber-500' : 'bg-muted-foreground'}`}
      />
      {label}
    </Badge>
  );
}

function SessionDetails({
  session,
  onClose,
  onLogout,
  canLogout,
}: {
  session: SessionRecord;
  onClose: () => void;
  onLogout: () => void;
  canLogout: boolean;
}) {
  const device = getDevice(session.userAgent);
  const details: [string, string][] = [
    ['Account', session.user.name],
    ['Email', session.user.email || '—'],
    ['Phone', session.user.phone || '—'],
    ['Role', session.user.role === 'admin' ? 'Administrator' : 'User'],
    ['Signed in', dateTime(session.createdAt)],
    ['Last activity', dateTime(session.lastSeenAt)],
    ['Access token expires', dateTime(session.accessExpiresAt)],
    ['Refresh token expires', dateTime(session.expiresAt)],
    ['Sign-in record retained until', dateTime(session.deleteAt)],
    ...(session.legacyMigrated
      ? [
          [
            'Session record',
            'Restored from a sign-in that was active during the update',
          ] as [string, string],
        ]
      : []),
    [
      'Status',
      session.status === 'active'
        ? 'Active'
        : session.status === 'expired'
          ? 'Expired'
          : `Signed out${session.revokeReason ? ` · ${session.revokeReason.replaceAll('_', ' ')}` : ''}`,
    ],
    ['Device', `${device.browser} · ${device.system}`],
    ['IP address', session.ipAddress || 'Not provided'],
    ['Browser details', session.userAgent || 'Not provided'],
  ];
  function printDetails() {
    const fields = details
      .map(
        ([label, value]) =>
          `<div class="item"><b>${safe(label)}</b><span>${safe(value)}</span></div>`,
      )
      .join('');
    printWindow(
      `${session.user.name} — Sign-in session`,
      `<h1>${safe(session.user.name)} — Sign-in session</h1><p class="sub">Session ID: ${safe(session.id)}</p><div class="grid">${fields}</div>`,
    );
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="sr-only">Sign-in details</DialogTitle>
          <DialogDescription className="sr-only">
            Session details for {session.user.name}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 border-b pr-7 pb-5 sm:flex-row sm:items-center">
          <Avatar className="ring-border size-14 ring-1">
            {session.user.avatar && (
              <AvatarImage src={session.user.avatar} alt="" />
            )}
            <AvatarFallback>{initials(session.user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">
              {session.user.name}
            </h2>
            <p className="text-muted-foreground mt-0.5 truncate text-sm">
              {session.user.email || session.user.phone || 'Account sign-in'}
            </p>
            <div className="mt-2">
              <StateBadge status={session.status} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={printDetails}>
              <Printer />
              Print
            </Button>
            {canLogout && (
              <Button variant="destructive" size="sm" onClick={onLogout}>
                <LogOut />
                Sign out
              </Button>
            )}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="bg-muted/15 rounded-xl border p-3">
              <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
                {label}
              </p>
              <p className="mt-1 text-sm font-medium break-words">{value}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function SessionManager() {
  const [sessions, setSessions] = React.useState<SessionRecord[]>([]);
  const [summary, setSummary] = React.useState<SessionSummary>(emptySummary);
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [status, setStatus] = React.useState('all');
  const [loading, setLoading] = React.useState(true);
  const [printing, setPrinting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [selected, setSelected] = React.useState<SessionRecord | null>(null);
  const [pendingLogout, setPendingLogout] =
    React.useState<SessionRecord | null>(null);
  const [currentSessionId, setCurrentSessionId] = React.useState('');
  const [busyId, setBusyId] = React.useState('');

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadSessions = React.useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        search: debouncedSearch,
        status,
      });
      try {
        const result = await readJson<SessionsResponse>(
          await fetch(`/api/admin/auth-sessions?${params}`, {
            cache: 'no-store',
            signal,
          }),
        );
        setSessions(result.data || []);
        setSummary(result.summary || emptySummary);
        setTotal(result.pagination?.total || 0);
        setTotalPages(Math.max(1, result.pagination?.totalPages || 1));
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === 'AbortError')
          return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load sign-in activity.',
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, debouncedSearch, status],
  );

  React.useEffect(() => {
    const controller = new AbortController();
    void loadSessions(controller.signal);
    return () => controller.abort();
  }, [loadSessions]);

  React.useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth', { cache: 'no-store', signal: controller.signal })
      .then((response) => response.json())
      .then((result) => {
        if (result.success && result.data?.sessionId)
          setCurrentSessionId(String(result.data.sessionId));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  async function logoutSession(session: SessionRecord) {
    setBusyId(session.id);
    try {
      await readJson(
        await fetch(`/api/admin/auth-sessions/${session.id}`, {
          method: 'DELETE',
        }),
      );
      toast.success(`${session.user.name}'s session signed out.`);
      setPendingLogout(null);
      if (selected?.id === session.id)
        setSelected({
          ...session,
          revokedAt: new Date().toISOString(),
          status: 'signed-out',
          revokeReason: 'admin_signed_out',
        });
      await loadSessions();
    } catch (logoutError) {
      toast.error(
        logoutError instanceof Error
          ? logoutError.message
          : 'Could not sign out this session.',
      );
    } finally {
      setBusyId('');
    }
  }

  async function printAllSessions() {
    setPrinting(true);
    const popup = window.open('', '_blank', 'width=1200,height=850');
    if (!popup) {
      setPrinting(false);
      toast.error('Allow pop-ups to open the print view.');
      return;
    }
    try {
      const all: SessionRecord[] = [];
      let currentPage = 1;
      let lastPage = 1;
      do {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
          search: search.trim(),
          status,
        });
        const result = await readJson<SessionsResponse>(
          await fetch(`/api/admin/auth-sessions?${params}`, {
            cache: 'no-store',
          }),
        );
        all.push(...(result.data || []));
        lastPage = result.pagination?.totalPages || 1;
        currentPage += 1;
      } while (currentPage <= lastPage);

      const rows = all
        .map((session) => {
          const device = getDevice(session.userAgent);
          const statusLabel =
            session.status === 'signed-out'
              ? 'Signed out'
              : session.status[0].toUpperCase() + session.status.slice(1);
          return `<tr><td>${safe(session.user.name)}<small>${safe(session.user.email || session.user.phone || '')}</small></td><td>${safe(dateTime(session.createdAt))}</td><td>${safe(dateTime(session.lastSeenAt))}</td><td>${safe(statusLabel)}</td><td>${safe(`${device.browser} · ${device.system}`)}<small>${safe(session.ipAddress || 'IP not provided')}</small></td><td>${safe(dateTime(session.accessExpiresAt))}</td><td>${safe(dateTime(session.expiresAt))}</td></tr>`;
        })
        .join('');
      popup.document.open();
      popup.document.write(
        `<!doctype html><html><head><title>Sign-in activity</title><meta charset="utf-8"><style>*{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#172033;margin:26px}h1{font-size:24px;margin:0 0 5px}.sub{color:#64748b;margin:0 0 20px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;vertical-align:top}th{background:#f1f5f9;text-transform:uppercase;font-size:9px}td small{display:block;margin-top:3px;color:#64748b}@media print{body{margin:10mm}thead{display:table-header-group}tr{break-inside:avoid}}</style></head><body><h1>Sign-in activity</h1><p class="sub">${all.length} sessions · Generated ${safe(new Date().toLocaleString())} · Records retained for 90 days</p><table><thead><tr><th>User</th><th>Signed in</th><th>Last activity</th><th>Status</th><th>Device / IP</th><th>Access expires</th><th>Refresh expires</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
    } catch (printError) {
      popup.close();
      toast.error(
        printError instanceof Error
          ? printError.message
          : 'Could not prepare the print view.',
      );
    } finally {
      setPrinting(false);
    }
  }

  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="bg-card text-muted-foreground mb-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
            <ShieldCheck className="text-primary size-3.5" />
            Access & sessions
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Authentication
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
            Review sign-ins and end a session if an account needs to be signed
            out.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button
            variant="outline"
            onClick={() => void loadSessions()}
            disabled={loading}
            className="h-10 gap-2"
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
            <span className="sm:hidden">Reload</span>
          </Button>
          <Button
            onClick={() => void printAllSessions()}
            disabled={printing}
            className="h-10 gap-2"
          >
            <Printer className="size-4" />
            {printing ? (
              'Preparing…'
            ) : (
              <>
                <span className="hidden sm:inline">Print activity</span>
                <span className="sm:hidden">Print</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <section
        aria-label="Session summary"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <SummaryCard
          label="Active sessions"
          value={summary.active}
          icon={Activity}
          tone="green"
        />
        <SummaryCard
          label="Sign-ins today"
          value={summary.today}
          icon={Clock3}
          tone="blue"
        />
        <SummaryCard
          label="Signed out"
          value={summary.signedOut}
          icon={LogOut}
          tone="violet"
        />
        <SummaryCard
          label="Expired"
          value={summary.expired}
          icon={History}
          tone="amber"
        />
      </section>

      <Card className="border-border/70 overflow-hidden shadow-sm">
        <div className="space-y-3 border-b p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                aria-label="Search sign-in activity"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search account, email, phone, IP, or device…"
                className="h-10 rounded-xl pr-9 pl-9"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  className="text-muted-foreground hover:bg-muted absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <label className="relative">
              <span className="sr-only">Filter sessions by status</span>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="border-input bg-background h-10 w-full appearance-none rounded-xl border pr-9 pl-3 text-sm font-medium sm:w-40"
              >
                <option value="all">All activity</option>
                <option value="active">Active sessions</option>
                <option value="signed-out">Signed out</option>
                <option value="expired">Expired</option>
              </select>
              <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
                ⌄
              </span>
            </label>
          </div>
          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {total.toLocaleString()} matching sign-in records
            </span>
            <span>Records are automatically removed after 90 days</span>
          </div>
        </div>

        {error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-destructive text-sm">{error}</p>
            <Button variant="outline" onClick={() => void loadSessions()}>
              <RefreshCw className="size-4" />
              Try again
            </Button>
          </div>
        ) : loading ? (
          <SessionSkeleton />
        ) : sessions.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
            <div className="bg-muted mb-4 flex size-12 items-center justify-center rounded-2xl">
              <History className="text-muted-foreground size-6" />
            </div>
            <h2 className="font-semibold">
              {search || status !== 'all'
                ? 'No matching sign-ins'
                : 'No sign-in activity yet'}
            </h2>
            <p className="text-muted-foreground mt-1 max-w-sm text-sm">
              {search || status !== 'all'
                ? 'Try another search or status filter.'
                : 'New sign-ins will appear here with device and session details.'}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-sm">
                  <thead>
                    <tr className="bg-muted/30 text-muted-foreground border-b text-left text-[11px] tracking-wide uppercase">
                      <th className="px-5 py-3 font-semibold">Account</th>
                      <th className="px-4 py-3 font-semibold">Signed in</th>
                      <th className="px-4 py-3 font-semibold">Last activity</th>
                      <th className="px-4 py-3 font-semibold">
                        Device & network
                      </th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {sessions.map((session) => (
                      <SessionRow
                        key={session.id}
                        session={session}
                        isCurrent={session.id === currentSessionId}
                        busy={busyId === session.id}
                        onDetails={() => setSelected(session)}
                        onLogout={() => setPendingLogout(session)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="divide-y md:hidden">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  isCurrent={session.id === currentSessionId}
                  busy={busyId === session.id}
                  onDetails={() => setSelected(session)}
                  onLogout={() => setPendingLogout(session)}
                />
              ))}
            </div>
            <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-muted-foreground text-xs">
                Showing{' '}
                <span className="text-foreground font-semibold">
                  {start}–{end}
                </span>{' '}
                records · page size {PAGE_SIZE}
              </p>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <span className="text-muted-foreground mr-1 text-xs">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ArrowLeft className="size-3.5" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                >
                  <span className="hidden sm:inline">Next</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {selected && (
        <SessionDetails
          session={selected}
          onClose={() => setSelected(null)}
          canLogout={
            selected.status === 'active' && selected.id !== currentSessionId
          }
          onLogout={() => setPendingLogout(selected)}
        />
      )}
      <AlertDialog
        open={Boolean(pendingLogout)}
        onOpenChange={(open) => {
          if (!open) setPendingLogout(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out this session?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingLogout
                ? `${pendingLogout.user.name} will be signed out on this device. Their other sessions will stay active.`
                : 'The selected session will be revoked.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                if (pendingLogout) void logoutSession(pendingLogout);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sign out session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SessionRow({
  session,
  isCurrent,
  busy,
  onDetails,
  onLogout,
}: {
  session: SessionRecord;
  isCurrent: boolean;
  busy: boolean;
  onDetails: () => void;
  onLogout: () => void;
}) {
  const device = getDevice(session.userAgent);
  const DeviceIcon = device.mobile ? Smartphone : Computer;
  return (
    <tr className="hover:bg-muted/25 transition">
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="ring-border size-10 ring-1">
            {session.user.avatar && (
              <AvatarImage src={session.user.avatar} alt="" />
            )}
            <AvatarFallback className="text-xs">
              {initials(session.user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="max-w-52 truncate font-semibold">
              {session.user.name}
              {isCurrent && (
                <span className="bg-primary/10 text-primary ml-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold">
                  This device
                </span>
              )}
            </p>
            <p className="text-muted-foreground mt-0.5 max-w-52 truncate text-xs">
              {session.user.email || session.user.phone || 'Account'}
            </p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <p className="font-medium whitespace-nowrap">
          {dateTime(session.createdAt)}
        </p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          {session.user.role === 'admin' ? 'Admin' : 'User'}
        </p>
      </td>
      <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
        {dateTime(session.lastSeenAt)}
      </td>
      <td className="px-4 py-3">
        <p className="flex items-center gap-1.5 font-medium">
          <DeviceIcon className="text-muted-foreground size-3.5" />
          {device.browser} · {device.system}
        </p>
        <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
          <MapPin className="size-3" />
          {session.ipAddress || 'IP not provided'}
        </p>
      </td>
      <td className="px-4 py-3">
        <StateBadge status={session.status} />
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Details for ${session.user.name}`}
            onClick={onDetails}
          >
            <Eye className="size-4" />
          </Button>
          {session.status === 'active' && !isCurrent && (
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              aria-label={`Sign out ${session.user.name}`}
              onClick={onLogout}
            >
              <LogOut className="text-destructive size-4" />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function SessionCard({
  session,
  isCurrent,
  busy,
  onDetails,
  onLogout,
}: {
  session: SessionRecord;
  isCurrent: boolean;
  busy: boolean;
  onDetails: () => void;
  onLogout: () => void;
}) {
  const device = getDevice(session.userAgent);
  const DeviceIcon = device.mobile ? Smartphone : Computer;
  return (
    <article className="space-y-3 p-4">
      <div className="flex items-start gap-3">
        <Avatar className="ring-border size-11 shrink-0 ring-1">
          {session.user.avatar && (
            <AvatarImage src={session.user.avatar} alt="" />
          )}
          <AvatarFallback className="text-xs">
            {initials(session.user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-sm font-semibold">
              {session.user.name}
            </h2>
            {isCurrent && (
              <span className="bg-primary/10 text-primary rounded-md px-1.5 py-0.5 text-[10px] font-semibold">
                This device
              </span>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {session.user.email || session.user.phone || 'Account'}
          </p>
          <div className="mt-2">
            <StateBadge status={session.status} />
          </div>
        </div>
      </div>
      <div className="bg-muted/30 grid grid-cols-2 gap-2 rounded-xl p-3">
        <div>
          <p className="text-muted-foreground text-[10px] font-semibold uppercase">
            Signed in
          </p>
          <p className="mt-1 text-xs font-medium">
            {dateTime(session.createdAt)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground text-[10px] font-semibold uppercase">
            Last activity
          </p>
          <p className="mt-1 text-xs font-medium">
            {dateTime(session.lastSeenAt)}
          </p>
        </div>
        <div className="text-muted-foreground col-span-2 flex items-center gap-1.5 text-xs">
          <DeviceIcon className="size-3.5" />
          {device.browser} · {device.system}
          <span className="mx-1">·</span>
          <Globe2 className="size-3.5" />
          {session.ipAddress || 'IP not provided'}
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onDetails}>
          <Eye />
          Details
        </Button>
        {session.status === 'active' && !isCurrent && (
          <Button
            size="sm"
            variant="destructive"
            disabled={busy}
            onClick={onLogout}
          >
            <LogOut />
            Sign out
          </Button>
        )}
      </div>
    </article>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'green' | 'blue' | 'violet' | 'amber';
}) {
  const styles = {
    green: 'bg-emerald-500/10 text-emerald-600',
    blue: 'bg-sky-500/10 text-sky-600',
    violet: 'bg-violet-500/10 text-violet-600',
    amber: 'bg-amber-500/10 text-amber-600',
  };
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="flex items-center justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-muted-foreground truncate text-xs font-medium sm:text-sm">
            {label}
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums sm:text-3xl">
            {value.toLocaleString()}
          </p>
        </div>
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-11 ${styles[tone]}`}
        >
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  );
}

function SessionSkeleton() {
  return (
    <div className="space-y-4 p-5">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="bg-muted size-10 animate-pulse rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="bg-muted h-3 w-1/3 animate-pulse rounded" />
            <div className="bg-muted h-2.5 w-1/2 animate-pulse rounded" />
          </div>
          <div className="bg-muted h-7 w-20 animate-pulse rounded-full" />
        </div>
      ))}
    </div>
  );
}

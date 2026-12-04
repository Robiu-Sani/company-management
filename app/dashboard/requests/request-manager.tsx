'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageSquareText,
  Pencil,
  Phone,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

type RequestRecord = {
  _id: string;
  websiteName: string;
  templateName?: string;
  contactMethod: 'phone' | 'whatsapp' | 'email';
  phoneNumber?: string;
  email?: string;
  message: string;
  budget: number;
  status: 'pending' | 'contacted' | 'in_progress' | 'completed' | 'cancelled';
  adminNote?: string;
  telegramNotification?: string;
  createdAt?: string;
};
type Form = {
  websiteName: string;
  templateName: string;
  contactMethod: 'phone' | 'whatsapp' | 'email';
  phoneNumber: string;
  email: string;
  message: string;
  budget: number;
  status: RequestRecord['status'];
  adminNote: string;
};
const initial: Form = {
  websiteName: '',
  templateName: '',
  contactMethod: 'email',
  phoneNumber: '',
  email: '',
  message: '',
  budget: 0,
  status: 'pending',
  adminNote: '',
};
const statuses: RequestRecord['status'][] = [
  'pending',
  'contacted',
  'in_progress',
  'completed',
  'cancelled',
];
const nice = (value: string) =>
  value.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());
const esc = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ] || char,
  );

export function RequestManager() {
  const [items, setItems] = useState<RequestRecord[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [method, setMethod] = useState('all');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<RequestRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Form>({ ...initial });

  const load = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      status?: string;
      method?: string;
      minBudget?: string;
      maxBudget?: string;
      sort?: string;
    }) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(overrides?.page ?? page),
        limit: '50',
        sort: overrides?.sort ?? sort,
      });
      const values = {
        search: overrides?.search ?? search,
        status: overrides?.status ?? status,
        method: overrides?.method ?? method,
        minBudget: overrides?.minBudget ?? minBudget,
        maxBudget: overrides?.maxBudget ?? maxBudget,
      };
      if (values.search) query.set('search', values.search);
      if (values.status !== 'all') query.set('status', values.status);
      if (values.method !== 'all') query.set('contactMethod', values.method);
      if (values.minBudget) query.set('minBudget', values.minBudget);
      if (values.maxBudget) query.set('maxBudget', values.maxBudget);
      try {
        const response = await fetch(`/api/request?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load requests');
        setItems(result.data || []);
        setTotal(result.pagination?.total || 0);
        setPages(Math.max(1, result.pagination?.totalPages || 1));
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Could not load requests',
        );
      } finally {
        setLoading(false);
      }
    },
    [page, search, status, method, minBudget, maxBudget, sort],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  function openCreate() {
    setEditing(null);
    setForm({ ...initial });
    setFormOpen(true);
  }
  function openEdit(item: RequestRecord) {
    setEditing(item);
    setForm({
      websiteName: item.websiteName,
      templateName: item.templateName || '',
      contactMethod: item.contactMethod,
      phoneNumber: item.phoneNumber || '',
      email: item.email || '',
      message: item.message,
      budget: item.budget,
      status: item.status,
      adminNote: item.adminNote || '',
    });
    setFormOpen(true);
  }
  function closeForm() {
    if (!saving) {
      setFormOpen(false);
      setEditing(null);
    }
  }
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editing ? `/api/request/${editing._id}` : '/api/request',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            editing ? { status: form.status, adminNote: form.adminNote } : form,
          ),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save request');
      toast.success(editing ? 'Request updated' : 'Request created');
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save request',
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: RequestRecord) {
    if (
      !window.confirm(
        `Delete the request for “${item.websiteName}”? This cannot be undone.`,
      )
    )
      return;
    try {
      const response = await fetch(`/api/request/${item._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not delete request');
      toast.success('Request deleted');
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not delete request',
      );
    }
  }
  function printDocument(records: RequestRecord[]) {
    const popup = window.open('', '_blank', 'width=1100,height=800');
    if (!popup) {
      toast.error('Allow pop-ups to print requests.');
      return;
    }
    const rows = records
      .map(
        (item) =>
          `<tr><td>${esc(item.websiteName)}<small>${esc(item.templateName || 'Custom request')}</small></td><td>${esc(item.email || item.phoneNumber || '—')}<small>${esc(item.contactMethod)}</small></td><td>${esc(item.budget.toLocaleString())}</td><td>${esc(nice(item.status))}</td><td>${esc(item.message)}${item.adminNote ? `<small>Admin: ${esc(item.adminNote)}</small>` : ''}</td><td>${esc(item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—')}</td></tr>`,
      )
      .join('');
    popup.document.write(
      `<!doctype html><html><head><title>Website requests</title><meta charset="utf-8"><style>body{font:13px Arial;color:#172033;margin:30px}h1{margin:0 0 4px}p,small{color:#64748b}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid #ddd;overflow-wrap:anywhere}th{background:#f1f5f9;text-transform:uppercase;font-size:10px}small{display:block;margin-top:4px}@media print{body{margin:10mm}}</style></head><body><h1>Website requests</h1><p>${records.length} requests · Printed ${new Date().toLocaleString()}</p><table><thead><tr><th>Project</th><th>Contact</th><th>Budget</th><th>Status</th><th>Details</th><th>Received</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
    );
    popup.document.close();
  }
  async function printAll() {
    try {
      const all: RequestRecord[] = [];
      let current = 1;
      let totalPages = 1;
      do {
        const query = new URLSearchParams({
          page: String(current),
          limit: '50',
          sort,
        });
        if (search) query.set('search', search);
        if (status !== 'all') query.set('status', status);
        if (method !== 'all') query.set('contactMethod', method);
        if (minBudget) query.set('minBudget', minBudget);
        if (maxBudget) query.set('maxBudget', maxBudget);
        const response = await fetch(`/api/request?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not prepare print view');
        all.push(...result.data);
        totalPages = result.pagination?.totalPages || 1;
        current++;
      } while (current <= totalPages);
      printDocument(all);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not print requests',
      );
    }
  }
  const visiblePage = (next: number) => {
    setPage(next);
    void load({ page: next });
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div>
          <p className="text-muted-foreground text-sm">Incoming enquiries</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Website requests
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Review project requirements, contact details, budgets, and follow-up
            notes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void printAll()}
            className="inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm"
          >
            <Printer className="size-4" />
            Print all
          </button>
          <button
            onClick={openCreate}
            className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
          >
            <Plus className="size-4" />
            Add request
          </button>
        </div>
      </header>
      <section className="bg-card grid gap-3 rounded-2xl border p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-6">
        <label className="relative sm:col-span-2 xl:col-span-2">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search project, email, phone…"
            className="bg-background h-10 w-full rounded-xl border pr-3 pl-9 text-sm"
          />
        </label>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All statuses</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {nice(item)}
            </option>
          ))}
        </select>
        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All contact types</option>
          <option value="phone">Phone</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
        </select>
        <input
          type="number"
          min="0"
          value={minBudget}
          onChange={(e) => {
            setMinBudget(e.target.value);
            setPage(1);
          }}
          placeholder="Min budget"
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={maxBudget}
            onChange={(e) => {
              setMaxBudget(e.target.value);
              setPage(1);
            }}
            placeholder="Max budget"
            className="bg-background h-10 min-w-0 flex-1 rounded-xl border px-3 text-sm"
          />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="bg-background h-10 rounded-xl border px-2 text-sm"
          >
            <option value="newest">New</option>
            <option value="oldest">Old</option>
          </select>
        </div>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <header className="flex items-center justify-between border-b px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">Request inbox</h2>
            <p className="text-muted-foreground text-xs">
              {total} matching · page {page} of {pages} · 50 per page
            </p>
          </div>
          <span className="bg-muted rounded-full px-3 py-1 text-xs">
            {items.length} shown
          </span>
        </header>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-5 py-3">Project</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-muted-foreground p-10 text-center"
                  >
                    Loading requests…
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold">{item.websiteName}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {item.templateName || 'Custom project'} ·{' '}
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : ''}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {item.email ? (
                        <a
                          href={`mailto:${item.email}`}
                          className="text-primary block hover:underline"
                        >
                          {item.email}
                        </a>
                      ) : (
                        <a
                          href={`tel:${item.phoneNumber}`}
                          className="text-primary block hover:underline"
                        >
                          {item.phoneNumber || '—'}
                        </a>
                      )}
                      <p className="text-muted-foreground mt-1 text-xs">
                        {nice(item.contactMethod)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {item.budget.toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <span className="bg-muted rounded-full px-2.5 py-1 text-xs">
                        {nice(item.status)}
                      </span>
                    </td>
                    <td className="max-w-sm px-4 py-4">
                      <p className="text-muted-foreground line-clamp-2 text-xs">
                        {item.message}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label="Edit request"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => printDocument([item])}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label="Print request"
                        >
                          <Printer className="size-4" />
                        </button>
                        <button
                          onClick={() => void remove(item)}
                          className="text-destructive hover:bg-destructive/10 grid size-9 place-items-center rounded-lg border"
                          aria-label="Delete request"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
              {!loading && !items.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-muted-foreground p-12 text-center"
                  >
                    No requests match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="divide-y md:hidden">
          {loading ? (
            <p className="text-muted-foreground p-8 text-center text-sm">
              Loading requests…
            </p>
          ) : (
            items.map((item) => (
              <article key={item._id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">
                      {item.websiteName}
                    </h3>
                    <p className="text-muted-foreground mt-1 truncate text-xs">
                      {item.templateName || 'Custom project'} ·{' '}
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : ''}
                    </p>
                  </div>
                  <span className="bg-muted shrink-0 rounded-full px-2.5 py-1 text-[11px]">
                    {nice(item.status)}
                  </span>
                </div>
                <p className="text-muted-foreground line-clamp-3 text-sm">
                  {item.message}
                </p>
                <div className="flex items-center justify-between border-t pt-3">
                  <div>
                    <p className="text-sm font-medium">
                      {item.budget.toLocaleString()}
                    </p>
                    {item.email ? (
                      <a
                        href={`mailto:${item.email}`}
                        className="text-primary text-xs"
                      >
                        {item.email}
                      </a>
                    ) : (
                      <a
                        href={`tel:${item.phoneNumber}`}
                        className="text-primary text-xs"
                      >
                        {item.phoneNumber}
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="grid size-9 place-items-center rounded-lg border"
                      aria-label="Edit"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      onClick={() => printDocument([item])}
                      className="grid size-9 place-items-center rounded-lg border"
                      aria-label="Print"
                    >
                      <Printer className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
          {!loading && !items.length && (
            <p className="text-muted-foreground p-10 text-center text-sm">
              No requests match these filters.
            </p>
          )}
        </div>
        <footer className="flex items-center justify-end gap-2 border-t p-3">
          <button
            disabled={page <= 1}
            onClick={() => visiblePage(page - 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-muted-foreground px-2 text-sm">
            {page} / {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => visiblePage(page + 1)}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </footer>
      </section>
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <form
            onSubmit={save}
            className="bg-background max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Request inbox
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Update request' : 'Add a request'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Website / project name
                <input
                  required
                  disabled={Boolean(editing)}
                  value={form.websiteName}
                  onChange={(e) => update('websiteName', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal disabled:opacity-60"
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Template name
                <input
                  disabled={Boolean(editing)}
                  value={form.templateName}
                  onChange={(e) => update('templateName', e.target.value)}
                  className="bg-background h-10 w-full rounded-xl border px-3 font-normal disabled:opacity-60"
                />
              </label>
              {!editing && (
                <>
                  <label className="space-y-1.5 text-sm font-medium">
                    Contact method
                    <select
                      value={form.contactMethod}
                      onChange={(e) =>
                        update(
                          'contactMethod',
                          e.target.value as Form['contactMethod'],
                        )
                      }
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    >
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                      <option value="whatsapp">WhatsApp</option>
                    </select>
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Budget
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.budget}
                      onChange={(e) => update('budget', Number(e.target.value))}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Email
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Phone
                    <input
                      value={form.phoneNumber}
                      onChange={(e) => update('phoneNumber', e.target.value)}
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Project requirements
                    <textarea
                      required
                      minLength={5}
                      rows={4}
                      value={form.message}
                      onChange={(e) => update('message', e.target.value)}
                      className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
                    />
                  </label>
                </>
              )}
              {editing && (
                <>
                  <label className="space-y-1.5 text-sm font-medium">
                    Status
                    <select
                      value={form.status}
                      onChange={(e) =>
                        update('status', e.target.value as Form['status'])
                      }
                      className="bg-background h-10 w-full rounded-xl border px-3 font-normal"
                    >
                      {statuses.map((value) => (
                        <option key={value} value={value}>
                          {nice(value)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="bg-muted/50 rounded-xl p-3 text-sm">
                    <p className="font-medium">{editing.websiteName}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {editing.email || editing.phoneNumber} · Budget{' '}
                      {editing.budget.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-muted/30 rounded-xl border p-3 text-sm sm:col-span-2">
                    <p className="font-medium">Requirements</p>
                    <p className="text-muted-foreground mt-2 whitespace-pre-wrap">
                      {editing.message}
                    </p>
                  </div>
                  <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
                    Internal note
                    <textarea
                      rows={4}
                      value={form.adminNote}
                      onChange={(e) => update('adminNote', e.target.value)}
                      className="bg-background w-full rounded-xl border px-3 py-2 font-normal"
                    />
                  </label>
                </>
              )}
            </div>
            <footer className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForm}
                className="h-10 rounded-xl border px-4 text-sm"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="bg-primary text-primary-foreground h-10 rounded-xl px-5 text-sm font-semibold disabled:opacity-50"
              >
                {saving
                  ? 'Saving…'
                  : editing
                    ? 'Save update'
                    : 'Create request'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

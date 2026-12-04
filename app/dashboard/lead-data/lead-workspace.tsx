'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
  ShieldCheck,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';

type Lead = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  status: string;
  notes: string;
  tags: string[];
  marketingConsent: boolean;
  messages: {
    channel: string;
    subject: string;
    message: string;
    sentAt: string;
  }[];
  createdAt?: string;
};
type Form = {
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  status: string;
  notes: string;
  tags: string;
  marketingConsent: boolean;
};
const empty: Form = {
  name: '',
  email: '',
  phone: '',
  company: '',
  source: '',
  status: 'new',
  notes: '',
  tags: '',
  marketingConsent: false,
};
const statuses = ['new', 'contacted', 'qualified', 'customer', 'archived'];

export function LeadWorkspace({ employeeMode = false }: { employeeMode?: boolean }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [consent, setConsent] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, new: 0, optedIn: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Form>(empty);
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState<Lead | null>(null);
  const [composer, setComposer] = useState(false);
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('email');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [templateLanguage, setTemplateLanguage] = useState('en_US');
  const [templateParameters, setTemplateParameters] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(
    async (targetPage = page) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(targetPage),
        limit: '50',
        search,
        status,
        consent,
      });
      try {
        const response = await fetch(`/api/leads?${query}`, {
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load leads');
        setLeads(result.data.leads || []);
        setPages(result.data.totalPages || 1);
        setStats(result.data.stats || { total: 0, new: 0, optedIn: 0 });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Could not load leads',
        );
      } finally {
        setLoading(false);
      }
    },
    [page, search, status, consent],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(page), search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, page, search, status, consent]);

  function openNew() {
    setEditing(null);
    setForm({ ...empty });
    setFormOpen(true);
  }
  function openEdit(lead: Lead) {
    setEditing(lead);
    setForm({
      name: lead.name,
      email: lead.email || '',
      phone: lead.phone || '',
      company: lead.company || '',
      source: lead.source || '',
      status: lead.status,
      notes: lead.notes || '',
      tags: (lead.tags || []).join(', '),
      marketingConsent: lead.marketingConsent,
    });
    setFormOpen(true);
  }
  async function saveLead(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const body = {
      ...form,
      tags: form.tags
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    };
    try {
      const response = await fetch(
        editing ? `/api/leads/${editing._id}` : '/api/leads',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save lead');
      toast.success(editing ? 'Lead updated' : 'Lead added');
      setFormOpen(false);
      await load(page);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save lead',
      );
    } finally {
      setSaving(false);
    }
  }
  async function removeLead(lead: Lead) {
    if (!window.confirm(`Delete ${lead.name} and its message history?`)) return;
    try {
      const response = await fetch(`/api/leads/${lead._id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not delete lead');
      setSelected((values) => values.filter((id) => id !== lead._id));
      toast.success('Lead deleted');
      await load(page);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not delete lead',
      );
    }
  }
  function toggle(id: string) {
    const lead = leads.find((item) => item._id === id);
    if (lead && !lead.marketingConsent)
      return toast.error('This lead has not opted in to messages.');
    if (lead && !(channel === 'email' ? lead.email : lead.phone))
      return toast.error(
        `Add a ${channel === 'email' ? 'email' : 'phone number'} first.`,
      );
    setSelected((value) =>
      value.includes(id)
        ? value.filter((item) => item !== id)
        : value.length >= 20
          ? (toast.error('Select up to 20 recipients per send.'), value)
          : [...value, id],
    );
  }
  function selectOptedIn() {
    setSelected(
      leads
        .filter(
          (lead) =>
            lead.marketingConsent &&
            (channel === 'email' ? lead.email : lead.phone),
        )
        .slice(0, 20)
        .map((lead) => lead._id),
    );
  }
  async function sendCampaign(event: FormEvent) {
    event.preventDefault();
    if (!selected.length) return toast.error('Select at least one lead.');
    setSending(true);
    try {
      const response = await fetch('/api/leads/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          leadIds: selected,
          subject,
          message,
          templateName: channel === 'whatsapp' ? templateName : '',
          templateLanguage,
          templateParameters: templateParameters
            .split('\n')
            .map((value) => value.trim())
            .filter(Boolean),
        }),
      });
      const result = await response.json();
      if (!response.ok && !result.data)
        throw new Error(result.message || 'Could not send messages');
      if (result.data?.sent?.length)
        toast.success(result.message || 'Messages processed');
      if (result.data?.failed?.length)
        toast.error(
          `${result.data.failed.length} failed: ${result.data.failed[0].reason}`,
        );
      setComposer(false);
      setSelected([]);
      setMessage('');
      setSubject('');
      setTemplateName('');
      setTemplateParameters('');
      await load(page);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not send messages',
      );
    } finally {
      setSending(false);
    }
  }
  const allVisibleSelected =
    leads.filter(
      (lead) =>
        lead.marketingConsent &&
        (channel === 'email' ? lead.email : lead.phone),
    ).length > 0 &&
    leads
      .filter(
        (lead) =>
          lead.marketingConsent &&
          (channel === 'email' ? lead.email : lead.phone),
      )
      .every((lead) => selected.includes(lead._id));

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card relative overflow-hidden rounded-3xl border p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-32 -right-20 size-80 animate-pulse rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-primary text-sm">Relationships and follow-ups</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              {employeeMode ? 'Employee lead data' : 'Lead data'}
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
              Keep contact details, notes, consent, and message history
              together. Messages can only go to leads with recorded permission.
            </p>
          </div>
          <button
            onClick={openNew}
            className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl px-4 text-sm font-medium"
          >
            <Plus className="size-4" />
            Add lead
          </button>
        </div>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Matching leads', count: stats.total, icon: Users },
          { label: 'New leads', count: stats.new, icon: FileText },
          {
            label: 'Messaging opted in',
            count: stats.optedIn,
            icon: ShieldCheck,
          },
        ].map(({ label, count, icon: Metric }) => (
          <article key={label} className="bg-card rounded-2xl border p-4">
            <Metric className="text-primary size-5" />
            <p className="text-muted-foreground mt-3 text-sm">{label}</p>
            <p className="mt-1 text-2xl font-semibold">{count}</p>
          </article>
        ))}
      </section>
      <section className="bg-card grid gap-3 rounded-2xl border p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[1fr_190px_190px]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, company, email, phone..."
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
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value[0].toUpperCase() + value.slice(1)}
            </option>
          ))}
        </select>
        <select
          value={consent}
          onChange={(e) => {
            setConsent(e.target.value);
            setPage(1);
          }}
          className="bg-background h-10 rounded-xl border px-3 text-sm"
        >
          <option value="all">All consent states</option>
          <option value="true">Messaging opted in</option>
          <option value="false">No messaging permission</option>
        </select>
      </section>
      <section className="bg-card overflow-hidden rounded-2xl border shadow-sm">
        <header className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="font-semibold">
              Contacts{' '}
              {!employeeMode && <span className="text-muted-foreground font-normal">
                ({selected.length} selected)
              </span>}
            </h2>
            <p className="text-muted-foreground mt-1 text-xs">
              Page {page} of {pages}{employeeMode ? ' · Employees can view and edit leads.' : ' · bulk sends are capped at 20 leads.'}
            </p>
          </div>
          {!employeeMode && <div className="flex flex-wrap gap-2">
            <button
              onClick={selectOptedIn}
              className="h-9 rounded-lg border px-3 text-xs"
            >
              Select opted-in visible
            </button>
            <button
              disabled={!selected.length}
              onClick={() => setComposer(true)}
              className="bg-primary text-primary-foreground inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium disabled:opacity-50"
            >
              <Send className="size-3.5" />
              Compose message
            </button>
            <button
              onClick={() => setSelected([])}
              className="h-9 rounded-lg border px-3 text-xs"
            >
              Clear
            </button>
          </div>}
        </header>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className={employeeMode ? 'hidden' : 'w-12 px-4 py-3'}>
                  {!employeeMode && <>
                  <input
                    aria-label="Select all opted-in visible leads"
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={() =>
                      allVisibleSelected
                        ? setSelected((values) =>
                            values.filter(
                              (id) => !leads.some((lead) => lead._id === id),
                            ),
                          )
                        : setSelected((values) =>
                            [
                              ...new Set([
                                ...values,
                                ...leads
                                  .filter(
                                    (lead) =>
                                      lead.marketingConsent &&
                                      (channel === 'email'
                                        ? lead.email
                                        : lead.phone),
                                  )
                                  .map((lead) => lead._id),
                              ]),
                            ].slice(0, 20),
                          )
                    }
                    className="accent-primary size-4"
                  />
                  </>}
                </th>
                <th className="px-3 py-3">Lead</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Messaging consent</th>
                <th className="px-3 py-3">History</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={employeeMode ? 6 : 7}
                    className="text-muted-foreground p-10 text-center"
                  >
                    Loading leads...
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-muted/30">
                    <td className={employeeMode ? 'hidden' : 'px-4 py-4'}>
                      {!employeeMode && <>
                      <input
                        aria-label={`Select ${lead.name}`}
                        type="checkbox"
                        checked={selected.includes(lead._id)}
                        disabled={
                          !lead.marketingConsent ||
                          !(channel === 'email' ? lead.email : lead.phone)
                        }
                        onChange={() => toggle(lead._id)}
                        className="accent-primary size-4 disabled:opacity-30"
                      />
                      </>}
                    </td>
                    <td className="px-3 py-4">
                      <button
                        onClick={() => setDetail(lead)}
                        className="hover:text-primary text-left font-medium"
                      >
                        {lead.name}
                      </button>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {lead.company || lead.source || 'No company'}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <p>{lead.email || '—'}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {lead.phone || '—'}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <select
                        value={lead.status}
                        onChange={async (e) => {
                          const response = await fetch(
                            `/api/leads/${lead._id}`,
                            {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ status: e.target.value }),
                            },
                          );
                          if (response.ok) await load(page);
                          else toast.error('Could not update status');
                        }}
                        className="bg-background h-8 rounded-lg border px-2 text-xs"
                      >
                        {statuses.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${lead.marketingConsent ? 'bg-emerald-500/10 text-emerald-700' : 'bg-muted text-muted-foreground'}`}
                      >
                        {lead.marketingConsent ? 'Opted in' : 'No permission'}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {lead.messages?.length || 0} sent
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(lead)}
                          className="hover:bg-muted grid size-9 place-items-center rounded-lg border"
                          aria-label={`Edit ${lead.name}`}
                        >
                          <Pencil className="size-4" />
                        </button>
                        {!employeeMode && <button
                          onClick={() => void removeLead(lead)}
                          className="text-destructive hover:bg-destructive/10 grid size-9 place-items-center rounded-lg border"
                          aria-label={`Delete ${lead.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
              {!loading && !leads.length && (
                <tr>
                  <td
                    colSpan={employeeMode ? 6 : 7}
                    className="text-muted-foreground p-12 text-center"
                  >
                    No leads match these filters. Add your first lead to get
                    started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="flex items-center justify-end gap-2 border-t p-3">
          <button
            disabled={page <= 1}
            onClick={() => {
              setPage((value) => value - 1);
              void load(page - 1);
            }}
            className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-muted-foreground px-2 text-sm">
            {page} / {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => {
              setPage((value) => value + 1);
              void load(page + 1);
            }}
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
            if (e.target === e.currentTarget) setFormOpen(false);
          }}
        >
          <form
            onSubmit={saveLead}
            className="bg-background max-h-[95dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Lead contact
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editing ? 'Edit lead' : 'Add a lead'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.name}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, name: e.target.value }))
                  }
                  className={input}
                />
              </Field>
              <Field label="Company">
                <input
                  value={form.company}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, company: e.target.value }))
                  }
                  className={input}
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, email: e.target.value }))
                  }
                  className={input}
                />
              </Field>
              <Field label="Phone / WhatsApp">
                <input
                  value={form.phone}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, phone: e.target.value }))
                  }
                  className={input}
                />
              </Field>
              <Field label="Source">
                <input
                  value={form.source}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, source: e.target.value }))
                  }
                  placeholder="Website form, event..."
                  className={input}
                />
              </Field>
              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, status: e.target.value }))
                  }
                  className={input}
                >
                  {statuses.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tags (comma separated)">
                <input
                  value={form.tags}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, tags: e.target.value }))
                  }
                  className={input}
                />
              </Field>
              <Field label="Notes">
                <textarea
                  rows={3}
                  maxLength={5000}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((v) => ({ ...v, notes: e.target.value }))
                  }
                  className={`${input} h-auto py-2`}
                />
              </Field>
              <label className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.marketingConsent}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      marketingConsent: e.target.checked,
                    }))
                  }
                  className="accent-primary mt-0.5 size-4"
                />
                <span>
                  <span className="font-medium">
                    This person agreed to receive messages
                  </span>
                  <span className="text-muted-foreground mt-1 block text-xs leading-5">
                    Only check this when the lead has clearly opted in. This
                    permission is required before email or WhatsApp sending.
                  </span>
                </span>
              </label>
            </div>
            <footer className="mt-6 flex justify-end border-t pt-4">
              <button
                disabled={saving}
                className="bg-primary text-primary-foreground h-10 rounded-xl px-5 text-sm font-semibold disabled:opacity-50"
              >
                {saving ? 'Saving...' : editing ? 'Save changes' : 'Add lead'}
              </button>
            </footer>
          </form>
        </div>
      )}

      {composer && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !sending) setComposer(false);
          }}
        >
          <form
            onSubmit={sendCampaign}
            className="bg-background max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Consent checked at send time
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  Compose {channel === 'email' ? 'email' : 'WhatsApp'}
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  {selected.length} opted-in lead
                  {selected.length === 1 ? '' : 's'} selected, maximum 20.
                </p>
                <p className="text-muted-foreground mt-2 max-w-sm text-xs leading-5">
                  Recipients:{' '}
                  {selected
                    .map(
                      (id) =>
                        leads.find((lead) => lead._id === id)?.name ||
                        'Previously selected lead',
                    )
                    .join(', ')}
                </p>
              </div>
              <button
                type="button"
                disabled={sending}
                onClick={() => setComposer(false)}
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="space-y-4">
              <Field label="Delivery channel">
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as 'email' | 'whatsapp')
                  }
                  className={input}
                >
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp Business</option>
                </select>
              </Field>
              {channel === 'email' && (
                <Field label="Subject">
                  <input
                    required
                    maxLength={180}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className={input}
                  />
                </Field>
              )}
              {channel === 'whatsapp' && (
                <div className="bg-muted/20 space-y-4 rounded-xl border p-3">
                  <InfoBox>
                    Free-form text works in an active customer conversation.
                    Outside that window, use a template already approved in
                    WhatsApp Manager.
                  </InfoBox>
                  <Field label="Approved template name (optional)">
                    <input
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="example_template_name"
                      className={input}
                    />
                  </Field>
                  {templateName && (
                    <>
                      <Field label="Template language code">
                        <input
                          value={templateLanguage}
                          onChange={(e) => setTemplateLanguage(e.target.value)}
                          placeholder="en_US"
                          className={input}
                        />
                      </Field>
                      <Field label="Template body parameters (one per line)">
                        <textarea
                          rows={3}
                          value={templateParameters}
                          onChange={(e) =>
                            setTemplateParameters(e.target.value)
                          }
                          placeholder="Parameter 1\nParameter 2"
                          className={`${input} h-auto py-2`}
                        />
                      </Field>
                    </>
                  )}
                </div>
              )}
              <Field
                label={
                  channel === 'whatsapp' && templateName
                    ? 'History note (optional)'
                    : 'Message'
                }
              >
                <textarea
                  required={channel === 'email' || !templateName.trim()}
                  maxLength={5000}
                  rows={9}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    channel === 'whatsapp' && templateName
                      ? 'Optional note to save in the lead history...'
                      : 'Write a relevant message for these opted-in contacts...'
                  }
                  className={`${input} h-auto py-3`}
                />
              </Field>
              <InfoBox>
                Messages are sent one at a time to selected leads with recorded
                opt-in. Each result is recorded in that lead’s history. Review
                the recipient list before sending.
              </InfoBox>
            </div>
            <footer className="mt-6 flex justify-end border-t pt-4">
              <button
                disabled={sending || selected.length === 0}
                className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-50"
              >
                <Send className="size-4" />
                {sending ? 'Sending...' : `Send to ${selected.length}`}
              </button>
            </footer>
          </form>
        </div>
      )}

      {detail && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDetail(null);
          }}
        >
          <section className="bg-background h-full w-full max-w-lg overflow-y-auto border-l p-5 shadow-2xl sm:p-7">
            <header className="flex items-start justify-between">
              <div>
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Lead profile
                </p>
                <h2 className="mt-1 text-2xl font-semibold">{detail.name}</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  {detail.company || 'Independent contact'}
                </p>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="hover:bg-muted grid size-9 place-items-center rounded-lg"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="mt-6 space-y-3 rounded-2xl border p-4 text-sm">
              <p>{detail.email || 'No email'}</p>
              <p>{detail.phone || 'No phone number'}</p>
              <p>Source: {detail.source || 'Not recorded'}</p>
              <p>Status: {detail.status}</p>
              <p>
                Message permission:{' '}
                {detail.marketingConsent ? 'Opted in' : 'Not opted in'}
              </p>
              {detail.notes && (
                <p className="text-muted-foreground border-t pt-3 whitespace-pre-wrap">
                  {detail.notes}
                </p>
              )}
            </div>
            <h3 className="mt-7 font-semibold">Message history</h3>
            <div className="mt-3 space-y-3">
              {detail.messages?.length ? (
                [...detail.messages].reverse().map((item, index) => (
                  <article
                    key={`${item.sentAt}-${index}`}
                    className="rounded-2xl border p-4"
                  >
                    <p className="text-primary flex items-center gap-2 text-xs font-medium capitalize">
                      {item.channel === 'email' ? (
                        <Mail className="size-3.5" />
                      ) : (
                        <MessageCircle className="size-3.5" />
                      )}
                      {item.channel} · {new Date(item.sentAt).toLocaleString()}
                    </p>
                    {item.subject && (
                      <p className="mt-2 font-medium">{item.subject}</p>
                    )}
                    <p className="text-muted-foreground mt-2 text-sm whitespace-pre-wrap">
                      {item.message}
                    </p>
                  </article>
                ))
              ) : (
                <p className="text-muted-foreground rounded-xl border border-dashed p-5 text-sm">
                  No messages sent yet.
                </p>
              )}
            </div>
            <button
              onClick={() => {
                setDetail(null);
                openEdit(detail);
              }}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm"
            >
              <Pencil className="size-4" />
              Edit lead
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

const input =
  'h-10 w-full rounded-xl border bg-background px-3 text-sm font-normal';
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}
function InfoBox({ children }: { children: ReactNode }) {
  return (
    <p className="bg-muted/30 text-muted-foreground rounded-xl border p-3 text-xs leading-5">
      {children}
    </p>
  );
}

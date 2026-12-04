'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Globe2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

type ContactMethod = 'email' | 'phone' | 'whatsapp';
type RequestForm = {
  websiteName: string;
  templateName: string;
  contactMethod: ContactMethod;
  email: string;
  phoneNumber: string;
  budget: string;
  message: string;
};
const initial: RequestForm = {
  websiteName: '',
  templateName: '',
  contactMethod: 'email',
  email: '',
  phoneNumber: '',
  budget: '',
  message: '',
};
const contactMethods: {
  value: ContactMethod;
  title: string;
  note: string;
  icon: typeof MessageCircle;
}[] = [
  {
    value: 'email',
    title: 'Email',
    note: 'A thoughtful reply in your inbox',
    icon: Globe2,
  },
  {
    value: 'whatsapp',
    title: 'WhatsApp',
    note: 'Quick chat, when it suits you',
    icon: MessageCircle,
  },
  {
    value: 'phone',
    title: 'Phone call',
    note: 'Talk through your ideas',
    icon: Clock3,
  },
];

export default function RequestWorkspace() {
  const [form, setForm] = useState<RequestForm>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const templateName = new URLSearchParams(window.location.search)
      .get('template')
      ?.trim();
    if (!templateName) return;
    setForm((current) => ({
      ...current,
      templateName,
      websiteName: current.websiteName || templateName,
    }));
  }, []);

  function update<K extends keyof RequestForm>(key: K, value: RequestForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    const payload = {
      websiteName: form.websiteName.trim(),
      templateName: form.templateName.trim() || undefined,
      contactMethod: form.contactMethod,
      email: form.contactMethod === 'email' ? form.email.trim() : '',
      phoneNumber:
        form.contactMethod === 'email' ? '' : form.phoneNumber.trim(),
      message: form.message.trim(),
      budget: Number(form.budget),
    };
    try {
      const response = await fetch('/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(
          result.message ||
            'Your request could not be submitted. Please try again.',
        );
      setSuccess(
        result.message || 'Your request is on its way. We’ll be in touch soon.',
      );
      setForm(initial);
    } catch (issue) {
      setError(
        issue instanceof Error
          ? issue.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const input =
    'h-12 w-full rounded-xl border border-border/80 bg-background px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary/50 focus:ring-4 focus:ring-primary/10';

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 px-5 py-9 text-white shadow-xl shadow-indigo-500/25 sm:px-9 sm:py-12 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-24 -z-10 size-[28rem] rounded-full bg-cyan-400/20 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-56 left-1/3 -z-10 size-[27rem] rounded-full bg-indigo-400/20 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative grid gap-9 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/75">
              <Sparkles className="size-3.5 text-cyan-300" />A good place to
              begin
            </span>
            <h1 className="mt-5 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Let’s make your
              <br />
              <span className="text-cyan-200">next idea real.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              Tell us a little about the website you have in mind. We’ll look
              over the details and get back to you using the contact method you
              choose.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-white/65">
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-emerald-300" />
                No commitment to get started
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-cyan-200" />
                Your details stay private
              </span>
            </div>
          </div>
          <aside className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
            <p className="text-xs font-medium tracking-[.16em] text-white/50 uppercase">
              A few helpful details
            </p>
            <div className="mt-4 space-y-4">
              <p className="flex gap-3 text-sm leading-5 text-white/80">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-cyan-200">
                  01
                </span>
                What you’re hoping to create
              </p>
              <p className="flex gap-3 text-sm leading-5 text-white/80">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-cyan-200">
                  02
                </span>
                How we can get in touch
              </p>
              <p className="flex gap-3 text-sm leading-5 text-white/80">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-cyan-200">
                  03
                </span>
                A budget range that works for you
              </p>
            </div>
          </aside>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <form
          onSubmit={submit}
          className="bg-card rounded-3xl border p-5 shadow-sm sm:p-8"
        >
          <div className="mb-7 flex items-start justify-between gap-4 border-b pb-5">
            <div>
              <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
                Project brief
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                Start with the basics
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Fields with an asterisk are required.
              </p>
            </div>
            <span className="bg-primary/10 text-primary hidden size-11 place-items-center rounded-2xl sm:grid">
              <Globe2 className="size-5" />
            </span>
          </div>
          {success && (
            <div
              role="status"
              className="mb-5 flex gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
              <span>
                <strong className="block font-semibold">
                  Request received
                </strong>
                <span className="mt-1 block leading-5">{success}</span>
              </span>
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="border-destructive/25 bg-destructive/5 text-destructive mb-5 rounded-xl border p-3 text-sm"
            >
              {error}
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="What should we call your website?" required>
              <input
                required
                minLength={2}
                maxLength={150}
                value={form.websiteName}
                onChange={(event) => update('websiteName', event.target.value)}
                placeholder="e.g. Northstar Coffee"
                className={input}
              />
            </Field>
            <Field label="Have a template in mind?" hint="Optional">
              <input
                maxLength={150}
                value={form.templateName}
                onChange={(event) => update('templateName', event.target.value)}
                placeholder="Template name or link"
                className={input}
              />
            </Field>
            <div className="sm:col-span-2">
              <fieldset>
                <legend className="mb-2 text-sm font-medium">
                  How should we reach you?{' '}
                  <span className="text-destructive">*</span>
                </legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {contactMethods.map((method) => (
                    <button
                      type="button"
                      key={method.value}
                      onClick={() => update('contactMethod', method.value)}
                      aria-pressed={form.contactMethod === method.value}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${form.contactMethod === method.value ? 'border-primary/40 bg-primary/5 ring-primary/10 ring-2' : 'hover:bg-muted/50'}`}
                    >
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-lg ${form.contactMethod === method.value ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}
                      >
                        <method.icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">
                          {method.title}
                        </span>
                        <span className="text-muted-foreground mt-0.5 block truncate text-[10px]">
                          {method.note}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            {form.contactMethod === 'email' ? (
              <Field label="Email address" required>
                <input
                  required
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  placeholder="you@example.com"
                  className={input}
                />
              </Field>
            ) : (
              <Field label="Phone number" required>
                <input
                  required
                  type="tel"
                  minLength={7}
                  maxLength={25}
                  value={form.phoneNumber}
                  onChange={(event) =>
                    update('phoneNumber', event.target.value)
                  }
                  placeholder="+880 1XXX XXXXXX"
                  className={input}
                />
              </Field>
            )}
            <Field label="Your budget in BDT" required>
              <div className="relative">
                <span className="text-muted-foreground absolute top-1/2 left-3.5 -translate-y-1/2 text-sm">
                  ৳
                </span>
                <input
                  required
                  type="number"
                  min={0}
                  max={1000000000}
                  step={1000}
                  value={form.budget}
                  onChange={(event) => update('budget', event.target.value)}
                  placeholder="e.g. 50000"
                  className={`${input} pl-8`}
                />
              </div>
            </Field>
            <div className="sm:col-span-2">
              <Field
                label="Tell us about your idea"
                required
                hint="5–5,000 characters"
              >
                <textarea
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={7}
                  value={form.message}
                  onChange={(event) => update('message', event.target.value)}
                  placeholder="What do you want the site to do? Who is it for? Are there any features or examples you like?"
                  className="border-border/80 bg-background placeholder:text-muted-foreground/70 focus:border-primary/50 focus:ring-primary/10 w-full resize-y rounded-xl border px-3.5 py-3 text-sm leading-6 transition outline-none focus:ring-4"
                />
                <span className="text-muted-foreground mt-1 block text-right text-[11px]">
                  {form.message.length.toLocaleString()} / 5,000
                </span>
              </Field>
            </div>
          </div>
          <div className="mt-6 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground text-xs leading-5">
              By sending this, you agree that we can contact you about this
              project.
            </p>
            <button
              disabled={submitting}
              className="bg-primary text-primary-foreground shadow-primary/10 hover:bg-primary/90 inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Sending request…' : 'Send project request'}
              <ArrowRight className="size-4" />
            </button>
          </div>
        </form>
        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="bg-muted/30 rounded-3xl border p-5 sm:p-6">
            <p className="text-primary text-xs font-semibold tracking-[.16em] uppercase">
              What happens next
            </p>
            <div className="mt-5 space-y-5">
              {[
                {
                  n: '01',
                  title: 'We read your brief',
                  text: 'Your project details go straight to our team.',
                },
                {
                  n: '02',
                  title: 'We reach out',
                  text: 'We use your preferred contact method.',
                },
                {
                  n: '03',
                  title: 'We plan together',
                  text: 'We can talk scope, timing, and next steps.',
                },
              ].map((item) => (
                <div key={item.n} className="flex gap-3">
                  <span className="bg-background text-primary grid size-9 shrink-0 place-items-center rounded-xl border text-xs font-semibold">
                    {item.n}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="text-muted-foreground mt-1 text-xs leading-5">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="bg-card rounded-3xl border p-5">
            <p className="text-sm font-semibold">Still exploring?</p>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              Browse ready-made starting points before you send a brief.
            </p>
            <Link
              href="/templates"
              className="hover:bg-muted mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-sm font-medium transition"
            >
              Explore templates <ChevronDown className="size-4 -rotate-90" />
            </Link>
          </section>
        </aside>
      </div>
    </main>
  );
}

function Field({
  label,
  children,
  required = false,
  hint,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span className="flex items-center justify-between gap-2">
        {label}
        {required && <span className="text-destructive">*</span>}
        {hint && (
          <span className="text-muted-foreground ml-auto text-[10px] font-normal">
            {hint}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

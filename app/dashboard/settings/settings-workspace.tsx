'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  Globe2,
  Mail,
  MessageCircle,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { MarkdownPreview } from '@/app/components/markdown-preview';

type LinkItem = { label: string; href: string };
type Policy = {
  title: string;
  description: string;
  keywords: string;
  markdown: string;
  updatedAt?: string;
};
type Footer = Record<
  string,
  string | LinkItem[] | { label: string; href: string; network: string }[]
>;
type Integrations = {
  whatsapp: {
    businessName: string;
    phoneNumberId: string;
    accessTokenConfigured: boolean;
  };
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    fromName: string;
    fromEmail: string;
    passwordConfigured: boolean;
  };
};
type Data = {
  footer: Footer;
  policies: { privacy: Policy; terms: Policy; cookies: Policy };
  integrations: Integrations;
};
type Tab = 'whatsapp' | 'email' | 'footer' | 'legal';
const fieldClass =
  'h-10 w-full rounded-xl border bg-background px-3 text-sm font-normal';
const textFields: [string, string][] = [
  ['ctaEyebrow', 'CTA eyebrow'],
  ['ctaTitle', 'CTA heading'],
  ['ctaDescription', 'CTA description'],
  ['ctaLabel', 'CTA button label'],
  ['ctaHref', 'CTA button link'],
  ['brandDescription', 'Brand description'],
  ['exploreTitle', 'Explore heading'],
  ['servicesTitle', 'Services heading'],
  ['accountTitle', 'Account heading'],
  ['contactTitle', 'Contact heading'],
  ['contactEmailLabel', 'Contact email label'],
  ['contactEmail', 'Contact email'],
  ['websiteLabel', 'Website label'],
  ['websiteUrl', 'Website URL'],
  ['statusText', 'Status badge text'],
  ['featureOneTitle', 'Feature 1 heading'],
  ['featureOneDescription', 'Feature 1 text'],
  ['featureTwoTitle', 'Feature 2 heading'],
  ['featureTwoDescription', 'Feature 2 text'],
  ['featureThreeTitle', 'Feature 3 heading'],
  ['featureThreeDescription', 'Feature 3 text'],
  ['copyrightBrand', 'Copyright name'],
  ['copyrightNotice', 'Copyright notice'],
  ['poweredBy', 'Attribution text'],
  ['poweredByUrl', 'Attribution link'],
  ['closingLine', 'Footer closing line'],
];
const linkFields = [
  'exploreLinks',
  'serviceLinks',
  'accountLinks',
  'socials',
] as const;
const tabItems: { id: Tab; label: string; icon: typeof MessageCircle }[] = [
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'email', label: 'Email SMTP', icon: Mail },
  { id: 'footer', label: 'Home footer', icon: Globe2 },
  { id: 'legal', label: 'Legal pages', icon: FileText },
];

export function SiteSettingsWorkspace() {
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>('whatsapp');
  const [whatsapp, setWhatsapp] = useState({
    businessName: '',
    phoneNumberId: '',
    accessToken: '',
  });
  const [smtp, setSmtp] = useState({
    host: '',
    port: '465',
    secure: true,
    user: '',
    password: '',
    fromName: '',
    fromEmail: '',
  });
  const [footer, setFooter] = useState<Footer | null>(null);
  const [linkText, setLinkText] = useState<Record<string, string>>({});
  const [policies, setPolicies] = useState<Data['policies'] | null>(null);
  const [policyTab, setPolicyTab] = useState<keyof Data['policies']>('privacy');
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/site-settings', { cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || 'Could not load settings');
        if (!active) return;
        const value = result.data as Data;
        setData(value);
        setFooter(value.footer);
        setPolicies(value.policies);
        setWhatsapp({
          businessName: value.integrations.whatsapp.businessName,
          phoneNumberId: value.integrations.whatsapp.phoneNumberId,
          accessToken: '',
        });
        setSmtp({
          host: value.integrations.smtp.host,
          port: String(value.integrations.smtp.port),
          secure: value.integrations.smtp.secure,
          user: value.integrations.smtp.user,
          password: '',
          fromName: value.integrations.smtp.fromName,
          fromEmail: value.integrations.smtp.fromEmail,
        });
        setLinkText(
          Object.fromEntries(
            linkFields.map((key) => [
              key,
              (
                (value.footer[key] as {
                  label: string;
                  href: string;
                  network?: string;
                }[]) || []
              )
                .map((link) =>
                  key === 'socials'
                    ? `${link.network || 'facebook'} | ${link.label} | ${link.href}`
                    : `${link.label} | ${link.href}`,
                )
                .join('\n'),
            ]),
          ),
        );
      })
      .catch((error) =>
        toast.error(
          error instanceof Error ? error.message : 'Could not load settings',
        ),
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function save(payload: Record<string, unknown>) {
    setSaving(true);
    try {
      const response = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save settings');
      toast.success('Settings saved');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save settings',
      );
    } finally {
      setSaving(false);
    }
  }
  function parseLinks() {
    const values: Record<string, unknown> = {};
    for (const key of linkFields) {
      const rows = (linkText[key] || '')
        .split('\n')
        .map((row) => row.split('|').map((part) => part.trim()))
        .filter((parts) => parts.some(Boolean));
      const parsed = rows.map((parts) =>
        key === 'socials'
          ? {
              network: parts[0],
              label: parts[1],
              href: parts.slice(2).join(' | '),
            }
          : { label: parts[0], href: parts.slice(1).join(' | ') },
      );
      if (
        parsed.some(
          (item) =>
            !item.label || !item.href || (key === 'socials' && !item.network),
        )
      ) {
        toast.error(
          `${key}: use ${key === 'socials' ? 'network | label | URL' : 'label | URL'}, one item per line.`,
        );
        return null;
      }
      values[key] = parsed;
    }
    return values;
  }

  if (loading)
    return (
      <main className="mx-auto max-w-7xl space-y-5 p-4 sm:p-8">
        <div className="bg-muted h-36 animate-pulse rounded-3xl" />
        <div className="bg-muted h-96 animate-pulse rounded-3xl" />
      </main>
    );
  if (!data || !footer || !policies)
    return (
      <main className="text-muted-foreground p-8 text-center text-sm">
        Could not load settings. Refresh and try again.
      </main>
    );
  const currentPolicy = policies[policyTab];

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card relative overflow-hidden rounded-3xl border p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-14 size-72 animate-pulse rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="relative">
          <p className="text-primary flex items-center gap-2 text-sm">
            <Sparkles className="size-4" />
            Workspace configuration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Settings
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Manage contact channels, site footer content, and searchable policy
            pages.
          </p>
        </div>
      </header>
      <div className="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
        <nav className="flex gap-2 overflow-x-auto xl:flex-col">
          {tabItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm ${tab === item.id ? 'border-primary/30 bg-primary/5 text-primary font-medium' : 'bg-card text-muted-foreground hover:bg-muted'}`}
            >
              <item.icon className="size-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <section className="bg-card min-w-0 rounded-3xl border p-5 shadow-sm sm:p-7">
          {tab === 'whatsapp' && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const saved = { ...whatsapp };
                if (!saved.accessToken)
                  delete (saved as Partial<typeof saved>).accessToken;
                void save({ integrations: { whatsapp: saved } });
              }}
              className="space-y-5"
            >
              <SectionTitle
                icon={MessageCircle}
                title="WhatsApp Business"
                description="Connect a WhatsApp Business Platform Cloud API number. Access tokens are encrypted before they are stored."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Business display name">
                  <input
                    value={whatsapp.businessName}
                    onChange={(e) =>
                      setWhatsapp((v) => ({
                        ...v,
                        businessName: e.target.value,
                      }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="Cloud API phone number ID">
                  <input
                    value={whatsapp.phoneNumberId}
                    onChange={(e) =>
                      setWhatsapp((v) => ({
                        ...v,
                        phoneNumberId: e.target.value,
                      }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="Permanent access token" wide>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={whatsapp.accessToken}
                    onChange={(e) =>
                      setWhatsapp((v) => ({
                        ...v,
                        accessToken: e.target.value,
                      }))
                    }
                    placeholder={
                      data.integrations.whatsapp.accessTokenConfigured
                        ? 'Configured — enter a new token to replace'
                        : 'Paste your Cloud API token'
                    }
                    className={fieldClass}
                  />
                </Field>
              </div>
              <InfoBox>
                For WhatsApp, messages can be sent to leads who opted in.
                WhatsApp may require an approved message template when a
                conversation window is closed.
              </InfoBox>
              <SaveButton saving={saving} />
            </form>
          )}
          {tab === 'email' && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const integrations: Record<string, unknown> = {
                  smtp: { ...smtp, port: Number(smtp.port) },
                };
                if (!smtp.password)
                  delete (integrations.smtp as Record<string, unknown>)
                    .password;
                void save({ integrations });
              }}
              className="space-y-5"
            >
              <SectionTitle
                icon={Mail}
                title="Outgoing email"
                description="Configure the SMTP host, port, sender address, and app password used by the lead workspace. Passwords are encrypted at rest."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="SMTP host">
                  <input
                    required
                    value={smtp.host}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, host: e.target.value }))
                    }
                    placeholder="smtp.gmail.com"
                    className={fieldClass}
                  />
                </Field>
                <Field label="SMTP port">
                  <input
                    required
                    type="number"
                    min="1"
                    max="65535"
                    value={smtp.port}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, port: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="SMTP username / email">
                  <input
                    required
                    value={smtp.user}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, user: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="SMTP app password">
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={smtp.password}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, password: e.target.value }))
                    }
                    placeholder={
                      data.integrations.smtp.passwordConfigured
                        ? 'Configured — enter a new password to replace'
                        : 'Use an app password from your email provider'
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="Sender name">
                  <input
                    value={smtp.fromName}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, fromName: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="Sender email">
                  <input
                    type="email"
                    required
                    value={smtp.fromEmail}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, fromEmail: e.target.value }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <label className="flex items-center gap-3 rounded-xl border p-3 text-sm sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={smtp.secure}
                    onChange={(e) =>
                      setSmtp((v) => ({ ...v, secure: e.target.checked }))
                    }
                    className="accent-primary size-4"
                  />
                  Use implicit TLS (usually port 465; turn off for STARTTLS on
                  port 587)
                </label>
              </div>
              <InfoBox>
                Use an app password from your mail provider when available.
                Credentials are never returned to the browser after saving.
              </InfoBox>
              <SaveButton saving={saving} />
            </form>
          )}
          {tab === 'footer' && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const links = parseLinks();
                if (links) void save({ footer: { ...footer, ...links } });
              }}
              className="space-y-5"
            >
              <SectionTitle
                icon={Globe2}
                title="Home page footer"
                description="Edit footer copy, buttons, navigation destinations, contact details, social links, and feature highlights."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {textFields.map(([key, label]) => (
                  <Field
                    key={key}
                    label={label}
                    wide={
                      key === 'ctaDescription' || key === 'brandDescription'
                    }
                  >
                    <textarea
                      rows={
                        key === 'ctaDescription' || key === 'brandDescription'
                          ? 3
                          : 1
                      }
                      value={String(footer[key] ?? '')}
                      onChange={(e) =>
                        setFooter((value) => ({
                          ...value!,
                          [key]: e.target.value,
                        }))
                      }
                      className={`${fieldClass} ${key === 'ctaDescription' || key === 'brandDescription' ? 'h-auto py-2' : ''}`}
                    />
                  </Field>
                ))}
                {linkFields.map((key) => (
                  <Field
                    key={key}
                    label={
                      key === 'socials' ? 'Social profiles' : `${key} links`
                    }
                    wide
                  >
                    <textarea
                      rows={7}
                      value={linkText[key] || ''}
                      onChange={(e) =>
                        setLinkText((value) => ({
                          ...value,
                          [key]: e.target.value,
                        }))
                      }
                      placeholder={
                        key === 'socials'
                          ? 'facebook | Facebook | https://...'
                          : 'Browse Templates | /templates'
                      }
                      className="bg-background w-full rounded-xl border p-3 font-mono text-xs leading-5"
                    />
                    <span className="text-muted-foreground text-xs font-normal">
                      One link per line:{' '}
                      {key === 'socials'
                        ? 'network | label | URL (facebook, instagram, linkedin, github, youtube, x)'
                        : 'label | URL'}
                      .
                    </span>
                  </Field>
                ))}
              </div>
              <SaveButton saving={saving} />
            </form>
          )}
          {tab === 'legal' && (
            <div className="space-y-5">
              <SectionTitle
                icon={ShieldCheck}
                title="Policy pages"
                description="Edit Markdown and search metadata. These pages are stored in the database and rendered on the public site."
              />
              <div className="flex flex-wrap gap-2">
                {(['privacy', 'terms', 'cookies'] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      setPolicyTab(key);
                      setPreview(false);
                    }}
                    className={`rounded-xl border px-4 py-2 text-sm capitalize ${policyTab === key ? 'border-primary/30 bg-primary/5 text-primary' : ''}`}
                  >
                    {key === 'cookies'
                      ? 'Cookie policy'
                      : key === 'privacy'
                        ? 'Privacy policy'
                        : 'Terms'}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Page title">
                  <input
                    value={currentPolicy.title}
                    onChange={(e) =>
                      setPolicies((value) => ({
                        ...value!,
                        [policyTab]: {
                          ...value![policyTab],
                          title: e.target.value,
                        },
                      }))
                    }
                    className={fieldClass}
                  />
                </Field>
                <Field label="SEO keywords">
                  <input
                    value={currentPolicy.keywords}
                    onChange={(e) =>
                      setPolicies((value) => ({
                        ...value!,
                        [policyTab]: {
                          ...value![policyTab],
                          keywords: e.target.value,
                        },
                      }))
                    }
                    placeholder="privacy, data, website"
                    className={fieldClass}
                  />
                </Field>
                <Field label="SEO description" wide>
                  <textarea
                    rows={2}
                    value={currentPolicy.description}
                    onChange={(e) =>
                      setPolicies((value) => ({
                        ...value!,
                        [policyTab]: {
                          ...value![policyTab],
                          description: e.target.value,
                        },
                      }))
                    }
                    className={`${fieldClass} h-auto py-2`}
                  />
                </Field>
              </div>
              <div className="overflow-hidden rounded-2xl border">
                <div className="bg-muted/30 flex items-center justify-between border-b px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">Page content</p>
                    <p className="text-muted-foreground text-xs">
                      Saved as Markdown in the database
                    </p>
                  </div>
                  <div className="bg-background flex gap-1 rounded-lg border p-1">
                    <button
                      type="button"
                      onClick={() => setPreview(false)}
                      className={`rounded px-3 py-1 text-xs ${!preview ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreview(true)}
                      className={`rounded px-3 py-1 text-xs ${preview ? 'bg-primary text-primary-foreground' : ''}`}
                    >
                      Preview
                    </button>
                  </div>
                </div>
                {preview ? (
                  <div className="min-h-96 p-5">
                    <MarkdownPreview source={currentPolicy.markdown} />
                  </div>
                ) : (
                  <textarea
                    rows={24}
                    value={currentPolicy.markdown}
                    onChange={(e) =>
                      setPolicies((value) => ({
                        ...value!,
                        [policyTab]: {
                          ...value![policyTab],
                          markdown: e.target.value,
                        },
                      }))
                    }
                    className="bg-background min-h-96 w-full resize-y p-4 font-mono text-sm leading-6 outline-none"
                  />
                )}
              </div>
              <button
                disabled={saving}
                onClick={() => void save({ policies })}
                className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium disabled:opacity-50"
              >
                <Save className="size-4" />
                {saving ? 'Saving...' : 'Save policy page'}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label
      className={`block space-y-1.5 text-sm font-medium ${wide ? 'sm:col-span-2' : ''}`}
    >
      {label}
      {children}
    </label>
  );
}
function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Mail;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="bg-primary/10 text-primary grid size-10 shrink-0 place-items-center rounded-xl">
        <Icon className="size-5" />
      </span>
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-muted-foreground mt-1 text-sm leading-6">
          {description}
        </p>
      </div>
    </div>
  );
}
function InfoBox({ children }: { children: ReactNode }) {
  return (
    <p className="bg-muted/30 text-muted-foreground rounded-xl border p-3 text-xs leading-5">
      {children}
    </p>
  );
}
function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button
      disabled={saving}
      className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium disabled:opacity-50"
    >
      <Save className="size-4" />
      {saving ? 'Saving...' : 'Save settings'}
    </button>
  );
}

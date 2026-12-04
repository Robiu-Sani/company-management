/* eslint-disable @next/next/no-img-element */
'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import useContextData from '@/app/default/custom-hook/useContextData';
import { ImageUploadDropzone } from '@/components/image-upload-dropzone';
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Globe2,
  Mail,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';

type Blog = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: 'draft' | 'published' | 'archived';
  category: string;
  views: number;
  createdAt?: string;
  publishedAt?: string;
};
type User = {
  _id: string;
  name: string;
  username?: string;
  email?: string;
  phone?: string;
  role: string;
  avatar?: string;
  coverImage?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  socialLinks?: Record<string, string>;
  isActive: boolean;
  isVerified: boolean;
  isEmployee: boolean;
  isEmployeeApproved: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt?: string;
  lastLogin?: string;
};
type Form = {
  name: string;
  username: string;
  email: string;
  phone: string;
  bio: string;
  avatar: string;
  coverImage: string;
  dateOfBirth: string;
  gender: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  website: string;
  github: string;
  linkedin: string;
};
const formFrom = (user: User): Form => ({
  name: user.name || '',
  username: user.username || '',
  email: user.email || '',
  phone: user.phone || '',
  bio: user.bio || '',
  avatar: user.avatar || '',
  coverImage: user.coverImage || '',
  dateOfBirth: user.dateOfBirth
    ? new Date(user.dateOfBirth).toISOString().slice(0, 10)
    : '',
  gender: user.gender || '',
  street: user.address?.street || '',
  city: user.address?.city || '',
  state: user.address?.state || '',
  country: user.address?.country || '',
  postalCode: user.address?.postalCode || '',
  website: user.socialLinks?.website || '',
  github: user.socialLinks?.github || '',
  linkedin: user.socialLinks?.linkedin || '',
});
const niceDate = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Not added';

export function ProfileWorkspace() {
  const router = useRouter();
  const { handleUser } = useContextData();
  const [user, setUser] = useState<User | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [blogCount, setBlogCount] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [draftCount, setDraftCount] = useState(0);
  const [form, setForm] = useState<Form | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/profile', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not load profile');
      setUser(result.data.user);
      setBlogs(result.data.blogs || []);
      setBlogCount(result.data.blogCount || 0);
      setPublishedCount(result.data.publishedCount || 0);
      setDraftCount(result.data.draftCount || 0);
      setForm(formFrom(result.data.user));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load profile',
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!user || !form) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/user/${user._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          username: form.username,
          email: form.email,
          phone: form.phone,
          bio: form.bio,
          avatar: form.avatar,
          coverImage: form.coverImage,
          dateOfBirth: form.dateOfBirth || null,
          gender: form.gender || undefined,
          address: {
            street: form.street,
            city: form.city,
            state: form.state,
            country: form.country,
            postalCode: form.postalCode,
          },
          socialLinks: {
            ...(user.socialLinks || {}),
            website: form.website,
            github: form.github,
            linkedin: form.linkedin,
          },
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not save profile');
      setUser(result.data);
      setForm(formFrom(result.data));
      handleUser(result.data);
      setEditing(false);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save profile',
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleEmployee(isEmployee: boolean) {
    if (!user || saving) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/user/${user._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEmployee }),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || 'Could not update employee status.');
      setUser(result.data);
      handleUser(result.data);
      router.refresh();
      toast.success(isEmployee ? 'Employee status submitted for approval.' : 'Employee status removed.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update employee status.');
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    setLoggingOut(true);
    try {
      const response = await fetch('/api/auth', { method: 'DELETE' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false)
        throw new Error(result.message || 'Could not sign out.');
      handleUser(null);
      router.replace('/');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign out.');
      setLoggingOut(false);
    }
  }

  if (loading)
    return (
      <main className="mx-auto max-w-7xl space-y-5 p-4 sm:p-8">
        <div className="bg-muted h-44 animate-pulse rounded-3xl" />
        <div className="bg-muted h-64 animate-pulse rounded-3xl" />
      </main>
    );
  if (!user || !form)
    return (
      <main className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-semibold">Profile unavailable</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Sign in again and reload this page.
        </p>
      </main>
    );
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card overflow-hidden rounded-3xl border shadow-sm">
        <div className="relative isolate h-36 overflow-hidden bg-slate-50 sm:h-48">
          {user.coverImage && (
            <img
              src={user.coverImage}
              alt="Profile cover"
              className="absolute inset-0 size-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div className="absolute -top-36 -right-24 size-80 animate-pulse rounded-full bg-indigo-200/50 blur-[100px]" />
            <div className="absolute -bottom-40 -left-24 size-80 animate-pulse rounded-full bg-blue-200/40 blur-[110px] [animation-delay:2s]" />
            <div
              className="absolute inset-0 opacity-[0.05]"
              style={{
                backgroundImage:
                  'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                maskImage: 'linear-gradient(to bottom, black, transparent 90%)',
              }}
            />
            <span className="absolute top-1/2 -right-4 -translate-y-1/2 text-[6rem] font-black tracking-tighter text-slate-900/[0.035] select-none sm:text-[9rem]">
              PROFILE
            </span>
          </div>
          {user.coverImage && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
          )}
        </div>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:px-7 sm:pb-6">
          <div className="-mt-14 flex items-end gap-4">
            <div className="border-card bg-muted z-99999999 grid size-24 shrink-0 place-items-center overflow-hidden rounded-3xl border-4 text-3xl font-semibold shadow-sm">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={`${user.name} avatar`}
                  className="z-100000 size-full object-cover"
                />
              ) : (
                user.name.slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="min-w-0 pb-1">
              <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                {user.role} account
              </p>
              <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight">
                {user.name}
              </h1>
              <p className="text-muted-foreground truncate text-sm">
                {user.username ? `@${user.username}` : user.email || user.phone}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 self-start sm:self-end">
            <button
              onClick={() => {
                setForm(formFrom(user));
                setEditing((value) => !value);
              }}
              className="bg-primary text-primary-foreground inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium"
            >
              {editing ? <><X className="size-4" />Close editor</> : <><Pencil className="size-4" />Edit profile</>}
            </button>
            <button onClick={() => void logout()} disabled={loggingOut} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition hover:bg-muted disabled:opacity-60">
              <LogOut className="size-4" />{loggingOut ? 'Signing out…' : 'Log out'}
            </button>
          </div>
        </div>
        {user.bio && (
          <p className="text-muted-foreground px-5 pb-5 text-sm leading-6 sm:px-7">
            {user.bio}
          </p>
        )}
      </header>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'All posts', value: blogCount, icon: FileText },
          { label: 'Published', value: publishedCount, icon: BadgeCheck },
          { label: 'Drafts', value: draftCount, icon: Clock3 },
          {
            label: 'Member since',
            value: niceDate(user.createdAt),
            icon: CalendarDays,
          },
        ].map(({ label, value, icon: MetricIcon }) => (
          <article key={label} className="bg-card rounded-2xl border p-4">
            <MetricIcon className="text-primary size-5" />
            <p className="text-muted-foreground mt-3 text-xs">{label}</p>
            <p className="mt-1 truncate text-xl font-semibold">{value}</p>
          </article>
        ))}
      </section>
      {editing && (
        <form
          onSubmit={save}
          className="bg-card space-y-5 rounded-3xl border p-5 shadow-sm sm:p-7"
        >
          <div>
            <h2 className="text-lg font-semibold">Edit your details</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Changes update your account profile.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="Username">
              <input
                value={form.username}
                onChange={(e) => update('username', e.target.value)}
                placeholder="your_name"
                className={input}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="Phone">
              <input
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                className={input}
              />
            </Field>
            <ImageUploadDropzone label="Profile photo" value={form.avatar} onChange={(url) => update('avatar', url)} />
            <ImageUploadDropzone label="Cover photo" value={form.coverImage} onChange={(url) => update('coverImage', url)} />
            <Field label="Date of birth">
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => update('dateOfBirth', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="Gender">
              <select
                value={form.gender}
                onChange={(e) => update('gender', e.target.value)}
                className={input}
              >
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </Field>
            <Field label="Bio" wide>
              <textarea
                maxLength={500}
                rows={3}
                value={form.bio}
                onChange={(e) => update('bio', e.target.value)}
                className={`${input} h-auto py-2`}
              />
            </Field>
            <Field label="Street">
              <input
                value={form.street}
                onChange={(e) => update('street', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="City">
              <input
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="State / region">
              <input
                value={form.state}
                onChange={(e) => update('state', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="Country">
              <input
                value={form.country}
                onChange={(e) => update('country', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="Postal code">
              <input
                value={form.postalCode}
                onChange={(e) => update('postalCode', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="Website">
              <input
                type="url"
                value={form.website}
                onChange={(e) => update('website', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="GitHub">
              <input
                type="url"
                value={form.github}
                onChange={(e) => update('github', e.target.value)}
                className={input}
              />
            </Field>
            <Field label="LinkedIn">
              <input
                type="url"
                value={form.linkedin}
                onChange={(e) => update('linkedin', e.target.value)}
                className={input}
              />
            </Field>
          </div>
          <div className="flex justify-end border-t pt-4">
            <button
              disabled={saving}
              className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium disabled:opacity-60"
            >
              {saving ? (
                'Saving...'
              ) : (
                <>
                  <Check className="size-4" />
                  Save profile
                </>
              )}
            </button>
          </div>
        </form>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="bg-card overflow-hidden rounded-3xl border shadow-sm">
          <div className="flex items-end justify-between gap-3 border-b p-5">
            <div>
              <h2 className="text-lg font-semibold">Your blog posts</h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Articles connected to your author account.
              </p>
            </div>
            <Link
              href={user.role === 'admin' ? '/dashboard/blog' : '/profile/written-blogs'}
              className="text-primary inline-flex items-center gap-1 text-sm"
            >
              {user.role === 'admin' ? 'Blog manager' : 'All your writing'} <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <div className="divide-y">
            {blogs.length ? (
              blogs.map((blog) => (
                <article
                  key={blog._id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-medium">{blog.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] capitalize ${blog.status === 'published' ? 'bg-emerald-500/10 text-emerald-700' : blog.status === 'draft' ? 'bg-amber-500/10 text-amber-700' : 'bg-muted text-muted-foreground'}`}
                      >
                        {blog.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
                      {blog.excerpt}
                    </p>
                    <p className="text-muted-foreground mt-2 text-xs">
                      {blog.category} · {niceDate(blog.createdAt)} ·{' '}
                      {blog.views || 0} views
                    </p>
                  </div>
                  {user.role === 'admin' ? (
                    <Link href="/dashboard/blog" className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-3 text-xs">Manage post <ArrowUpRight className="size-3.5" /></Link>
                  ) : blog.status === 'published' ? (
                    <Link href={`/blog/${blog.slug}`} className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-3 text-xs">Read post <ArrowUpRight className="size-3.5" /></Link>
                  ) : <span className="text-muted-foreground text-xs">Awaiting review</span>}
                </article>
              ))
            ) : (
              <div className="p-10 text-center">
                <FileText className="text-muted-foreground/50 mx-auto size-8" />
                <p className="mt-3 font-medium">No posts connected yet</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Posts you create will show up here.
                </p>
              </div>
            )}
          </div>
          {blogCount > blogs.length && (
            <p className="text-muted-foreground border-t p-3 text-center text-xs">
              Showing the latest {blogs.length} of {blogCount} posts.
            </p>
          )}
        </section>
        <aside className="space-y-5">
          <section className="bg-card rounded-3xl border p-5">
            <h2 className="font-semibold">Account information</h2>
            <div className="mt-4 space-y-4 text-sm">
              <Info
                icon={Mail}
                label="Email"
                value={user.email || 'Not added'}
              />
              <Info
                icon={UserRound}
                label="Username"
                value={user.username ? `@${user.username}` : 'Not added'}
              />
              <Info
                icon={Phone}
                label="Phone"
                value={user.phone || 'Not added'}
              />
              <Info icon={CalendarDays} label="Date of birth" value={niceDate(user.dateOfBirth)} />
              <Info icon={UserRound} label="Gender" value={user.gender || 'Not added'} />
              <Info
                icon={MapPin}
                label="Address"
                value={
                  [user.address?.street, user.address?.city, user.address?.state, user.address?.postalCode, user.address?.country]
                    .filter(Boolean)
                    .join(', ') || 'Not added'
                }
              />
              <Info icon={Globe2} label="Bio" value={user.bio || 'Not added'} />
              <Info
                icon={Globe2}
                label="Website"
                value={user.socialLinks?.website || 'Not added'}
              />
              <Info icon={Globe2} label="GitHub" value={user.socialLinks?.github || 'Not added'} />
              <Info icon={Globe2} label="LinkedIn" value={user.socialLinks?.linkedin || 'Not added'} />
              <Info
                icon={CalendarDays}
                label="Last sign in"
                value={niceDate(user.lastLogin)}
              />
            </div>
          </section>
          <section className="bg-card rounded-3xl border p-5">
            <h2 className="font-semibold">Account status</h2>
            <div className="mt-4 space-y-3">
              <Status
                icon={ShieldCheck}
                label="Account"
                value={user.isActive ? 'Active' : 'Inactive'}
                ok={user.isActive}
              />
              <Status
                icon={BadgeCheck}
                label="Email verification"
                value={user.isEmailVerified ? 'Verified' : 'Not verified'}
                ok={user.isEmailVerified}
              />
              <Status
                icon={Phone}
                label="Phone verification"
                value={user.isPhoneVerified ? 'Verified' : 'Not verified'}
                ok={user.isPhoneVerified}
              />
              <Status
                icon={BadgeCheck}
                label="Identity"
                value={user.isVerified ? 'Verified' : 'Not verified'}
                ok={user.isVerified}
              />
              <Status
                icon={UserRound}
                label="Employee access"
                value={
                  user.isEmployeeApproved
                    ? 'Approved'
                    : user.isEmployee
                      ? 'Pending review'
                      : 'Not requested'
                }
                ok={user.isEmployeeApproved}
              />
            </div>
            {user.role === 'user' && <div className="mt-5 border-t pt-4">
              {user.isEmployeeApproved ? (
                <Link href="/work" className="bg-primary text-primary-foreground inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold">Open work workspace</Link>
              ) : (
                <button disabled={saving} onClick={() => void toggleEmployee(!user.isEmployee)} className="h-10 rounded-xl border px-4 text-sm font-semibold disabled:opacity-60">
                  {saving ? 'Saving…' : user.isEmployee ? 'Cancel employee request' : 'Request employee access'}
                </button>
              )}
            </div>}
          </section>
        </aside>
      </div>
    </main>
  );
}

const input =
  'h-10 w-full rounded-xl border bg-background px-3 text-sm font-normal';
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
function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="text-sm break-all">{value}</p>
      </div>
    </div>
  );
}
function Status({
  icon: Icon,
  label,
  value,
  ok,
}: {
  icon: typeof ShieldCheck;
  label: string;
  value: string;
  ok: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="text-muted-foreground size-4" />
      <span className="flex-1 text-sm">{label}</span>
      <span
        className={`text-xs ${ok ? 'text-emerald-700' : 'text-muted-foreground'}`}
      >
        {value}
      </span>
    </div>
  );
}

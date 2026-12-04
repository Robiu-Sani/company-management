'use client';

import * as React from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Ban,
  Camera,
  ChevronDown,
  Eye,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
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
import { Textarea } from '@/components/ui/textarea';

type Role = 'admin' | 'user';
type Address = {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
};
type SocialLinks = {
  website?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
};
type Account = {
  _id: string;
  name: string;
  username?: string;
  email?: string;
  phone?: string;
  role: Role;
  avatar?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: Address;
  socialLinks?: SocialLinks;
  isActive: boolean;
  isVerified: boolean;
  isEmployee: boolean;
  isEmployeeApproved: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLogin?: string;
};
type Summary = {
  total: number;
  active: number;
  blocked: number;
  admins: number;
  employees: number;
};
type ListResponse = {
  success: boolean;
  message?: string;
  data?: Account[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  summary?: Summary;
};
type FormValues = {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
  avatar: string;
  bio: string;
  dateOfBirth: string;
  gender: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  website: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  github: string;
  twitter: string;
  isActive: boolean;
  isVerified: boolean;
  isEmployee: boolean;
  isEmployeeApproved: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
};

const PAGE_SIZE = 50;
const emptySummary: Summary = {
  total: 0,
  active: 0,
  blocked: 0,
  admins: 0,
  employees: 0,
};
const inputClass = 'h-10 rounded-xl bg-background';

function createForm(user?: Account): FormValues {
  return {
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    password: '',
    role: user?.role || 'user',
    avatar: user?.avatar || '',
    bio: user?.bio || '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
    gender: user?.gender || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    country: user?.address?.country || '',
    postalCode: user?.address?.postalCode || '',
    website: user?.socialLinks?.website || '',
    facebook: user?.socialLinks?.facebook || '',
    instagram: user?.socialLinks?.instagram || '',
    linkedin: user?.socialLinks?.linkedin || '',
    github: user?.socialLinks?.github || '',
    twitter: user?.socialLinks?.twitter || '',
    isActive: user?.isActive ?? true,
    isVerified: user?.isVerified ?? false,
    isEmployee: user?.isEmployee ?? false,
    isEmployeeApproved: user?.isEmployeeApproved ?? false,
    isEmailVerified: user?.isEmailVerified ?? false,
    isPhoneVerified: user?.isPhoneVerified ?? false,
  };
}

async function readJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(data.message || 'Something went wrong. Please try again.');
  return data as T;
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

function formatDate(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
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

function printDocument(title: string, body: string) {
  const windowToPrint = window.open('', '_blank', 'width=1100,height=800');
  if (!windowToPrint) {
    toast.error('Allow pop-ups to open the print view.');
    return null;
  }
  windowToPrint.document.open();
  windowToPrint.document
    .write(`<!doctype html><html><head><title>${safe(title)}</title><meta charset="utf-8"><style>
    *{box-sizing:border-box}body{font:14px Arial,sans-serif;color:#172033;margin:32px}h1{font-size:24px;margin:0 0 6px}p.sub{color:#64748b;margin:0 0 22px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{text-align:left;padding:9px 8px;border-bottom:1px solid #e2e8f0;vertical-align:top}th{background:#f1f5f9;font-size:11px;text-transform:uppercase;letter-spacing:.04em}td small{display:block;color:#64748b;margin-top:3px}.details{display:grid;grid-template-columns:1fr 1fr;gap:10px}.details div{border:1px solid #e2e8f0;border-radius:8px;padding:12px}.details b{display:block;color:#64748b;font-size:10px;text-transform:uppercase;margin-bottom:5px}.details span{overflow-wrap:anywhere}@media print{body{margin:12mm}thead{display:table-header-group}tr{break-inside:avoid}}
    </style></head><body>${body}<script>window.onload=()=>window.print()</script></body></html>`);
  windowToPrint.document.close();
  return windowToPrint;
}

function AvatarControl({
  name,
  avatar,
  onUploaded,
  size = 'default',
  disabled = false,
}: {
  name: string;
  avatar?: string;
  onUploaded: (url: string) => Promise<void> | void;
  size?: 'default' | 'large';
  disabled?: boolean;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  async function upload(file?: File) {
    if (!file) return;
    const body = new FormData();
    body.set('file', file);
    setUploading(true);
    try {
      const result = await readJson<{ data: { url: string } }>(
        await fetch('/api/admin/users/avatar', { method: 'POST', body }),
      );
      await onUploaded(result.data.url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Image upload failed.',
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }
  return (
    <div
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false); }}
      onDrop={(event) => { event.preventDefault(); setDragging(false); if (!disabled) void upload(event.dataTransfer.files[0]); }}
      title="Drop a photo here to upload"
      className={`relative rounded-full ${size === 'large' ? 'size-20' : 'size-11'} ${dragging ? 'ring-4 ring-primary/30' : ''}`}
    >
      <Avatar className="ring-border size-full ring-1">
        {avatar && <AvatarImage src={avatar} alt="" />}
        <AvatarFallback className={size === 'large' ? 'text-xl' : 'text-xs'}>
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={(event) => void upload(event.target.files?.[0])}
      />
      <button
        type="button"
        aria-label="Upload profile photo"
        disabled={disabled || uploading}
        onClick={() => fileRef.current?.click()}
        className="border-background bg-primary text-primary-foreground hover:bg-primary/85 absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 shadow-sm transition disabled:opacity-60"
      >
        {uploading ? (
          <RefreshCw className="size-3 animate-spin" />
        ) : (
          <Camera className="size-3.5" />
        )}
      </button>
    </div>
  );
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`grid gap-1.5 text-sm font-medium ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function CheckField({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="bg-background flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-primary size-4"
      />
      <span>{label}</span>
    </label>
  );
}

function UserEditor({
  user,
  onClose,
  onSave,
}: {
  user?: Account;
  onClose: () => void;
  onSave: (payload: Record<string, unknown>, id?: string) => Promise<void>;
}) {
  const [form, setForm] = React.useState<FormValues>(() => createForm(user));
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);
    const payload: Record<string, unknown> = {
      name: form.name,
      username: form.username,
      email: form.email,
      phone: form.phone,
      role: form.role,
      avatar: form.avatar,
      bio: form.bio,
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,
      address: {
        street: form.street,
        city: form.city,
        state: form.state,
        country: form.country,
        postalCode: form.postalCode,
      },
      socialLinks: {
        website: form.website,
        facebook: form.facebook,
        instagram: form.instagram,
        linkedin: form.linkedin,
        github: form.github,
        twitter: form.twitter,
      },
      isActive: form.isActive,
      isVerified: form.isVerified,
      isEmployee: form.isEmployee,
      isEmployeeApproved: form.isEmployee && form.isEmployeeApproved,
      isEmailVerified: form.isEmailVerified,
      isPhoneVerified: form.isPhoneVerified,
    };
    if (form.password) payload.password = form.password;
    try {
      await onSave(payload, user?._id);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save this account.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        className="max-h-[92dvh] overflow-y-auto p-0 sm:max-w-3xl"
        showCloseButton={!saving}
      >
        <DialogHeader className="border-b px-5 py-5 pr-12 sm:px-7">
          <DialogTitle className="text-xl">
            {user ? 'Edit user' : 'Create user'}
          </DialogTitle>
          <DialogDescription>
            {user
              ? 'Update account details, permissions, and profile information.'
              : 'Create an account and choose its initial access.'}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => void submit(event)}
          className="space-y-6 px-5 py-5 sm:px-7"
        >
          <div className="bg-muted/20 flex items-center gap-4 rounded-2xl border p-4">
            <AvatarControl
              name={form.name || 'New user'}
              avatar={form.avatar}
              onUploaded={(url) => update('avatar', url)}
              size="large"
              disabled={saving}
            />
            <div>
              <p className="font-semibold">Profile photo</p>
              <p className="text-muted-foreground mt-1 text-xs">
                JPEG, PNG, WEBP or AVIF · max 5 MB
              </p>
            </div>
          </div>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Basic information</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name">
                <Input
                  className={inputClass}
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  placeholder="Alex Morgan"
                />
              </Field>
              <Field label="Username">
                <Input
                  className={inputClass}
                  minLength={3}
                  maxLength={30}
                  value={form.username}
                  onChange={(event) => update('username', event.target.value)}
                  placeholder="alex_morgan"
                />
              </Field>
              <Field label="Email address">
                <Input
                  className={inputClass}
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  placeholder="alex@example.com"
                />
              </Field>
              <Field label="Phone number">
                <Input
                  className={inputClass}
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                  placeholder="+1 555 0100"
                />
              </Field>
              <Field
                label={
                  user ? 'Set a new password (optional)' : 'Initial password'
                }
              >
                <Input
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  required={!user}
                  minLength={8}
                  maxLength={128}
                  value={form.password}
                  onChange={(event) => update('password', event.target.value)}
                  placeholder={
                    user
                      ? 'Leave blank to keep current'
                      : 'At least 8 characters'
                  }
                />
              </Field>
              <Field label="Role">
                <select
                  className={`${inputClass} border-input w-full border px-3 text-sm`}
                  value={form.role}
                  onChange={(event) =>
                    update('role', event.target.value as Role)
                  }
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </Field>
              <Field label="Date of birth">
                <Input
                  className={inputClass}
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(event) =>
                    update('dateOfBirth', event.target.value)
                  }
                />
              </Field>
              <Field label="Gender">
                <select
                  className={`${inputClass} border-input w-full border px-3 text-sm`}
                  value={form.gender}
                  onChange={(event) => update('gender', event.target.value)}
                >
                  <option value="">Not specified</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </Field>
            </div>
            <Field label="Bio">
              <Textarea
                maxLength={500}
                value={form.bio}
                onChange={(event) => update('bio', event.target.value)}
                placeholder="A short profile description…"
              />
            </Field>
            {!form.email && !form.phone && (
              <p className="text-xs text-amber-700">
                Add at least an email address or phone number.
              </p>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Address</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Street">
                <Input
                  className={inputClass}
                  value={form.street}
                  onChange={(event) => update('street', event.target.value)}
                />
              </Field>
              <Field label="City">
                <Input
                  className={inputClass}
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                />
              </Field>
              <Field label="State / region">
                <Input
                  className={inputClass}
                  value={form.state}
                  onChange={(event) => update('state', event.target.value)}
                />
              </Field>
              <Field label="Country">
                <Input
                  className={inputClass}
                  value={form.country}
                  onChange={(event) => update('country', event.target.value)}
                />
              </Field>
              <Field label="Postal code">
                <Input
                  className={inputClass}
                  value={form.postalCode}
                  onChange={(event) => update('postalCode', event.target.value)}
                />
              </Field>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Social links</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  'website',
                  'facebook',
                  'instagram',
                  'linkedin',
                  'github',
                  'twitter',
                ] as const
              ).map((key) => (
                <Field key={key} label={key[0].toUpperCase() + key.slice(1)}>
                  <Input
                    className={inputClass}
                    type="url"
                    value={form[key]}
                    onChange={(event) => update(key, event.target.value)}
                    placeholder={`https://${key}.com/...`}
                  />
                </Field>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold">
              Account access and verification
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              <CheckField
                label="Account active"
                checked={form.isActive}
                onChange={(value) => update('isActive', value)}
              />
              <CheckField
                label="Verified profile"
                checked={form.isVerified}
                onChange={(value) => update('isVerified', value)}
              />
              <CheckField
                label="Email verified"
                checked={form.isEmailVerified}
                onChange={(value) => update('isEmailVerified', value)}
              />
              <CheckField
                label="Phone verified"
                checked={form.isPhoneVerified}
                onChange={(value) => update('isPhoneVerified', value)}
              />
              <CheckField
                label="Employee"
                checked={form.isEmployee}
                onChange={(value) => {
                  update('isEmployee', value);
                  if (!value) update('isEmployeeApproved', false);
                }}
              />
              <CheckField
                label="Employee approved"
                checked={form.isEmployeeApproved}
                disabled={!form.isEmployee}
                onChange={(value) => update('isEmployeeApproved', value)}
              />
            </div>
            {user && !user.isActive && form.isActive && (
              <p className="text-xs text-amber-700">
                Reactivating this account will allow the user to sign in again.
              </p>
            )}
          </section>

          {error && (
            <p
              role="alert"
              className="bg-destructive/10 text-destructive rounded-xl px-3 py-2 text-sm"
            >
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving || (!form.email.trim() && !form.phone.trim())}
            >
              {saving ? 'Saving…' : user ? 'Save changes' : 'Create user'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UserDetails({
  user,
  onClose,
  onEdit,
}: {
  user: Account;
  onClose: () => void;
  onEdit: () => void;
}) {
  const details = [
    ['Email', user.email],
    ['Phone', user.phone],
    ['Username', user.username],
    ['Role', user.role === 'admin' ? 'Administrator' : 'User'],
    ['Status', user.isActive ? 'Active' : 'Blocked'],
    ['Joined', formatDate(user.createdAt)],
    ['Last sign-in', formatDate(user.lastLogin)],
    ['Date of birth', formatDate(user.dateOfBirth)],
    ['Gender', user.gender?.replaceAll('-', ' ')],
    [
      'Address',
      [
        user.address?.street,
        user.address?.city,
        user.address?.state,
        user.address?.postalCode,
        user.address?.country,
      ]
        .filter(Boolean)
        .join(', '),
    ],
    [
      'Employee',
      user.isEmployee
        ? user.isEmployeeApproved
          ? 'Approved'
          : 'Pending approval'
        : 'No',
    ],
    [
      'Verification',
      [
        user.isVerified && 'Profile',
        user.isEmailVerified && 'Email',
        user.isPhoneVerified && 'Phone',
      ]
        .filter(Boolean)
        .join(', ') || 'None',
    ],
  ];
  function printUser() {
    const fields = details
      .map(
        ([label, value]) =>
          `<div><b>${safe(label)}</b><span>${safe(value || '—')}</span></div>`,
      )
      .join('');
    printDocument(
      `${user.name} — User details`,
      `<h1>${safe(user.name)}</h1><p class="sub">Account details · ${safe(user._id)}</p><div class="details">${fields}</div>${user.bio ? `<h2>Bio</h2><p>${safe(user.bio)}</p>` : ''}`,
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
          <DialogTitle className="sr-only">User details</DialogTitle>
          <DialogDescription className="sr-only">
            Account information for {user.name}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 border-b pr-7 pb-5 sm:flex-row sm:items-center">
          <Avatar className="ring-border size-16 ring-1">
            {user.avatar && <AvatarImage src={user.avatar} alt="" />}
            <AvatarFallback className="text-lg">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold">{user.name}</h2>
            <p className="text-muted-foreground mt-1 truncate text-sm">
              {user.email || user.phone || user.username || user._id}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                {user.role === 'admin' ? 'Administrator' : 'User'}
              </Badge>
              <Badge variant={user.isActive ? 'outline' : 'destructive'}>
                {user.isActive ? 'Active' : 'Blocked'}
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={printUser}>
              <Printer />
              Print
            </Button>
            <Button size="sm" onClick={onEdit}>
              Edit
            </Button>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="bg-muted/15 rounded-xl border p-3">
              <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                {label}
              </p>
              <p className="mt-1 text-sm font-medium break-words">
                {value || '—'}
              </p>
            </div>
          ))}
        </div>
        {user.bio && (
          <div className="rounded-xl border p-3">
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Bio
            </p>
            <p className="mt-1 text-sm whitespace-pre-wrap">{user.bio}</p>
          </div>
        )}
        {user.socialLinks && (
          <div className="rounded-xl border p-3">
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Social links
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(user.socialLinks)
                .filter(([, value]) => value)
                .map(([key, value]) => {
                  let safeHref = '#';
                  try {
                    const parsed = new URL(String(value));
                    if (
                      parsed.protocol === 'https:' ||
                      parsed.protocol === 'http:'
                    )
                      safeHref = parsed.toString();
                  } catch {}
                  return (
                    <a
                      key={key}
                      href={safeHref}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-muted text-primary rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize hover:underline"
                    >
                      {key}
                    </a>
                  );
                })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatusPill({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-destructive/10 text-destructive'}`}
    >
      <span
        className={`size-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-destructive'}`}
      />
      {active ? 'Active' : 'Blocked'}
    </span>
  );
}

export default function UserManager() {
  const [users, setUsers] = React.useState<Account[]>([]);
  const [summary, setSummary] = React.useState<Summary>(emptySummary);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [role, setRole] = React.useState('all');
  const [status, setStatus] = React.useState('all');
  const [employee, setEmployee] = React.useState('all');
  const [loading, setLoading] = React.useState(true);
  const [printing, setPrinting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [editor, setEditor] = React.useState<{ user?: Account } | null>(null);
  const [selected, setSelected] = React.useState<Account | null>(null);
  const [pendingBlock, setPendingBlock] = React.useState<Account | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [adminId, setAdminId] = React.useState('');

  React.useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth', { cache: 'no-store', signal: controller.signal })
      .then((response) => response.json())
      .then((result) => {
        if (result.success && result.data?._id)
          setAdminId(String(result.data._id));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadUsers = React.useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        search: debouncedSearch,
        role,
        status,
        employee,
      });
      try {
        const response = await fetch(`/api/user?${params}`, {
          cache: 'no-store',
          signal,
        });
        const result = await readJson<ListResponse>(response);
        setUsers(result.data || []);
        setSummary(
          result.summary || {
            ...emptySummary,
            total: result.pagination?.total || 0,
          },
        );
        setTotalPages(Math.max(1, result.pagination?.totalPages || 1));
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === 'AbortError')
          return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load users.',
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, debouncedSearch, role, status, employee],
  );

  React.useEffect(() => {
    const controller = new AbortController();
    void loadUsers(controller.signal);
    return () => controller.abort();
  }, [loadUsers]);

  async function saveUser(payload: Record<string, unknown>, id?: string) {
    const response = id
      ? await fetch(`/api/user/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    const result = await readJson<{
      success: boolean;
      message?: string;
      data?: Account;
    }>(response);
    toast.success(id ? 'User updated.' : 'User created.');
    setEditor(null);
    if (selected?._id === id && result.data) setSelected(result.data);
    await loadUsers();
  }

  async function quickUpdate(user: Account, payload: Record<string, unknown>) {
    setBusyId(user._id);
    try {
      const result = await readJson<{ data: Account }>(
        await fetch(`/api/user/${user._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
      );
      setUsers((current) =>
        current.map((item) => (item._id === user._id ? result.data : item)),
      );
      if (selected?._id === user._id) setSelected(result.data);
      toast.success('User updated.');
      await loadUsers();
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : 'Could not update user.',
      );
    } finally {
      setBusyId(null);
    }
  }

  async function openDetails(user: Account) {
    setSelected(user);
    try {
      const result = await readJson<{ data: Account }>(
        await fetch(`/api/user/${user._id}`, { cache: 'no-store' }),
      );
      setSelected(result.data);
    } catch (detailError) {
      toast.error(
        detailError instanceof Error
          ? detailError.message
          : 'Could not load user details.',
      );
    }
  }

  async function fastAvatarUpdate(user: Account, url: string) {
    const response = await fetch(`/api/user/${user._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatar: url }),
    });
    const result = await readJson<{ data: Account }>(response);
    setUsers((current) =>
      current.map((item) => (item._id === user._id ? result.data : item)),
    );
    if (selected?._id === user._id) setSelected(result.data);
    toast.success('Profile photo updated.');
  }

  async function printAllUsers() {
    setPrinting(true);
    const printWindow = window.open('', '_blank', 'width=1200,height=850');
    if (!printWindow) {
      setPrinting(false);
      toast.error('Allow pop-ups to open the print view.');
      return;
    }
    try {
      const all: Account[] = [];
      let currentPage = 1;
      let lastPage = 1;
      do {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
          search: search.trim(),
          role,
          status,
          employee,
        });
        const result = await readJson<ListResponse>(
          await fetch(`/api/user?${params}`, { cache: 'no-store' }),
        );
        all.push(...(result.data || []));
        lastPage = result.pagination?.totalPages || 1;
        currentPage += 1;
      } while (currentPage <= lastPage);

      const rows = all
        .map(
          (user) =>
            `<tr><td>${safe(user.name)}${user.username ? `<small>@${safe(user.username)}</small>` : ''}</td><td>${safe(user.email || '—')}<small>${safe(user.phone || '')}</small></td><td>${safe(user.role === 'admin' ? 'Administrator' : 'User')}</td><td>${user.isActive ? 'Active' : 'Blocked'}</td><td>${user.isEmployee ? (user.isEmployeeApproved ? 'Employee · approved' : 'Employee · pending') : '—'}</td><td>${safe(formatDate(user.createdAt))}</td></tr>`,
        )
        .join('');
      printWindow.document.open();
      printWindow.document.write(
        `<!doctype html><html><head><title>User directory</title><meta charset="utf-8"><style>*{box-sizing:border-box}body{font:13px Arial,sans-serif;color:#172033;margin:28px}h1{font-size:24px;margin:0 0 6px}.sub{margin:0 0 20px;color:#64748b}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:9px 8px;border-bottom:1px solid #e2e8f0;vertical-align:top}th{background:#f1f5f9;font-size:10px;text-transform:uppercase}td small{display:block;color:#64748b;margin-top:3px}@media print{body{margin:12mm}thead{display:table-header-group}tr{break-inside:avoid}}</style></head><body><h1>User directory</h1><p class="sub">${all.length} users · Generated ${safe(new Date().toLocaleString())}</p><table><thead><tr><th>Name</th><th>Contact</th><th>Role</th><th>Status</th><th>Employee</th><th>Joined</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`,
      );
      printWindow.document.close();
    } catch (printError) {
      printWindow.close();
      toast.error(
        printError instanceof Error
          ? printError.message
          : 'Could not prepare the print view.',
      );
    } finally {
      setPrinting(false);
    }
  }

  const startIndex = summary.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(page * PAGE_SIZE, summary.total);

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="bg-card text-muted-foreground mb-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
            <Users className="text-primary size-3.5" />
            Account directory
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Users
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage accounts, access, and profile information.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <Button
            variant="outline"
            onClick={() => void printAllUsers()}
            disabled={printing}
            className="h-10 gap-2"
          >
            <Printer className="size-4" />
            {printing ? (
              'Preparing…'
            ) : (
              <>
                <span className="hidden sm:inline">Print all</span>
                <span className="sm:hidden">Print</span>
              </>
            )}
          </Button>
          <Button onClick={() => setEditor({})} className="h-10 gap-2">
            <Plus className="size-4" />
            Create user
          </Button>
        </div>
      </div>

      <section
        aria-label="User account summary"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <SummaryCard
          label="All accounts"
          value={summary.total}
          icon={Users}
          tone="violet"
        />
        <SummaryCard
          label="Active"
          value={summary.active}
          icon={Activity}
          tone="green"
        />
        <SummaryCard
          label="Blocked"
          value={summary.blocked}
          icon={Ban}
          tone="rose"
        />
        <SummaryCard
          label="Administrators"
          value={summary.admins}
          icon={ShieldCheck}
          tone="blue"
        />
      </section>

      <Card className="border-border/70 overflow-hidden shadow-sm">
        <div className="space-y-3 border-b p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                aria-label="Search users"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, phone, username…"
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
            <div className="grid grid-cols-3 gap-2 lg:flex">
              <FilterSelect
                label="Role"
                value={role}
                onChange={(value) => {
                  setRole(value);
                  setPage(1);
                }}
                options={[
                  ['all', 'All roles'],
                  ['user', 'Users'],
                  ['admin', 'Admins'],
                ]}
              />
              <FilterSelect
                label="Status"
                value={status}
                onChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
                options={[
                  ['all', 'All status'],
                  ['active', 'Active'],
                  ['blocked', 'Blocked'],
                ]}
              />
              <FilterSelect
                label="Employee"
                value={employee}
                onChange={(value) => {
                  setEmployee(value);
                  setPage(1);
                }}
                options={[
                  ['all', 'All team'],
                  ['true', 'Employees'],
                  ['false', 'Non-employees'],
                ]}
              />
            </div>
          </div>
          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="size-3.5" />
              {summary.total.toLocaleString()} matching accounts
            </span>
            <span>Up to {PAGE_SIZE} accounts per page</span>
          </div>
        </div>

        {error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-destructive text-sm">{error}</p>
            <Button variant="outline" onClick={() => void loadUsers()}>
              <RefreshCw className="size-4" />
              Try again
            </Button>
          </div>
        ) : loading ? (
          <UserSkeleton />
        ) : users.length === 0 ? (
          <EmptyUsers
            searching={Boolean(
              search ||
              role !== 'all' ||
              status !== 'all' ||
              employee !== 'all',
            )}
            onCreate={() => setEditor({})}
          />
        ) : (
          <>
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-sm">
                  <thead>
                    <tr className="bg-muted/30 text-muted-foreground border-b text-left text-[11px] tracking-wide uppercase">
                      <th className="px-5 py-3 font-semibold">User</th>
                      <th className="px-4 py-3 font-semibold">Contact</th>
                      <th className="px-4 py-3 font-semibold">Role</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Joined</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {users.map((user) => (
                      <tr
                        key={user._id}
                        className="group hover:bg-muted/25 transition"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <AvatarControl
                              name={user.name}
                              avatar={user.avatar}
                              onUploaded={(url) => fastAvatarUpdate(user, url)}
                              disabled={busyId === user._id}
                            />
                            <button
                              type="button"
                              onClick={() => void openDetails(user)}
                              className="min-w-0 text-left"
                            >
                              <span className="hover:text-primary block max-w-56 truncate font-semibold">
                                {user.name}
                              </span>
                              <span className="text-muted-foreground mt-0.5 block max-w-56 truncate text-xs">
                                {user.username ? `@${user.username}` : user._id}
                              </span>
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="max-w-56 truncate">
                            {user.email || '—'}
                          </p>
                          <p className="text-muted-foreground mt-0.5 text-xs">
                            {user.phone || 'No phone'}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Change ${user.name}'s role`}
                            value={user.role}
                            disabled={
                              busyId === user._id ||
                              !user.isActive ||
                              user._id === adminId
                            }
                            onChange={(event) =>
                              void quickUpdate(user, {
                                role: event.target.value,
                              })
                            }
                            className="bg-background h-8 rounded-lg border px-2 text-xs font-medium disabled:opacity-60"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            disabled={
                              busyId === user._id || user._id === adminId
                            }
                            onClick={() => setPendingBlock(user)}
                            title={
                              user._id === adminId
                                ? 'You cannot block your own account'
                                : 'Change account access'
                            }
                            className="disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <StatusPill active={user.isActive} />
                          </button>
                        </td>
                        <td className="text-muted-foreground px-4 py-3">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`View ${user.name}`}
                              onClick={() => void openDetails(user)}
                            >
                              <Eye className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Edit ${user.name}`}
                              onClick={() => setEditor({ user })}
                            >
                              <Pencil className="size-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="divide-y md:hidden">
              {users.map((user) => (
                <article key={user._id} className="space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <AvatarControl
                      name={user.name}
                      avatar={user.avatar}
                      onUploaded={(url) => fastAvatarUpdate(user, url)}
                      disabled={busyId === user._id}
                    />
                    <button
                      type="button"
                      onClick={() => void openDetails(user)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block truncate font-semibold">
                        {user.name}
                      </span>
                      <span className="text-muted-foreground block truncate text-xs">
                        {user.email || user.phone || user.username || user._id}
                      </span>
                    </button>
                    <StatusPill active={user.isActive} />
                  </div>
                  <div className="bg-muted/30 flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Change ${user.name}'s role`}
                        value={user.role}
                        disabled={
                          busyId === user._id ||
                          !user.isActive ||
                          user._id === adminId
                        }
                        onChange={(event) =>
                          void quickUpdate(user, { role: event.target.value })
                        }
                        className="bg-background h-8 rounded-lg border px-2 text-xs"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                      <span className="text-muted-foreground text-xs">
                        Joined {formatDate(user.createdAt)}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View ${user.name}`}
                        onClick={() => void openDetails(user)}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${user.name}`}
                        onClick={() => setEditor({ user })}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={busyId === user._id || user._id === adminId}
                        aria-label={
                          user.isActive
                            ? `Block ${user.name}`
                            : `Unblock ${user.name}`
                        }
                        onClick={() => setPendingBlock(user)}
                      >
                        <Ban
                          className={`size-4 ${user.isActive ? '' : 'text-emerald-600'}`}
                        />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-muted-foreground text-xs">
                Showing{' '}
                <span className="text-foreground font-semibold">
                  {startIndex}–{endIndex}
                </span>{' '}
                of{' '}
                <span className="text-foreground font-semibold">
                  {summary.total}
                </span>{' '}
                users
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

      {editor && (
        <UserEditor
          key={editor.user?._id || 'create-user'}
          user={editor.user}
          onClose={() => setEditor(null)}
          onSave={saveUser}
        />
      )}
      {selected && (
        <UserDetails
          user={selected}
          onClose={() => setSelected(null)}
          onEdit={() => {
            setEditor({ user: selected });
            setSelected(null);
          }}
        />
      )}
      <AlertDialog
        open={Boolean(pendingBlock)}
        onOpenChange={(open) => {
          if (!open) setPendingBlock(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingBlock?.isActive
                ? 'Block this account?'
                : 'Restore this account?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingBlock?.isActive
                ? `${pendingBlock.name} will be signed out and won't be able to sign in until access is restored.`
                : `${pendingBlock?.name} will be able to sign in again.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                if (pendingBlock) {
                  const target = pendingBlock;
                  setPendingBlock(null);
                  void quickUpdate(target, { isActive: !target.isActive });
                }
              }}
              className={
                pendingBlock?.isActive
                  ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                  : ''
              }
            >
              {pendingBlock?.isActive ? 'Block account' : 'Restore access'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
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
  tone: 'violet' | 'green' | 'rose' | 'blue';
}) {
  const styles = {
    violet: 'bg-violet-500/10 text-violet-600',
    green: 'bg-emerald-500/10 text-emerald-600',
    rose: 'bg-rose-500/10 text-rose-600',
    blue: 'bg-sky-500/10 text-sky-600',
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

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="relative min-w-0">
      <span className="sr-only">Filter by {label.toLowerCase()}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-input bg-background h-10 w-full appearance-none rounded-xl border pr-8 pl-3 text-xs font-medium sm:w-auto sm:min-w-28 sm:text-sm"
      >
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown className="text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2" />
    </label>
  );
}

function UserSkeleton() {
  return (
    <div className="space-y-3 p-4 sm:p-5">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="bg-muted size-10 animate-pulse rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="bg-muted h-3 w-1/3 animate-pulse rounded" />
            <div className="bg-muted h-2.5 w-1/2 animate-pulse rounded" />
          </div>
          <div className="bg-muted h-7 w-16 animate-pulse rounded-full" />
        </div>
      ))}
    </div>
  );
}

function EmptyUsers({
  searching,
  onCreate,
}: {
  searching: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
      <div className="bg-muted mb-4 flex size-12 items-center justify-center rounded-2xl">
        <Users className="text-muted-foreground size-6" />
      </div>
      <h2 className="font-semibold">
        {searching ? 'No matching users' : 'No users yet'}
      </h2>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm">
        {searching
          ? 'Try another search or adjust your filters.'
          : 'Create a user account to get started.'}
      </p>
      {searching ? (
        <p className="text-primary mt-3 text-xs">
          Update the search or filters above
        </p>
      ) : (
        <Button className="mt-4" onClick={onCreate}>
          <UserPlus className="size-4" />
          Create user
        </Button>
      )}
    </div>
  );
}

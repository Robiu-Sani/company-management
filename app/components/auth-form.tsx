'use client';

import { useContext, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { ContextData } from '@/app/default/context';

type AuthMode = 'login' | 'signup';

type AuthResponse = {
  success?: boolean;
  message?: string;
  data?: Record<string, unknown> & { role?: 'user' | 'admin' };
};

const inputClassName =
  'w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100';

async function readResponse(response: Response): Promise<AuthResponse> {
  return response.json().catch(() => ({}));
}

function safeNextPath(): string | null {
  const next = new URLSearchParams(window.location.search).get('next');
  return next?.startsWith('/') && !next.startsWith('//') ? next : null;
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const isSignup = mode === 'signup';
  const router = useRouter();
  const context = useContext(ContextData);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (isSignup && !email.trim() && !phone.trim()) {
      setError('Add an email address or phone number to create your account.');
      return;
    }

    if (isSignup && password !== confirmPassword) {
      setError('Those passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isSignup) {
        const registerResponse = await fetch('/api/user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email: email.trim() || undefined,
            phone: phone.trim() || undefined,
            password,
            role: 'user',
          }),
        });
        const registration = await readResponse(registerResponse);

        if (!registerResponse.ok) {
          throw new Error(
            registration.message ||
              'We couldn’t create your account. Please try again.',
          );
        }
      }

      const identifier = isSignup ? email.trim() || phone.trim() : email.trim();
      const loginResponse = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const login = await readResponse(loginResponse);

      if (!loginResponse.ok || !login.data) {
        throw new Error(
          isSignup
            ? 'Your account was created. Please sign in to continue.'
            : login.message ||
                'Those sign-in details don’t look right. Try again.',
        );
      }

      context?.handleUser(login.data);
      const rolePath = login.data.role === 'admin' ? '/dashboard' : '/profile';
      router.replace(safeNextPath() || rolePath);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-36 -right-40 h-[440px] w-[440px] rounded-full bg-indigo-100/70 blur-[110px]" />
        <div className="absolute -bottom-48 -left-40 h-[480px] w-[480px] rounded-full bg-blue-100/60 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'linear-gradient(to bottom, black, transparent 90%)',
          }}
        />
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-150px)] max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:px-10">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur sm:text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
              <Sparkles size={13} />
            </span>
            {isSignup
              ? 'Your next chapter starts here'
              : 'Welcome back to WEBCRAFTR'}
          </div>

          <h1 className="text-4xl leading-[1.1] font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            {isSignup ? 'Make room for' : 'Good to see'}
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
              {isSignup ? 'your big ideas.' : 'you again.'}
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
            {isSignup
              ? 'Create an account to save the ideas, templates, and projects that move your business forward.'
              : 'Sign in to pick up where you left off and keep your next great website moving.'}
          </p>

          <div className="mt-8 hidden space-y-4 sm:block">
            {[
              'Thoughtfully crafted website templates',
              'A smoother way to plan your next project',
              'Your work, ready whenever inspiration strikes',
            ].map((benefit) => (
              <div
                key={benefit}
                className="flex items-center gap-3 text-sm font-medium text-slate-600"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check size={14} />
                </span>
                {benefit}
              </div>
            ))}
          </div>

          <div className="mt-10 hidden max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_70px_-35px_rgba(30,41,59,0.28)] sm:block">
            <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="ml-3 text-[11px] font-medium text-slate-400">
                your-next-big-idea.com
              </span>
            </div>
            <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 p-6 text-center">
              <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full border border-white/20" />
              <div className="absolute -bottom-24 -left-12 h-52 w-52 rounded-full border border-white/20" />
              <div className="relative">
                <span className="text-[10px] font-bold tracking-[0.2em] text-indigo-100 uppercase">
                  Make something memorable
                </span>
                <p className="mt-2 text-2xl font-black tracking-tight text-white">
                  Your vision. Our web.
                </p>
              </div>
              <span className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/30 bg-white/15 text-white backdrop-blur">
                <Sparkles size={17} />
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[480px]">
          <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-[0_30px_90px_-38px_rgba(30,41,59,0.28)] backdrop-blur sm:p-9">
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                {isSignup ? 'Create your account' : 'Sign in to your account'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {isSignup
                  ? 'Start exploring. Your account is created with a standard user role.'
                  : 'Enter your email and password to continue.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignup && (
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Full name
                  </span>
                  <span className="relative block">
                    <UserRound
                      className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                      size={18}
                      aria-hidden="true"
                    />
                    <input
                      autoComplete="name"
                      className={inputClassName}
                      maxLength={100}
                      minLength={2}
                      name="name"
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      required
                      value={name}
                    />
                  </span>
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  {isSignup
                    ? 'Email address (optional if you add a phone)'
                    : 'Email or phone number'}
                </span>
                <span className="relative block">
                  <Mail
                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                    size={18}
                    aria-hidden="true"
                  />
                  <input
                    autoComplete={isSignup ? 'email' : 'username'}
                    className={inputClassName}
                    name={isSignup ? 'email' : 'identifier'}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={
                      isSignup ? 'you@example.com' : 'you@example.com or phone'
                    }
                    required={!isSignup}
                    type={isSignup ? 'email' : 'text'}
                    value={email}
                  />
                </span>
              </label>

              {isSignup && (
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone number (optional if you add an email)
                  </span>
                  <span className="relative block">
                    <Phone
                      className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                      size={18}
                      aria-hidden="true"
                    />
                    <input
                      autoComplete="tel"
                      className={inputClassName}
                      name="phone"
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="+1 555 123 4567"
                      type="tel"
                      value={phone}
                    />
                  </span>
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </span>
                <span className="relative block">
                  <LockKeyhole
                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                    size={18}
                    aria-hidden="true"
                  />
                  <input
                    autoComplete={
                      isSignup ? 'new-password' : 'current-password'
                    }
                    className={`${inputClassName} pr-12`}
                    maxLength={128}
                    minLength={8}
                    name="password"
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                  />
                  <button
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    onClick={() => setShowPassword((visible) => !visible)}
                    type="button"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </label>

              {isSignup && (
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Confirm password
                  </span>
                  <span className="relative block">
                    <LockKeyhole
                      className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                      size={18}
                      aria-hidden="true"
                    />
                    <input
                      autoComplete="new-password"
                      className={inputClassName}
                      maxLength={128}
                      minLength={8}
                      name="confirmPassword"
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Enter your password again"
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                    />
                  </span>
                </label>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl hover:shadow-indigo-600/25 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting
                  ? isSignup
                    ? 'Creating your account…'
                    : 'Signing you in…'
                  : isSignup
                    ? 'Create account'
                    : 'Sign in'}
                {!isSubmitting && (
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              {isSignup ? 'Already have an account?' : 'New to WEBCRAFTR?'}{' '}
              <Link
                className="font-bold text-indigo-600 transition hover:text-indigo-700"
                href={isSignup ? '/login' : '/signup'}
              >
                {isSignup ? 'Sign in' : 'Create an account'}
              </Link>
            </p>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <ArrowUpRight size={12} />
            </span>
            {isSignup
              ? 'Free to join. Ready when you are.'
              : 'Your next great website is one idea away.'}
          </p>
        </div>
      </div>
    </section>
  );
}

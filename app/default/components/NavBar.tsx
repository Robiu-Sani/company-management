/* eslint-disable react-hooks/set-state-in-effect */

'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  ChevronDown,
  ChevronRight,
  Code2,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  PenIcon,
} from 'lucide-react';
import { ContextData } from '@/app/default/context';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import ThemeToggle from '@/app/components/theme-toggle';

const navigation = [
  { name: 'Home', href: '/', icon: Sparkles },
  { name: 'Templates', href: '/templates', icon: Layers3 },
  { name: 'Projects', href: '/projects', icon: FolderKanban },
  { name: 'Blog', href: '/blog', icon: PenIcon },
  { name: 'Pricing', href: '/priceing', icon: BadgeDollarSign },
  { name: 'Technologies', href: '/technologies', icon: Code2 },
  { name: 'Request a Website', href: '/request', icon: Globe2 },
];

type AuthUser = {
  name?: string;
  email?: string;
  avatar?: string;
  role?: 'user' | 'admin';
};

function AccountAvatar({
  user,
  size = 'normal',
}: {
  user: AuthUser;
  size?: 'normal' | 'large';
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const dimension = size === 'large' ? 48 : 40;
  const className = size === 'large' ? 'h-12 w-12' : 'h-10 w-10';

  useEffect(() => setImageFailed(false), [user.avatar]);

  return (
    <span
      className={`${className} relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white`}
    >
      {user.avatar && !imageFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatar}
          alt=""
          width={dimension}
          height={dimension}
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Image
          src="/app-logo.png"
          alt=""
          width={dimension}
          height={dimension}
          className="h-full w-full bg-white object-contain"
        />
      )}
    </span>
  );
}

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useContext(ContextData);
  const user = (auth?.UserData || null) as AuthUser | null;
  const isAuthLoading = auth?.isLoading ?? true;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountMenu, setAccountMenu] = useState<'desktop' | 'mobile' | null>(
    null,
  );
  const [logoutDialog, setLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const desktopAccountRef = useRef<HTMLDivElement>(null);
  const mobileAccountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenu(false);
    setAccountMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (mobileMenu) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenu]);

  useEffect(() => {
    if (!accountMenu) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (
        desktopAccountRef.current?.contains(target) ||
        mobileAccountRef.current?.contains(target)
      ) {
        return;
      }
      setAccountMenu(null);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountMenu(null);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [accountMenu]);

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(`${href}/`);

  const accountHref = user?.role === 'admin' ? '/dashboard' : '/profile';
  const accountLabel =
    user?.role === 'admin' ? 'Admin dashboard' : 'My profile';

  function openLogoutDialog() {
    setAccountMenu(null);
    setLogoutError('');
    setLogoutDialog(true);
  }

  async function confirmLogout() {
    setIsLoggingOut(true);
    setLogoutError('');

    try {
      const response = await fetch('/api/auth', { method: 'DELETE' });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || 'Could not sign out. Please try again.',
        );
      }

      auth?.handleUser(null);
      setLogoutDialog(false);
      setMobileMenu(false);
      router.replace('/');
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Could not sign out. Please try again.',
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  const accountMenuContent = user ? (
    <>
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4">
        <AccountAvatar user={user} size="large" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">
            {user.name || 'Your account'}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {user.email || (user.role === 'admin' ? 'Administrator' : 'Member')}
          </p>
        </div>
      </div>
      <Link
        href={accountHref}
        onClick={() => setAccountMenu(null)}
        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
      >
        {user.role === 'admin' ? (
          <LayoutDashboard size={17} />
        ) : (
          <UserRound size={17} />
        )}
        {accountLabel}
        <ArrowUpRight className="ml-auto text-slate-400" size={15} />
      </Link>
      <div className="border-t border-slate-100 p-2">
        <button
          type="button"
          onClick={openLogoutDialog}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
        >
          <LogOut size={17} />
          Log out
        </button>
      </div>
    </>
  ) : null;

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/85 backdrop-blur-2xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="group flex shrink-0 items-center rounded-md border border-indigo-100/80 bg-white/85 p-1.5 shadow-sm shadow-indigo-500/10 transition hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            aria-label="WEBCRAFTR Home"
          >
            <Image
              src="/logo.png"
              alt="WEBCRAFTR"
              width={180}
              height={52}
              priority
              className="h-9 w-auto rounded-md object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 ${
                    active
                      ? 'bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 text-indigo-700 shadow-sm shadow-indigo-500/10 dark:from-indigo-950/60 dark:via-blue-950/50 dark:to-cyan-950/40 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-indigo-50/60 hover:text-indigo-700'
                  }`}
                >
                  {item.name}
                  <span aria-hidden="true" className={`absolute inset-x-4 bottom-1 h-0.5 origin-left rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-transform duration-300 ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <ThemeToggle />
            {user ? (
              <div ref={desktopAccountRef} className="relative">
                <button
                  type="button"
                  aria-label={`Open ${user.name || 'your'} account menu`}
                  aria-controls="desktop-account-menu"
                  aria-expanded={accountMenu === 'desktop'}
                  onClick={() =>
                    setAccountMenu((open) =>
                      open === 'desktop' ? null : 'desktop',
                    )
                  }
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/50"
                >
                  <AccountAvatar user={user} />
                  <ChevronDown
                    size={15}
                    className={`transition-transform ${accountMenu === 'desktop' ? 'rotate-180' : ''}`}
                  />
                </button>
                {accountMenu === 'desktop' && (
                  <div
                    id="desktop-account-menu"
                    className="absolute top-[calc(100%+12px)] right-0 z-[70] w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10"
                  >
                    {accountMenuContent}
                  </div>
                )}
              </div>
            ) : !isAuthLoading ? (
              <>
                <Link
                  href="/login"
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${pathname === '/login' ? 'text-blue-700' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-700'}`}
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="brand-button group flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(79,70,229,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:via-blue-700 hover:to-cyan-600 hover:shadow-[0_12px_30px_rgba(79,70,229,0.34)]"
                >
                  Get Started
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu((open) => !open)}
            aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenu}
            aria-controls="mobile-navigation"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 lg:hidden"
          >
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-sm transition-all duration-300 lg:hidden ${mobileMenu ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0'}`}
        onClick={() => setMobileMenu(false)}
        aria-hidden={!mobileMenu}
      >
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={`absolute top-[76px] right-0 flex max-h-[calc(100dvh-76px)] w-full max-w-[420px] flex-col overflow-y-auto rounded-b-3xl border border-slate-100 bg-white p-5 shadow-2xl transition-transform duration-300 sm:p-7 ${mobileMenu ? 'translate-y-0' : '-translate-y-4'}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
                Navigation
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                Explore Webcraftr
              </h2>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Sparkles size={20} />
            </div>
          </div>

          <nav
            className="flex flex-col gap-2"
            aria-label="Mobile main navigation"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`group flex items-center justify-between rounded-2xl border p-4 transition-all duration-200 ${active ? 'border-indigo-200 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 text-indigo-700 shadow-md shadow-indigo-500/10 dark:border-indigo-400/30 dark:from-indigo-950/60 dark:via-blue-950/50 dark:to-cyan-950/40 dark:text-indigo-300' : 'border-transparent bg-slate-50 text-slate-700 hover:border-indigo-100 hover:bg-white'}`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${active ? 'bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25' : 'bg-white text-slate-500 shadow-sm group-hover:scale-105 group-hover:text-indigo-600'}`}
                    >
                      <Icon size={19} />
                    </span>
                    <span className="text-sm font-semibold">{item.name}</span>
                  </span>
                  <ChevronRight
                    size={18}
                    className={active ? 'text-indigo-600' : 'text-slate-400'}
                  />
                </Link>
              );
            })}
          </nav>

          {user ? (
            <div ref={mobileAccountRef} className="relative mt-5">
              <button
                type="button"
                aria-controls="mobile-account-menu"
                aria-expanded={accountMenu === 'mobile'}
                onClick={() =>
                  setAccountMenu((open) =>
                    open === 'mobile' ? null : 'mobile',
                  )
                }
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm"
              >
                <AccountAvatar user={user} />
                <span className="flex-1 text-sm font-bold text-slate-800">
                  Account
                </span>
                <ChevronDown
                  size={17}
                  className={`text-slate-400 transition-transform ${accountMenu === 'mobile' ? 'rotate-180' : ''}`}
                />
              </button>
              {accountMenu === 'mobile' && (
                <div
                  id="mobile-account-menu"
                  className="absolute top-[calc(100%+8px)] right-0 left-0 z-[70] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
                >
                  {accountMenuContent}
                </div>
              )}
            </div>
          ) : !isAuthLoading ? (
            <div className="mt-7 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="brand-button flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:via-blue-700 hover:to-cyan-600 hover:shadow-xl hover:shadow-indigo-500/35"
              >
                Get Started <ArrowRight size={16} />
              </Link>
            </div>
          ) : null}

          <div className="mt-7 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">WEBCRAFTR</p>
                <p className="mt-1 text-xs text-slate-500">
                  Your Vision. Our Web.
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                Build Your Vision
              </span>
            </div>
            <div className="mt-5 flex justify-center">
              <ThemeToggle />
            </div>
            <p className="mt-4 text-center text-[11px] text-slate-400">
              Powered by CODE BIRUNI
            </p>
          </div>
        </div>
      </div>

      <AlertDialog open={logoutDialog} onOpenChange={setLogoutDialog}>
        <AlertDialogContent
          size="sm"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        >
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-rose-50 text-rose-600">
              <ShieldCheck />
            </AlertDialogMedia>
            <AlertDialogTitle className="text-lg font-extrabold text-slate-900">
              Log out of WEBCRAFTR?
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-6 text-slate-500">
              You`thll be signed out of this account on this device. You can log
              back in any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {logoutError && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {logoutError}
            </p>
          )}
          <AlertDialogFooter className="mt-2 border-slate-100 bg-slate-50/80">
            <AlertDialogCancel disabled={isLoggingOut} className="rounded-lg">
              Stay signed in
            </AlertDialogCancel>
            <Button
              type="button"
              onClick={confirmLogout}
              disabled={isLoggingOut}
              className="rounded-lg bg-rose-600 text-white hover:bg-rose-700"
            >
              <LogOut size={16} />
              {isLoggingOut ? 'Logging out...' : 'Yes, log out'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

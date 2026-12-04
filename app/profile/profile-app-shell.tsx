'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Bookmark,
  BriefcaseBusiness,
  House,
  MessageCircle,
  PenLine,
  Smartphone,
  Sun,
  Moon,
  UserRound,
  UsersRound,
} from 'lucide-react';

const baseItems = [
  { label: 'Profile', short: 'Home', href: '/profile', icon: House },
  { label: 'Own profile', short: 'Account', href: '/profile/own-profile', icon: UserRound },
  { label: 'Saved blogs', short: 'Saved', href: '/profile/saved-blogs', icon: Bookmark },
  { label: 'Write a blog', short: 'Write', href: '/profile/write-blog', icon: PenLine },
  { label: 'Messages', short: 'Messages', href: '/profile/messages', icon: MessageCircle },
];

export function ProfileAppShell({ children, isEmployee = false }: { children: ReactNode; isEmployee?: boolean }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let enabled = false;
    try {
      enabled = window.localStorage.getItem('webcraftr-theme') === 'dark';
    } catch {
      // Keep the default light theme if browser storage is unavailable.
    }
    setDark(enabled);
    document.documentElement.classList.toggle('dark', enabled);
  }, []);
  const items = isEmployee
    ? [baseItems[0], { label: 'Work', short: 'Work', href: '/work', icon: BriefcaseBusiness }, { label: 'Lead data', short: 'Leads', href: '/lead-data', icon: UsersRound }, ...baseItems.slice(1)]
    : baseItems;

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('webcraftr-theme', next ? 'dark' : 'light');
    } catch {
      // The visible theme still changes for this session.
    }
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/profile" className="text-lg font-black tracking-tight">
            WEB<span className="text-indigo-600">CRAFTR</span>
            <span className="ml-2 text-xs font-medium text-slate-400">MEMBER SPACE</span>
          </Link>
          <nav aria-label="Profile navigation" className="hidden items-center gap-1 xl:flex">
            {items.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition ${pathname === href ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}`}
              >
                <Icon className="size-4" />{label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 xl:ml-0">
            <button type="button" onClick={toggleTheme} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className="grid size-10 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <button type="button" onClick={() => window.dispatchEvent(new Event('webcraftr:pwa-install'))} aria-label="Install mobile app" title="Install mobile app" className="grid size-10 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <Smartphone className="size-4" />
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-7xl pb-24 md:pb-8">
        {children}
      </main>
      <nav
        aria-label="Profile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 xl:hidden"
      >
        <div className={`mx-auto grid max-w-lg ${isEmployee ? 'grid-cols-7' : 'grid-cols-5'}`}>
          {items.map(({ label, short, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-semibold ${active ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'}`}
              >
                <span className={`grid size-8 place-items-center rounded-xl ${active ? 'bg-indigo-50' : ''}`}>
                  <Icon className="size-[18px]" />
                </span>
                <span className="truncate">{short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

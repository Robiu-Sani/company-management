import type { ReactNode } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { BriefcaseBusiness, House, MessageCircle } from 'lucide-react';
import { AUTH_COOKIE_NAME, verifyToken } from '@/app/utils/auth';
import User from '@/app/models/user';

const links = [
  { label: 'My work', href: '/work', icon: BriefcaseBusiness },
  { label: 'Profile', href: '/profile', icon: House },
  { label: 'Messages', href: '/profile/messages', icon: MessageCircle },
];

export default async function WorkLayout({ children }: { children: ReactNode }) {
  const accessToken = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const auth = accessToken ? await verifyToken(accessToken) : null;
  if (!auth) redirect('/login');
  if (auth.role !== 'user') redirect('/dashboard');

  const employee = await User.findById(auth.sub)
    .select('isEmployee isEmployeeApproved')
    .lean();
  if (!employee?.isEmployee || !employee.isEmployeeApproved) redirect('/profile');

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/work" className="flex items-center gap-2 font-black tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white"><BriefcaseBusiness className="size-5" /></span>
            Employee workspace
          </Link>
          <nav aria-label="Employee navigation" className="hidden items-center gap-2 sm:flex">
            {links.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700">
                <Icon className="size-4" />{label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-7xl pb-24 sm:pb-8">{children}</main>
      <nav aria-label="Employee bottom navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_rgba(15,23,42,0.08)] backdrop-blur sm:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-3">
          {links.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-600">
              <Icon className="size-[19px]" />{label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

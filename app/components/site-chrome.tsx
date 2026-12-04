'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import Footer from '@/app/default/components/Footer';
import NavBar from '@/app/default/components/NavBar';

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDashboard =
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/') ||
    pathname === '/profile' ||
    pathname.startsWith('/profile/') ||
    pathname === '/work' ||
    pathname === '/lead-data' ||
    pathname === '/messages';

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <NavBar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}

import React from 'react';
import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { AppSidebar } from '@/app/components/app-sidebar';
import { SiteHeader } from '@/app/components/site-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AUTH_COOKIE_NAME, verifyToken } from '@/app/utils/auth';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={<div className="bg-muted/20 min-h-dvh animate-pulse" />}
    >
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}

async function AuthenticatedDashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const accessToken = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const auth = accessToken ? await verifyToken(accessToken) : null;
  if (!auth) redirect('/login');
  if (auth.role !== 'admin') redirect('/profile');

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': '16.5rem',
          '--header-height': '3.75rem',
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset className="min-w-0">
        <SiteHeader />
        <main className="bg-muted/25 min-w-0 flex-1 pb-24 md:pb-0">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

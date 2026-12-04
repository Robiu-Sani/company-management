'use client';

import * as React from 'react';
import { Clock3, Moon, Smartphone, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardNotificationBell } from '@/components/dashboard-notification-bell';

const PWA_INSTALL_EVENT = 'webcraftr:pwa-install';

export function SiteHeader() {
  const [dark, setDark] = React.useState(false);
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    let isDark = false;
    try {
      isDark = window.localStorage.getItem('webcraftr-theme') === 'dark';
    } catch {
      // Keep the light theme if browser storage is unavailable.
    }
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  React.useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('webcraftr-theme', next ? 'dark' : 'light');
    } catch {
      // The current page still changes theme if storage is unavailable.
    }
  };

  return (
    <header className="bg-background/95 sticky top-0 z-30 mx-2 mt-2 flex h-(--header-height) shrink-0 items-center rounded-md border shadow-sm backdrop-blur">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <div className="flex min-w-0 flex-col justify-center">
          <span className="text-sm font-medium">
            {now
              ? new Intl.DateTimeFormat('en', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  timeZone: 'Asia/Dhaka',
                }).format(now)
              : 'Your workspace'}
          </span>
          <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
            <Clock3 className="size-3" />
            {now
              ? new Intl.DateTimeFormat('en', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  timeZone: 'Asia/Dhaka',
                  timeZoneName: 'short',
                }).format(now)
              : 'Dhaka time'}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <DashboardNotificationBell />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Install WEBCRAFTR app"
            title="Install app"
            onClick={() => window.dispatchEvent(new Event(PWA_INSTALL_EVENT))}
          >
            <Smartphone className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            aria-pressed={dark}
            onClick={toggleTheme}
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}

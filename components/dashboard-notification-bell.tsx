'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Bell,
  FileText,
  Globe2,
  Newspaper,
  UserRoundCheck,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

type Notification = {
  _id: string;
  type: 'employee_application' | 'website_request' | 'blog_approval';
  title: string;
  message: string;
  href: string;
  createdAt: string;
  readAt?: string | null;
};

type NotificationResponse = {
  success: boolean;
  data?: Notification[];
  unread?: number;
};

const notificationIcons = {
  employee_application: UserRoundCheck,
  website_request: Globe2,
  blog_approval: Newspaper,
};

function timeAgo(value: string) {
  const elapsedSeconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 1000),
  );
  if (elapsedSeconds < 60) return 'Just now';
  if (elapsedSeconds < 3600) return `${Math.floor(elapsedSeconds / 60)}m ago`;
  if (elapsedSeconds < 86400)
    return `${Math.floor(elapsedSeconds / 3600)}h ago`;
  const elapsedDays = Math.floor(elapsedSeconds / 86400);
  return elapsedDays === 1 ? 'Yesterday' : `${elapsedDays}d ago`;
}

export function DashboardNotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [unread, setUnread] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [updating, setUpdating] = React.useState(false);
  const knownIds = React.useRef<Set<string> | null>(null);

  const loadNotifications = React.useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch('/api/admin/notifications?limit=30', {
        cache: 'no-store',
        signal,
      });
      const result = (await response.json()) as NotificationResponse;
      if (!response.ok || !result.success) return;
      const nextNotifications = result.data || [];
      if (knownIds.current) {
        const newItems = nextNotifications.filter(
          (item) => !item.readAt && !knownIds.current?.has(item._id),
        );
        newItems
          .slice(0, 3)
          .forEach((item) => toast(item.title, { description: item.message }));
      }
      knownIds.current = new Set(nextNotifications.map((item) => item._id));
      setNotifications(nextNotifications);
      setUnread(result.unread || 0);
    } catch {
      // Keep the last notification state if the network is temporarily unavailable.
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadNotifications(controller.signal);
    const interval = window.setInterval(() => void loadNotifications(), 20_000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [loadNotifications]);

  React.useEffect(() => {
    if (open) void loadNotifications();
  }, [open, loadNotifications]);

  async function markRead(ids?: string[]) {
    const markAll = !ids;
    const updatedIds =
      ids ||
      notifications.filter((item) => !item.readAt).map((item) => item._id);
    if (updatedIds.length === 0) return;
    setUpdating(true);
    setNotifications((current) =>
      current.map((item) =>
        updatedIds.includes(item._id)
          ? { ...item, readAt: new Date().toISOString() }
          : item,
      ),
    );
    setUnread((current) => Math.max(0, current - updatedIds.length));
    try {
      const response = await fetch('/api/admin/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(markAll ? { markAll: true } : { ids: updatedIds }),
      });
      if (!response.ok) throw new Error('Could not update notifications.');
      await loadNotifications();
    } catch {
      await loadNotifications();
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              unread ? `Notifications, ${unread} unread` : 'Notifications'
            }
            className="relative"
          />
        }
      >
        <Bell className="size-4" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="ring-background absolute top-1 right-1 flex min-w-4 translate-x-1/4 -translate-y-1/4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] leading-4 font-bold text-white ring-2"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-[min(25rem,calc(100vw-1.5rem))] overflow-hidden p-0"
      >
        <PopoverHeader className="bg-muted/20 flex-row items-start justify-between gap-3 border-b px-4 py-3.5">
          <div className="min-w-0">
            <PopoverTitle className="text-base">Notifications</PopoverTitle>
            <PopoverDescription className="mt-0.5 text-xs">
              Requests and approvals for your workspace
            </PopoverDescription>
          </div>
          {unread > 0 && (
            <Button
              variant="ghost"
              size="xs"
              disabled={updating}
              onClick={() => void markRead()}
              className="shrink-0 text-xs"
            >
              Mark all read
            </Button>
          )}
        </PopoverHeader>
        <div className="max-h-[min(65vh,30rem)] overflow-y-auto">
          {loading && notifications.length === 0 ? (
            <div className="space-y-3 p-4">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex gap-3">
                  <div className="bg-muted size-9 animate-pulse rounded-xl" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="bg-muted h-3 w-2/3 animate-pulse rounded" />
                    <div className="bg-muted h-2.5 w-full animate-pulse rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <span className="bg-muted flex size-11 items-center justify-center rounded-2xl">
                <Bell className="text-muted-foreground size-5" />
              </span>
              <p className="mt-3 text-sm font-semibold">You’re all caught up</p>
              <p className="text-muted-foreground mt-1 text-xs">
                New employee applications, requests, and blog submissions will
                show here.
              </p>
            </div>
          ) : (
            notifications.map((notification) => {
              const Icon = notificationIcons[notification.type] || FileText;
              const isUnread = !notification.readAt;
              return (
                <Link
                  key={notification._id}
                  href={notification.href}
                  onClick={() => {
                    if (isUnread) void markRead([notification._id]);
                    setOpen(false);
                  }}
                  className={`hover:bg-muted/40 flex gap-3 border-b px-4 py-3.5 transition last:border-b-0 ${isUnread ? 'bg-primary/[0.035]' : ''}`}
                >
                  <span
                    className={`relative flex size-10 shrink-0 items-center justify-center rounded-xl ${notification.type === 'employee_application' ? 'bg-violet-500/10 text-violet-600' : notification.type === 'website_request' ? 'bg-sky-500/10 text-sky-600' : 'bg-amber-500/10 text-amber-700'}`}
                  >
                    <Icon className="size-[18px]" />
                    {isUnread && (
                      <span className="bg-primary ring-background absolute -top-0.5 -right-0.5 size-2 rounded-full ring-2" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {notification.title}
                      </span>
                      <span
                        className="text-muted-foreground shrink-0 text-[10px]"
                        title={new Date(
                          notification.createdAt,
                        ).toLocaleString()}
                      >
                        {timeAgo(notification.createdAt)}
                      </span>
                    </span>
                    <span className="text-muted-foreground mt-1 line-clamp-2 block text-xs leading-5">
                      {notification.message}
                    </span>
                  </span>
                </Link>
              );
            })
          )}
        </div>
        <div className="bg-muted/15 text-muted-foreground border-t px-4 py-2.5 text-center text-[11px]">
          Notifications are automatically removed after 30 days
        </div>
      </PopoverContent>
    </Popover>
  );
}

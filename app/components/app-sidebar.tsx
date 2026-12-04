'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CircleDollarSign,
  FileText,
  ReceiptText,
  FolderKanban,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Newspaper,
  NotebookPen,
  ShieldCheck,
  Users,
  UserRound,
  UserRoundCog,
  Bookmark,
  MessageSquareText,
  MessageSquareQuote,
  MessageCircle,
  type LucideIcon,
  Settings,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

type NavItem = { title: string; url: string; icon: LucideIcon };

const navigation: NavItem[] = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Overview', url: '/dashboard/overview', icon: Activity },
  { title: 'Auth', url: '/dashboard/auth', icon: ShieldCheck },
  {
    title: 'Employee work',
    url: '/dashboard/employee-work',
    icon: BriefcaseBusiness,
  },
  { title: 'Employee', url: '/dashboard/employee', icon: UserRoundCog },
  { title: 'Pricing', url: '/dashboard/priceing', icon: CircleDollarSign },
  { title: 'Projects', url: '/dashboard/projects', icon: FolderKanban },
  {
    title: 'Testimonials',
    url: '/dashboard/testimonials',
    icon: MessageSquareQuote,
  },
  { title: 'Requests', url: '/dashboard/requests', icon: MessageSquareText },
  { title: 'Recept', url: '/dashboard/recept', icon: ReceiptText },
  { title: 'Templates', url: '/dashboard/templates', icon: LayoutGrid },
  { title: 'User', url: '/dashboard/user', icon: Users },
  { title: 'Blog', url: '/dashboard/blog', icon: Newspaper },
  { title: 'Notes', url: '/dashboard/note', icon: NotebookPen },
  { title: 'Calendar', url: '/dashboard/calender', icon: CalendarDays },
  { title: 'Lead data', url: '/dashboard/lead-data', icon: FileText },
  { title: 'Profile', url: '/dashboard/profile', icon: UserRound },
  { title: 'Settings', url: '/dashboard/segings', icon: Settings },
  { title: 'Saved blogs', url: '/dashboard/saved-blogs', icon: Bookmark },
  { title: 'Messages', url: '/dashboard/message', icon: MessageCircle },
];
const publicNavigation: NavItem[] = [
  { title: 'Home page', url: '/', icon: LayoutDashboard },
  { title: 'Request page', url: '/request', icon: MessageSquareText },
  { title: 'Pricing page', url: '/priceing', icon: CircleDollarSign },
  { title: 'Templates page', url: '/templates', icon: LayoutGrid },
];

const mobileItems = [
  navigation[0],
  navigation[6],
  navigation[7],
  navigation[8],
];
const mobileMoreItems = [
  ...navigation.filter((item) => !mobileItems.includes(item)),
  ...publicNavigation,
];

type UserInfo = {
  name?: string;
  email?: string;
  username?: string;
  avatar?: string;
};

function isActive(pathname: string, url: string) {
  return url === '/dashboard'
    ? pathname === url
    : pathname === url || pathname.startsWith(`${url}/`);
}

function UserAvatar({
  user,
  className,
}: {
  user: UserInfo | null;
  className?: string;
}) {
  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AD';
  return (
    <Avatar className={className}>
      <AvatarImage src={user?.avatar || undefined} alt="" />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = React.useState<UserInfo | null>(null);
  const [logoutOpen, setLogoutOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [logoutError, setLogoutError] = React.useState('');

  React.useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        if (result.success && result.data) setUser(result.data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError('');
    try {
      const response = await fetch('/api/auth', { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(
          result.message || 'Could not sign out. Please try again.',
        );
      setLogoutOpen(false);
      router.replace('/login');
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Could not sign out. Please try again.',
      );
    } finally {
      setLoggingOut(false);
    }
  }

  const account = (
    <div className="border-sidebar-border/70 bg-background/50 flex min-w-0 items-center gap-3 rounded-xl border p-3">
      <UserAvatar user={user} className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {user?.name || 'Administrator'}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {user?.email || user?.username || 'Admin account'}
        </p>
      </div>
      <Check
        className="size-4 shrink-0 text-emerald-600"
        aria-label="Signed in"
      />
    </div>
  );

  return (
    <>
      <Sidebar collapsible="offcanvas" {...props}>
        <SidebarHeader className="px-3 pt-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link href="/dashboard" />}
                className="h-12 px-2"
              >
                <div className="bg-background ring-sidebar-border grid size-9 place-items-center overflow-hidden rounded-xl p-1 ring-1">
                  <Image
                    src="/logo.png"
                    alt=""
                    width={36}
                    height={36}
                    className="size-full object-contain"
                    priority
                  />
                </div>
                <span className="truncate text-base font-bold tracking-tight">
                  {process.env.NEXT_PUBLIC_NAME || 'WEBCRAFTR'}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="text-muted-foreground px-3 pt-2 pb-1 text-[10px] font-semibold tracking-[0.18em] uppercase">
            Workspace
          </div>
        </SidebarHeader>
        <SidebarContent className="px-2 py-2">
          <SidebarMenu>
            {navigation.map((item) => {
              const active = isActive(pathname, item.url);
              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    render={<Link href={item.url} />}
                    isActive={active}
                    tooltip={item.title}
                    className={active ? 'font-semibold' : ''}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
          <hr className="border-sidebar-border mx-2 my-3" />
          <p className="text-muted-foreground px-3 pb-2 text-[10px] font-semibold tracking-[0.18em] uppercase">
            Public site
          </p>
          <SidebarMenu>
            {publicNavigation.map((item) => {
              const active = isActive(pathname, item.url);
              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    render={<Link href={item.url} />}
                    isActive={active}
                    tooltip={item.title}
                    className={active ? 'font-semibold' : ''}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="gap-2 border-t p-3">
          {account}
          <Button
            variant="outline"
            className="border-destructive/20 bg-destructive/[0.035] text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive h-11 w-full justify-between rounded-xl px-3"
            onClick={() => {
              setLogoutError('');
              setLogoutOpen(true);
            }}
          >
            <span className="flex items-center gap-2.5">
              <span className="bg-destructive/10 grid size-7 place-items-center rounded-lg">
                <LogOut className="size-3.5" />
              </span>
              <span className="text-sm font-medium">Sign out</span>
            </span>
            <span className="text-muted-foreground text-[10px]">
              End session
            </span>
          </Button>
        </SidebarFooter>
      </Sidebar>

      <nav
        aria-label="Mobile dashboard navigation"
        className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-[0_-8px_30px_-18px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {mobileItems.map((item) => {
            const active = isActive(pathname, item.url);
            return (
              <Link
                key={item.url}
                href={item.url}
                aria-current={active ? 'page' : undefined}
                className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition ${active ? 'text-primary' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <span
                  className={`flex size-8 items-center justify-center rounded-xl ${active ? 'bg-primary/10' : ''}`}
                >
                  <item.icon
                    className="size-[19px]"
                    strokeWidth={active ? 2.3 : 1.8}
                  />
                </span>
                <span className="max-w-full truncate">{item.title}</span>
              </Link>
            );
          })}
          <Sheet>
            <SheetTrigger
              render={
                <button
                  type="button"
                  className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium ${mobileMoreItems.some((item) => isActive(pathname, item.url)) ? 'text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                  aria-label="Open more dashboard pages"
                />
              }
            >
              <span className="flex size-8 items-center justify-center rounded-xl">
                <Menu className="size-[19px]" />
              </span>
              <span>More</span>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="max-h-[82svh] rounded-t-3xl px-0 pb-[max(env(safe-area-inset-bottom),1rem)]"
            >
              <SheetHeader className="px-5 pb-2 text-left">
                <SheetTitle className="flex items-center gap-3">
                  <UserAvatar user={user} className="size-10" />
                  <span className="min-w-0">
                    <span className="block truncate">
                      {user?.name || 'Administrator'}
                    </span>
                    <span className="text-muted-foreground block truncate text-xs font-normal">
                      {user?.email || 'Dashboard menu'}
                    </span>
                  </span>
                </SheetTitle>
                <SheetDescription>All workspace pages</SheetDescription>
              </SheetHeader>
              <div className="grid grid-cols-3 gap-2 overflow-y-auto px-4 pb-4">
                {mobileMoreItems.map((item) => {
                  const active = isActive(pathname, item.url);
                  return (
                    <Link
                      key={item.url}
                      href={item.url}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-center text-xs font-medium ${active ? 'border-primary/30 bg-primary/5 text-primary' : 'border-border/70 bg-card hover:bg-muted'}`}
                    >
                      <item.icon className="size-5" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </div>
              <div className="border-t px-4 pt-3">
                <Button
                  variant="outline"
                  className="border-destructive/20 bg-destructive/[0.035] text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive h-11 w-full justify-between rounded-xl px-3"
                  onClick={() => {
                    setLogoutError('');
                    setLogoutOpen(true);
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="bg-destructive/10 grid size-7 place-items-center rounded-lg">
                      <LogOut className="size-3.5" />
                    </span>
                    <span className="text-sm font-medium">Sign out</span>
                  </span>
                  <span className="text-muted-foreground text-[10px]">
                    End session
                  </span>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of your account?</AlertDialogTitle>
            <AlertDialogDescription>
              You can sign back in any time with your account details.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {logoutError && (
            <p
              role="alert"
              className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm"
            >
              {logoutError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loggingOut}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={loggingOut}
              onClick={(event) => {
                event.preventDefault();
                void handleLogout();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loggingOut ? 'Signing out…' : 'Sign out'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

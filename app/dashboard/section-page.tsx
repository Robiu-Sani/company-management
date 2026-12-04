import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CircleDollarSign,
  FileText,
  FolderKanban,
  LayoutGrid,
  MessageSquareText,
  Newspaper,
  NotebookPen,
  ShieldCheck,
  Users,
  UserRound,
  UserRoundCog,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const sections = {
  overview: {
    title: 'Overview',
    description: 'A quick view of your workspace and the sections you manage.',
    icon: Activity,
  },
  auth: {
    title: 'Auth',
    description:
      'Manage account access and review authentication related information.',
    icon: ShieldCheck,
  },
  'employee-work': {
    title: 'Employee work',
    description: 'Keep track of assigned work and employee activity.',
    icon: BriefcaseBusiness,
  },
  employee: {
    title: 'Employee',
    description: 'Manage your employee directory and team details.',
    icon: UserRoundCog,
  },
  priceing: {
    title: 'Pricing',
    description: 'Review the pricing plans offered by your workspace.',
    icon: CircleDollarSign,
    href: '/priceing',
    action: 'View pricing page',
  },
  projects: {
    title: 'Projects',
    description: 'Your project workspace is ready for project tracking.',
    icon: FolderKanban,
  },
  requests: {
    title: 'Requests',
    description: 'Review incoming custom website requests.',
    icon: MessageSquareText,
    href: '/request',
    action: 'Open request page',
  },
  templates: {
    title: 'Templates',
    description: 'Browse the website templates in your catalog.',
    icon: LayoutGrid,
    href: '/templates',
    action: 'Browse templates',
  },
  user: {
    title: 'Users',
    description: 'Manage user accounts and workspace access.',
    icon: Users,
  },
  blog: {
    title: 'Blog',
    description: 'Manage articles and updates for your website.',
    icon: Newspaper,
  },
  note: {
    title: 'Notes',
    description: 'A dedicated space for your workspace notes.',
    icon: NotebookPen,
  },
  calender: {
    title: 'Calendar',
    description: 'Keep upcoming dates and workspace plans in one place.',
    icon: CalendarDays,
  },
  'lead-data': {
    title: 'Lead data',
    description:
      'Organize lead information and follow up with potential clients.',
    icon: FileText,
  },
  profile: {
    title: 'Profile',
    description: 'View your administrator profile and account details.',
    icon: UserRound,
  },
  'saved-blogs': {
    title: 'Saved blogs',
    description: 'Keep useful articles close at hand.',
    icon: Bookmark,
  },
} satisfies Record<
  string,
  {
    title: string;
    description: string;
    icon: LucideIcon;
    href?: string;
    action?: string;
  }
>;

export type DashboardSection = keyof typeof sections;

export function DashboardSectionPage({
  section,
}: {
  section: DashboardSection;
}) {
  const page: {
    title: string;
    description: string;
    icon: LucideIcon;
    href?: string;
    action?: string;
  } = sections[section];
  const Icon = page.icon;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
      <div className="bg-card flex flex-col gap-5 rounded-3xl border p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-2xl">
            <Icon className="size-6" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm font-medium">
              Workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {page.title}
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
              {page.description}
            </p>
          </div>
        </div>
        {page.href && (
          <Link
            href={page.href}
            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl px-4 text-sm font-medium transition sm:self-center"
          >
            {page.action}
            <ArrowUpRight className="size-4" />
          </Link>
        )}
      </div>

      <section
        aria-label={`${page.title} workspace`}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <Card className="border-border/70 shadow-sm">
          <CardContent className="p-5">
            <div className="bg-muted mb-4 flex size-10 items-center justify-center rounded-xl">
              <Icon className="text-muted-foreground size-5" />
            </div>
            <h2 className="font-semibold">{page.title} workspace</h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              This page is now part of your dashboard and ready for its
              management tools.
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70 shadow-sm">
          <CardContent className="p-5">
            <div className="bg-muted mb-4 flex size-10 items-center justify-center rounded-xl">
              <FolderKanban className="text-muted-foreground size-5" />
            </div>
            <h2 className="font-semibold">Stay organized</h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              Use the dashboard menu to move between your workspace sections.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

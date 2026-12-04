'use client';

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

export type ActivityMonth = { month: string; requests: number; posts: number };
const chartConfig = {
  requests: { label: 'Requests', color: 'var(--primary)' },
  posts: { label: 'Blog posts', color: 'var(--chart-2)' },
} satisfies ChartConfig;

export function RevenueChart({ data }: { data: ActivityMonth[] }) {
  const total = data.reduce((sum, item) => sum + item.requests + item.posts, 0);
  return (
    <Card className="border-border/70 overflow-hidden rounded-2xl shadow-sm sm:rounded-3xl">
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle>Workspace activity</CardTitle>
          <p className="text-muted-foreground mt-1 text-sm">
            New requests and blog posts over the last six months
          </p>
        </div>
        <span className="bg-primary/10 text-primary grid size-9 place-items-center rounded-xl">
          <Activity className="size-4" />
        </span>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <div className="mb-3 flex items-baseline gap-2 px-2">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-muted-foreground text-xs">
            items in this period
          </span>
        </div>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{ left: -18, right: 8, top: 8 }}
          >
            <defs>
              <linearGradient id="requestFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-requests)"
                  stopOpacity={0.25}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-requests)"
                  stopOpacity={0.02}
                />
              </linearGradient>
              <linearGradient id="postFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-posts)"
                  stopOpacity={0.2}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-posts)"
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={28}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="requests"
              stroke="var(--color-requests)"
              fill="url(#requestFill)"
              strokeWidth={2}
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="posts"
              stroke="var(--color-posts)"
              fill="url(#postFill)"
              strokeWidth={2}
              dot={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

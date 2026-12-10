"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { formatPeso } from "@/lib/money";

const config = {
  sales: { label: "Sales", color: "var(--chart-1)" },
  net: { label: "Net profit", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function TrendChart({ data }: { data: { month: string; sales: number; net: number }[] }) {
  return (
    <ChartContainer config={config} className="h-64 w-full">
      <BarChart data={data} barGap={2} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={48}
          tickFormatter={(c: number) => `₱${Intl.NumberFormat("en-PH", { notation: "compact", maximumFractionDigits: 1 }).format(c / 100)}`}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent valueFormatter={formatPeso} />} />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={[3, 3, 0, 0]} fillOpacity={0.85} />
        <Bar dataKey="net" fill="var(--color-net)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

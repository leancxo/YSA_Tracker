"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface WardEngagementChartProps {
  data: Array<{
    ward_name: string | null;
    engagement_score_pct: number | null;
    member_count: number | null;
  }>;
}

export function WardEngagementChart({ data }: WardEngagementChartProps) {
  if (!data.length) {
    return <p className="text-sm text-muted-foreground">No engagement data yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ left: 16, right: 16 }}>
        <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
        <XAxis
          dataKey="ward_name"
          tick={{ fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          domain={[0, 100]}
          unit="%"
        />
        <Tooltip
          wrapperClassName="text-sm"
          cursor={{ fill: "rgba(59,130,246,0.1)" }}
          formatter={(value: number) => `${value}%`}
        />
        <Bar dataKey="engagement_score_pct" fill="#2563eb" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}


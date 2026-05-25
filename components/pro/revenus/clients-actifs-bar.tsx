'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function ClientsActifsBar({
  data,
}: {
  data: Array<{ month: string; count: number }>;
}) {
  const hasData = data.some((d) => d.count > 0);

  if (!hasData) {
    return (
      <div className="flex h-full min-h-[260px] items-center justify-center">
        <p className="text-text-tertiary text-sm">Aucun client actif sur la période.</p>
      </div>
    );
  }

  return (
    <div className="h-64 min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
          <XAxis
            dataKey="month"
            stroke="#6B6B6B"
            tick={{ fontSize: 11 }}
            tickLine={false}
          />
          <YAxis
            stroke="#6B6B6B"
            tick={{ fontSize: 11 }}
            tickLine={false}
            allowDecimals={false}
            width={32}
          />
          <Tooltip
            cursor={{ fill: 'rgba(229,181,71,0.08)' }}
            contentStyle={{
              backgroundColor: '#131313',
              border: '1px solid #262626',
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: '#A0A0A0' }}
            formatter={(value) => [`${value} client${Number(value) > 1 ? 's' : ''}`, '']}
          />
          <Bar
            dataKey="count"
            fill="#E5B547"
            radius={[6, 6, 0, 0]}
            isAnimationActive
            animationDuration={1100}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { formatPrice } from '@/lib/formatters';

const COLORS = ['#E5B547', '#D4A73D', '#B89030', '#9C7A25', '#80651B', '#665012'];

export type RepartitionItem = {
  carteServiceId: string | null;
  nom: string;
  ca: number;
  nbSeances: number;
  pct: number;
};

export function RepartitionPie({ data }: { data: RepartitionItem[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-full min-h-[260px] items-center justify-center">
        <p className="text-text-tertiary text-sm">
          Aucune séance terminée sur cette période.
        </p>
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-[1fr_auto]">
      <div className="h-64 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="ca"
              nameKey="nom"
              innerRadius="55%"
              outerRadius="85%"
              paddingAngle={2}
              isAnimationActive
              animationDuration={1100}
              animationEasing="ease-out"
              stroke="#0A0A0A"
              strokeWidth={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#131313',
                border: '1px solid #262626',
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(value, _name, item) => {
                const item2 = item as unknown as { payload?: RepartitionItem };
                return [
                  `${formatPrice(Number(value))} · ${item2.payload?.pct ?? 0}%`,
                  item2.payload?.nom ?? '',
                ];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="flex flex-col gap-2 md:min-w-[180px]">
        {data.slice(0, 6).map((row, i) => (
          <li
            key={row.carteServiceId ?? `libre-${i}`}
            className="flex items-center gap-2"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            <span className="text-text-primary min-w-0 flex-1 truncate text-[12.5px]">
              {row.nom}
            </span>
            <span className="text-text-tertiary shrink-0 text-[11px] tabular-nums">
              {row.pct}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

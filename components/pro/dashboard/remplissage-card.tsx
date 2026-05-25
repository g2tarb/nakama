'use client';

import { Gauge } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer } from 'recharts';

import { useCountUp } from '@/hooks/use-count-up';

/**
 * Card Taux de remplissage : pourcentage actuel + barres 6 dernières
 * semaines.
 */
export function RemplissageCard({
  taux,
  historique,
}: {
  taux: number;
  historique: Array<{ week: string; value: number }>;
}) {
  const animatedTaux = useCountUp(taux, 1000);
  const trendColor =
    taux >= 70 ? 'text-success' : taux >= 40 ? 'text-warning' : 'text-text-tertiary';

  return (
    <div className="bg-card border-border/40 flex h-full flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="nk-label text-accent-muted">Taux de remplissage</span>
        <Gauge size={14} className="text-accent-gold/70" />
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-accent-gold text-glow-or text-[32px] font-bold tracking-[-0.02em] tabular-nums">
          {animatedTaux}
        </span>
        <span className="text-text-tertiary text-[14px] font-semibold">%</span>
      </div>

      <div className="-mx-1 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={historique} barCategoryGap={4}>
            <Bar
              dataKey="value"
              fill="#E5B547"
              radius={[3, 3, 0, 0]}
              isAnimationActive
              animationDuration={1100}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className={`${trendColor} mt-auto text-[12px]`}>
        cette semaine · 30 créneaux théoriques
      </p>
    </div>
  );
}

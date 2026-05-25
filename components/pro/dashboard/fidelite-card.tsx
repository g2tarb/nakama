'use client';

import { Heart } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

import { useCountUp } from '@/hooks/use-count-up';

/**
 * Card Fidélité : pourcentage de clients qui reviennent (≥3 séances) +
 * sparkline 6 mois pour montrer l'évolution.
 */
export function FideliteCard({
  taux,
  nbClientsTotal,
  sparkline,
}: {
  taux: number;
  nbClientsTotal: number;
  sparkline: Array<{ month: string; value: number }>;
}) {
  const animatedTaux = useCountUp(taux, 1000);
  const insufficient = nbClientsTotal < 5;

  return (
    <div className="bg-card border-border/40 flex h-full flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="nk-label text-accent-muted">Fidélité</span>
        <Heart size={14} className="text-accent-gold/70" />
      </div>

      {insufficient ? (
        <>
          <div className="text-text-tertiary text-[24px] font-semibold">—</div>
          <p className="text-text-tertiary mt-auto text-[12px] leading-relaxed">
            Pas encore assez de données ({nbClientsTotal} client
            {nbClientsTotal > 1 ? 's' : ''}). Cette stat devient pertinente à partir de 5
            clients.
          </p>
        </>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className="text-accent-gold text-glow-or text-[32px] font-bold tracking-[-0.02em] tabular-nums">
              {animatedTaux}
            </span>
            <span className="text-text-tertiary text-[14px] font-semibold">%</span>
          </div>

          <div className="-mx-1 h-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkline}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#E5B547"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3 }}
                  isAnimationActive
                  animationDuration={1200}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="text-text-tertiary mt-auto text-[12px]">
            des clients reviennent (≥3 séances)
          </p>
        </>
      )}
    </div>
  );
}

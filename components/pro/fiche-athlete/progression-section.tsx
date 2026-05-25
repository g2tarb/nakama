'use client';

import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { cn } from '@/lib/utils';
import type { ProgressionPoint } from '@/types';

const METRIC_LABEL: Record<
  ProgressionPoint['metrique'],
  { label: string; unite: string; senseUp: 'good' | 'bad' }
> = {
  poids: { label: 'Poids', unite: 'kg', senseUp: 'bad' },
  charge_max: { label: 'Charge max', unite: 'kg', senseUp: 'good' },
  perf_km: { label: 'Allure', unite: 'min/km', senseUp: 'bad' },
};

const PERIODES: Array<{
  value: '1m' | '3m' | '6m' | '1an';
  label: string;
  days: number;
}> = [
  { value: '1m', label: '1 mois', days: 30 },
  { value: '3m', label: '3 mois', days: 90 },
  { value: '6m', label: '6 mois', days: 180 },
  { value: '1an', label: '1 an', days: 365 },
];

export function ProgressionSection({ points }: { points: ProgressionPoint[] }) {
  const metriques = useMemo(() => {
    const set = new Set(points.map((p) => p.metrique));
    return Array.from(set);
  }, [points]);

  const [selectedMetric, setSelectedMetric] = useState<
    ProgressionPoint['metrique'] | null
  >(metriques[0] ?? null);
  const [periode, setPeriode] = useState<(typeof PERIODES)[number]['value']>('3m');

  const filteredPoints = useMemo(() => {
    if (!selectedMetric) return [];
    const periodeCfg = PERIODES.find((p) => p.value === periode);
    if (!periodeCfg) return [];
    const cutoff = Date.now() - periodeCfg.days * 86400 * 1000;
    return points
      .filter((p) => p.metrique === selectedMetric)
      .filter((p) => parseISO(p.date).getTime() >= cutoff)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [points, selectedMetric, periode]);

  const chartData = useMemo(
    () =>
      filteredPoints.map((p) => ({
        date: format(parseISO(p.date), 'd MMM', { locale: fr }),
        valeur: p.valeur,
      })),
    [filteredPoints],
  );

  const kpi = useMemo(() => {
    if (filteredPoints.length < 2) return null;
    const first = filteredPoints[0]!.valeur;
    const last = filteredPoints[filteredPoints.length - 1]!.valeur;
    const delta = last - first;
    const pct = (delta / first) * 100;
    return { first, last, delta, pct };
  }, [filteredPoints]);

  const metricCfg = selectedMetric ? METRIC_LABEL[selectedMetric] : null;
  const isUpGood = metricCfg?.senseUp === 'good';
  const isPositive = (kpi?.delta ?? 0) > 0;
  const deltaGood = (isUpGood && isPositive) || (!isUpGood && !isPositive);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="nk-h2 text-text-primary">Progression</h2>
        <p className="text-text-tertiary mt-1 text-xs">
          Évolution des métriques clés mesurées au fil du temps.
        </p>
      </div>

      {metriques.length === 0 ? (
        <div className="bg-card border-border/40 rounded-xl border p-6 text-center">
          <p className="text-text-tertiary text-sm">
            Aucune mesure enregistrée pour ce client.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {metriques.map((m) => {
              const cfg = METRIC_LABEL[m];
              const active = m === selectedMetric;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMetric(m)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all',
                    active
                      ? 'border-accent-gold bg-accent-gold/10 text-accent-gold'
                      : 'border-border/60 text-text-secondary hover:border-accent-muted hover:text-text-primary',
                  )}
                >
                  {cfg.label}
                </button>
              );
            })}
            <div className="border-border/60 ml-auto inline-flex overflow-hidden rounded-full border p-0.5">
              {PERIODES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPeriode(p.value)}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
                    periode === p.value
                      ? 'bg-accent-gold/15 text-accent-gold'
                      : 'text-text-tertiary hover:text-text-primary',
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {kpi && metricCfg && (
            <div className="grid gap-3 md:grid-cols-3">
              <KpiCard
                label={`${metricCfg.label} actuel`}
                value={`${formatVal(kpi.last)} ${metricCfg.unite}`}
              />
              <KpiCard
                label={`${metricCfg.label} il y a ${PERIODES.find((p) => p.value === periode)?.label.toLowerCase()}`}
                value={`${formatVal(kpi.first)} ${metricCfg.unite}`}
              />
              <KpiCard
                label="Évolution"
                value={
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5',
                      deltaGood ? 'text-success' : 'text-danger',
                    )}
                  >
                    {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {isPositive ? '+' : ''}
                    {formatVal(kpi.delta)} {metricCfg.unite}
                    <span className="text-text-tertiary text-xs font-medium">
                      ({isPositive ? '+' : ''}
                      {kpi.pct.toFixed(1)}%)
                    </span>
                  </span>
                }
              />
            </div>
          )}

          <div className="bg-card border-border/40 rounded-xl border p-4 lg:p-6">
            <div className="h-[280px] w-full">
              {chartData.length >= 2 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                    <XAxis
                      dataKey="date"
                      stroke="#6B6B6B"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#6B6B6B"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#131313',
                        border: '1px solid #262626',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: '#A0A0A0' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="valeur"
                      stroke="#E5B547"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#E5B547' }}
                      activeDot={{ r: 6 }}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <p className="text-text-tertiary text-sm">
                    Pas assez de données sur cette période — élargis la période.
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function KpiCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-card border-border/40 rounded-xl border p-4">
      <p className="nk-label text-accent-muted">{label}</p>
      <div className="text-text-primary mt-1.5 text-[20px] font-bold tabular-nums">
        {value}
      </div>
    </div>
  );
}

function formatVal(n: number): string {
  return n % 1 === 0 ? n.toString() : n.toFixed(1);
}

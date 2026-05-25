'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';

import { containerVariants, itemVariants } from '@/lib/animations';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/formatters';
import { useCountUp } from '@/hooks/use-count-up';
import { PeriodeSelector, type Periode } from './_periode-selector';
import {
  RepartitionPie,
  type RepartitionItem,
} from '@/components/pro/revenus/repartition-pie';
import { ClientsActifsBar } from '@/components/pro/revenus/clients-actifs-bar';

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export type TopClient = {
  id: string;
  prenom: string;
  nom: string;
  photoUrl: string | null;
  nbSeances: number;
  ca: number;
};

export function RevenusClient({
  revenusMensuels,
  totalRevenu,
  totalSeances,
  caMoisCourant,
  caMoisPrecedent,
  topClients,
  repartition,
  clientsActifs,
  periode,
}: {
  revenusMensuels: Array<{ month: string; value: number }>;
  totalRevenu: number;
  totalSeances: number;
  caMoisCourant: number;
  caMoisPrecedent: number;
  topClients: TopClient[];
  repartition: RepartitionItem[];
  clientsActifs: Array<{ month: string; count: number }>;
  periode: Periode;
}) {
  const deltaPct = useMemo(
    () =>
      caMoisPrecedent > 0
        ? Math.round(((caMoisCourant - caMoisPrecedent) / caMoisPrecedent) * 100)
        : null,
    [caMoisCourant, caMoisPrecedent],
  );

  const panierMoyen = totalSeances > 0 ? Math.round(totalRevenu / totalSeances) : 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.header
        variants={itemVariants}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <span className="nk-eyebrow">Activité</span>
          <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">Revenus</h1>
          <p className="text-text-secondary mt-2 text-sm">
            Vue d&apos;ensemble de ton activité sur les 12 derniers mois.
          </p>
        </div>
        <PeriodeSelector current={periode} />
      </motion.header>

      <motion.div variants={itemVariants} className="grid gap-4 md:grid-cols-3">
        <Card label="CA total" tone="accent">
          <RevenuValue target={totalRevenu} />
        </Card>
        <Card label="CA du mois">
          <div className="flex items-baseline gap-3">
            <span className="text-text-primary text-[28px] font-bold tracking-[-0.02em] tabular-nums">
              {formatPrice(caMoisCourant)}
            </span>
            {deltaPct !== null && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 text-[12px] font-medium',
                  deltaPct >= 0 ? 'text-success' : 'text-danger',
                )}
              >
                {deltaPct >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {deltaPct >= 0 ? '+' : ''}
                {deltaPct}%
              </span>
            )}
          </div>
        </Card>
        <Card label="Panier moyen">
          <span className="text-text-primary text-[28px] font-bold tracking-[-0.02em] tabular-nums">
            {formatPrice(panierMoyen)}
          </span>
          <p className="text-text-tertiary mt-1 text-xs">
            sur {totalSeances} séance{totalSeances > 1 ? 's' : ''} terminée
            {totalSeances > 1 ? 's' : ''}
          </p>
        </Card>
      </motion.div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <header className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="text-text-primary text-[16px] font-semibold tracking-[-0.01em]">
              Évolution sur 12 mois
            </h2>
            <span className="text-text-tertiary text-xs">
              CA mensuel (séances terminées)
            </span>
          </header>
          <div className="h-72 w-full">
            {revenusMensuels.some((m) => m.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenusMensuels}
                  margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
                >
                  <defs>
                    <linearGradient id="gradient-or" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E5B547" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#E5B547" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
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
                    tickFormatter={(v) => `${v}€`}
                    width={48}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#131313',
                      border: '1px solid #262626',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: '#A0A0A0' }}
                    formatter={(v) => [formatPrice(Number(v ?? 0)), 'CA']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#E5B547"
                    strokeWidth={2.5}
                    fill="url(#gradient-or)"
                    animationDuration={1400}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center">
                <p className="text-text-tertiary text-sm">
                  Pas encore de données — termine ta première séance pour voir
                  l&apos;évolution.
                </p>
              </div>
            )}
          </div>
        </motion.section>

        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <header className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="text-text-primary text-[16px] font-semibold tracking-[-0.01em]">
              Répartition par carte
            </h2>
            <span className="text-text-tertiary text-xs">{periodeLabel(periode)}</span>
          </header>
          <RepartitionPie data={repartition} />
        </motion.section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <header className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="text-text-primary text-[16px] font-semibold tracking-[-0.01em]">
              Clients actifs
            </h2>
            <span className="text-text-tertiary text-xs">6 derniers mois</span>
          </header>
          <ClientsActifsBar data={clientsActifs} />
        </motion.section>

        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <header className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className="text-text-primary text-[16px] font-semibold tracking-[-0.01em]">
              Top 5 clients
            </h2>
            <span className="text-text-tertiary text-xs">par CA généré</span>
          </header>
          {topClients.length === 0 ? (
            <p className="text-text-tertiary py-6 text-center text-sm">
              Aucun client avec séance terminée pour l&apos;instant.
            </p>
          ) : (
            <ol className="flex flex-col">
              {topClients.map((c, i) => (
                <li
                  key={c.id}
                  className={cn(
                    'flex items-center gap-4 py-3.5',
                    i > 0 && 'border-border/40 border-t',
                  )}
                >
                  <span className="text-accent-gold w-6 text-center text-[13px] font-bold tabular-nums">
                    {i + 1}
                  </span>
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={c.photoUrl ?? FALLBACK_AVATAR}
                      alt={c.prenom}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/clients/${c.id}`}
                      className="text-text-primary hover:text-accent-gold truncate text-sm font-medium transition-colors"
                    >
                      {c.prenom} {c.nom}
                    </Link>
                    <p className="text-text-tertiary text-xs">
                      {c.nbSeances} séance{c.nbSeances > 1 ? 's' : ''}
                    </p>
                  </div>
                  <span className="text-accent-gold shrink-0 text-sm font-bold tabular-nums">
                    {formatPrice(c.ca)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </motion.section>
      </div>
    </motion.div>
  );
}

function periodeLabel(p: Periode): string {
  if (p === 'mois') return 'Mois en cours';
  if (p === 'trimestre') return 'Trimestre en cours';
  return 'Année en cours';
}

function Card({
  label,
  tone = 'neutral',
  children,
}: {
  label: string;
  tone?: 'neutral' | 'accent';
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-5',
        tone === 'accent'
          ? 'border-accent-gold/30 bg-accent-gold/5'
          : 'border-border/40 bg-card',
      )}
    >
      <span className="nk-label text-accent-muted">{label}</span>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function RevenuValue({ target }: { target: number }) {
  const value = useCountUp(target, 1100);
  return (
    <span className="text-accent-gold text-[28px] font-bold tracking-[-0.02em] tabular-nums">
      {formatPrice(value)}
    </span>
  );
}

'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronRight,
  Clock,
  MessageCircle,
  Plus,
  TrendingDown,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useCountUp } from '@/hooks/use-count-up';
import { containerVariants, itemVariants } from '@/lib/animations';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/formatters';
import { PendingRequests, type PendingRequest } from '@/components/pro/pending-requests';
import { NpsCard } from '@/components/pro/dashboard/nps-card';
import { FideliteCard } from '@/components/pro/dashboard/fidelite-card';
import { RemplissageCard } from '@/components/pro/dashboard/remplissage-card';

export type DashboardPro = {
  id: string;
  prenom: string;
  note: number;
  nbAvis: number;
};

export type DashboardSeance = {
  id: string;
  sportifNom: string;
  carteNom: string | null;
  dateISO: string;
  dureeMinutes: number;
  statut: 'en_attente' | 'confirmee' | 'annulee' | 'terminee';
};

export type DashboardNouveauClient = {
  id: string;
  prenom: string;
  nom: string;
  photoUrl: string | null;
};

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export function DashboardClient({
  pro,
  pendingRequests,
  todaySeances,
  revenusMensuels,
  revenuMoisCourant,
  deltaPct,
  nouveauxClients,
  tauxRemplissage,
  nps,
  fidelite,
  remplissageHistorique,
}: {
  pro: DashboardPro;
  pendingRequests: PendingRequest[];
  todaySeances: DashboardSeance[];
  revenusMensuels: Array<{ month: string; value: number }>;
  revenuMoisCourant: number;
  deltaPct: number | null;
  nouveauxClients: { count: number; sportifs: DashboardNouveauClient[] };
  tauxRemplissage: number;
  nps: { note: number; nbAvis: number };
  fidelite: {
    taux: number;
    nbClientsTotal: number;
    sparkline: Array<{ month: string; value: number }>;
  };
  remplissageHistorique: Array<{ week: string; value: number }>;
}) {
  const router = useRouter();
  const today = useMemo(() => new Date(), []);
  const sortedTodaySeances = useMemo(
    () =>
      [...todaySeances].sort(
        (a, b) => parseISO(a.dateISO).getTime() - parseISO(b.dateISO).getTime(),
      ),
    [todaySeances],
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-[1280px] px-4 py-6 lg:px-10 lg:py-8"
    >
      <motion.header
        variants={itemVariants}
        className="mb-7 flex flex-wrap items-start justify-between gap-4"
      >
        <div>
          <span className="nk-eyebrow capitalize">
            {format(today, 'EEEE d MMMM yyyy', { locale: fr })}
          </span>
          <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">
            Bonjour <span className="text-accent-gold">{pro.prenom}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Notifications"
            className="border-border/60 hover:border-accent-muted text-text-primary hover:bg-surface-elevated relative flex h-10 w-10 items-center justify-center rounded-[10px] border transition-all active:translate-y-px"
          >
            <Bell size={16} />
            {pendingRequests.length > 0 && (
              <span
                aria-hidden="true"
                className="bg-accent-gold ring-background absolute top-2 right-2 h-1.5 w-1.5 rounded-full ring-2"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => router.push('/agenda')}
            className="bg-primary text-primary-foreground hover:bg-accent-gold-hover inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 text-[13px] font-semibold transition-all hover:-translate-y-px active:translate-y-px"
          >
            <Plus size={15} />
            Nouvelle séance
          </button>
        </div>
      </motion.header>

      <motion.div
        variants={itemVariants}
        className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-2"
      >
        <KpiCard
          label="Séances cette semaine"
          value="18"
          delta="+12 % vs n-1"
          deltaPositive
          icon={TrendingUp}
        />
        <KpiCard
          label="Revenus du mois"
          value={formatPrice(revenuMoisCourant)}
          delta={
            deltaPct !== null ? `${deltaPct >= 0 ? '+' : ''}${deltaPct} %` : 'aucune réf.'
          }
          deltaPositive={deltaPct !== null && deltaPct >= 0}
        />
      </motion.div>

      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3"
        aria-label="Indicateurs de performance"
      >
        <motion.div variants={itemVariants}>
          <RemplissageCard taux={tauxRemplissage} historique={remplissageHistorique} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <NpsCard note={nps.note} nbAvis={nps.nbAvis} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <FideliteCard
            taux={fidelite.taux}
            nbClientsTotal={fidelite.nbClientsTotal}
            sparkline={fidelite.sparkline}
          />
        </motion.div>
      </motion.section>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-text-primary text-[16px] font-semibold tracking-[-0.01em]">
                Aujourd’hui
              </h3>
              <span className="text-text-tertiary text-[12px] capitalize">
                {format(today, 'EEEE d MMMM', { locale: fr })} ·{' '}
                {sortedTodaySeances.length} séance
                {sortedTodaySeances.length > 1 ? 's' : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => router.push('/agenda')}
              className="border-accent-muted text-accent-gold hover:bg-accent-gold-wash inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-all active:translate-y-px"
            >
              Voir l’agenda
              <ChevronRight size={13} />
            </button>
          </div>

          {sortedTodaySeances.length === 0 ? (
            <p className="text-text-tertiary py-10 text-center text-sm">
              Aucune séance aujourd’hui. Profite-en pour planifier la suite.
            </p>
          ) : (
            <ul className="flex flex-col">
              {sortedTodaySeances.map((seance, i) => {
                const start = parseISO(seance.dateISO);
                const isPending = seance.statut === 'en_attente';
                const dur =
                  seance.dureeMinutes >= 60
                    ? `${Math.round((seance.dureeMinutes / 60) * 10) / 10} h`
                    : `${seance.dureeMinutes} min`;
                return (
                  <li key={seance.id}>
                    <button
                      type="button"
                      onClick={() => router.push('/agenda')}
                      className={cn(
                        'hover:bg-surface-elevated/40 grid w-full grid-cols-[60px_1fr_auto_auto] items-center gap-4 py-3.5 text-left transition-colors',
                        i > 0 && 'border-border/40 border-t',
                      )}
                    >
                      <span className="text-accent-gold nk-mono text-[14px] font-semibold tabular-nums">
                        {format(start, 'HH:mm')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-text-primary truncate text-sm font-medium">
                          {seance.sportifNom}
                        </div>
                        <div className="text-text-secondary truncate text-xs">
                          {seance.carteNom ?? 'Séance'} · {dur}
                        </div>
                      </div>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[11px] font-medium',
                          isPending
                            ? 'bg-warning/15 text-warning'
                            : 'bg-accent-gold/15 text-accent-gold',
                        )}
                      >
                        {isPending ? 'En attente' : 'Confirmé'}
                      </span>
                      <ChevronRight size={16} className="text-text-tertiary" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.section>

        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5"
        >
          <PendingRequests initial={pendingRequests} />
        </motion.section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <span className="nk-eyebrow capitalize">
                Revenus — {revenusMensuels[revenusMensuels.length - 1]?.month ?? ''}
              </span>
              <div className="mt-1.5 flex items-baseline gap-3">
                <RevenueValue target={revenuMoisCourant} />
                {deltaPct !== null && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 text-[13px] font-medium',
                      deltaPct >= 0 ? 'text-success' : 'text-danger',
                    )}
                  >
                    {deltaPct >= 0 ? (
                      <TrendingUp size={13} />
                    ) : (
                      <TrendingDown size={13} />
                    )}
                    {deltaPct >= 0 ? '+' : ''}
                    {deltaPct}% vs{' '}
                    {revenusMensuels[revenusMensuels.length - 2]?.month ?? 'n-1'}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push('/revenus')}
              className="text-accent-gold hover:text-accent-gold-hover inline-flex items-center gap-1 text-[12px] font-medium transition-colors"
            >
              Détail revenus
              <ChevronRight size={13} />
            </button>
          </div>
          <div className="mt-4 h-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenusMensuels}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#E5B547"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#E5B547' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive
                  animationDuration={1200}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        <motion.section
          variants={itemVariants}
          className="bg-card border-border/40 rounded-xl border p-5 lg:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="nk-eyebrow">Nouveaux cette semaine</span>
              <p className="text-text-primary mt-1.5 text-[28px] font-bold tracking-[-0.02em] tabular-nums">
                +<NouveauxCount target={nouveauxClients.count} />
              </p>
            </div>
            <UserPlus size={20} className="text-accent-gold/70" />
          </div>

          {nouveauxClients.count > 0 ? (
            <>
              <div className="mt-4 flex -space-x-2">
                {nouveauxClients.sportifs.slice(0, 4).map((s) => (
                  <div
                    key={s.id}
                    className="border-card relative h-10 w-10 overflow-hidden rounded-full border-2"
                    title={`${s.prenom} ${s.nom}`}
                  >
                    <Image
                      src={s.photoUrl ?? FALLBACK_AVATAR}
                      alt={s.prenom}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                ))}
                {nouveauxClients.count > 4 && (
                  <div className="bg-surface text-text-secondary border-card flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-medium">
                    +{nouveauxClients.count - 4}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => router.push('/messages')}
                className="text-accent-gold hover:text-accent-gold-hover mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors"
              >
                <MessageCircle size={13} />
                Envoyer un message de bienvenue
              </button>
            </>
          ) : (
            <p className="text-text-tertiary mt-4 text-sm">
              Aucun nouveau client cette semaine.
            </p>
          )}
        </motion.section>
      </div>

      <Clock aria-hidden="true" className="hidden" />
    </motion.div>
  );
}

function NouveauxCount({ target }: { target: number }) {
  const value = useCountUp(target, 900);
  return <span>{value}</span>;
}

function KpiCard({
  label,
  value,
  delta,
  deltaPositive,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: string;
  deltaPositive?: boolean;
  icon?: LucideIcon;
}) {
  const TrendIcon = deltaPositive ? TrendingUp : TrendingDown;
  return (
    <div className="bg-card border-border/40 rounded-xl border p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="nk-label text-accent-muted">{label}</span>
        {Icon && <Icon size={14} className="text-accent-gold/70" />}
      </div>
      <div className="text-text-primary mt-3 text-[28px] font-bold tracking-[-0.02em] whitespace-nowrap tabular-nums">
        {value}
      </div>
      {delta && (
        <div
          className={cn(
            'mt-2 inline-flex items-center gap-1 text-[12px]',
            deltaPositive ? 'text-success' : 'text-text-tertiary',
          )}
        >
          {deltaPositive !== undefined && <TrendIcon size={12} />}
          {delta}
        </div>
      )}
    </div>
  );
}

function RevenueValue({ target }: { target: number }) {
  const value = useCountUp(target, 1100);
  return (
    <span className="text-accent-gold text-glow-or text-[34px] font-bold tracking-[-0.02em] whitespace-nowrap tabular-nums">
      {formatPrice(value)}
    </span>
  );
}

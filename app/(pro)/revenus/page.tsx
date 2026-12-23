import { redirect } from 'next/navigation';
import { TrendingUp } from 'lucide-react';
import { and, eq, sql } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances } from '@/lib/db/schema';
import {
  getRevenusMensuelsParPro,
  getTopClientsParCAForPro,
} from '@/lib/queries/dashboard';
import {
  getClientsActifsParMoisForPro,
  getRevenusParCarteServicePourPro,
  rangeForPeriode,
  type Periode,
} from '@/lib/queries/revenus';
import { EmptyState } from '@/components/common/empty-state';

import { RevenusClient } from './_revenus-client';

const VALID_PERIODES: ReadonlyArray<Periode> = ['mois', 'trimestre', 'annee'];

export default async function RevenusPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const sp = await searchParams;
  const periode = (
    VALID_PERIODES.includes(sp.periode as Periode) ? sp.periode : 'annee'
  ) as Periode;

  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  // Agrégat global pour les KPI cards
  const [statsRow] = await db
    .select({
      total: sql<number>`coalesce(sum(${seances.tarif}), 0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(seances)
    .where(and(eq(seances.proId, user.id), eq(seances.statut, 'terminee')));

  const totalRevenu = Number(statsRow?.total ?? 0);
  const totalSeances = Number(statsRow?.count ?? 0);

  if (totalSeances === 0) {
    return (
      <div className="mx-auto w-full max-w-[960px] px-4 py-6 lg:px-10 lg:py-8">
        <header className="mb-6">
          <span className="nk-eyebrow">Activité</span>
          <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">Revenus</h1>
        </header>
        <EmptyState
          icon={<TrendingUp />}
          title="Pas encore de revenus"
          description="Tes premières séances terminées feront apparaître ici ton chiffre d'affaires détaillé."
        />
      </div>
    );
  }

  const { from, to } = rangeForPeriode(periode);

  const [revenusMensuels, topClients, repartition, clientsActifs] = await Promise.all([
    getRevenusMensuelsParPro(user.id, 12),
    getTopClientsParCAForPro(user.id, 5),
    getRevenusParCarteServicePourPro(user.id, from, to).catch(() => []),
    getClientsActifsParMoisForPro(user.id, 6).catch(() => []),
  ]);

  const caMoisCourant = revenusMensuels[revenusMensuels.length - 1]?.value ?? 0;
  const caMoisPrecedent = revenusMensuels[revenusMensuels.length - 2]?.value ?? 0;

  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 py-6 lg:px-10 lg:py-8">
      <RevenusClient
        revenusMensuels={revenusMensuels}
        totalRevenu={totalRevenu}
        totalSeances={totalSeances}
        caMoisCourant={caMoisCourant}
        caMoisPrecedent={caMoisPrecedent}
        topClients={topClients}
        repartition={repartition}
        clientsActifs={clientsActifs}
        periode={periode}
      />
    </div>
  );
}

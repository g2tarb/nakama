import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { listSeancesForProWithSportif } from '@/lib/queries/seances';
import type { Seance } from '@/types';

import AgendaPage from './_agenda-client';

export default async function AgendaServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const rows = await listSeancesForProWithSportif(user.id);

  // Adapte les rows DB (dateDebut: Date) vers le type UI Seance (date: string)
  const initialSeances: Seance[] = rows.map((r) => ({
    id: r.id,
    proId: r.proId,
    sportifId: r.sportifId,
    carteServiceId: r.carteServiceId ?? '',
    date: r.dateDebut.toISOString(),
    dureeMinutes: r.dureeMinutes,
    lieu: r.lieu ?? '',
    tarif: r.tarif,
    statut: r.statut,
    ...(r.ressentiClient ? { ressentiClient: r.ressentiClient as 1 | 2 | 3 | 4 } : {}),
    ...(r.chargePercue ? { chargePercue: r.chargePercue } : {}),
    ...(r.compteRenduCoach ? { compteRenduCoach: r.compteRenduCoach } : {}),
  }));

  return <AgendaPage initialSeances={initialSeances} />;
}

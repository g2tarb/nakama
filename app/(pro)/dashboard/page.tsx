import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { listPendingRequestsForPro } from '@/lib/queries/seances';
import type { PendingRequest } from '@/components/pro/pending-requests';

import { DashboardClient } from './_dashboard-client';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const rows = await listPendingRequestsForPro(user.id);
  const requests: PendingRequest[] = rows.map((r) => ({
    seanceId: r.id,
    sportif: r.sportif
      ? { id: r.sportif.id, prenom: r.sportif.prenom, nom: r.sportif.nom }
      : null,
    carteNom: r.carteNom,
    dateISO: r.dateDebut.toISOString(),
    dureeMinutes: r.dureeMinutes,
    tarif: r.tarif,
  }));

  return <DashboardClient pendingRequests={requests} />;
}

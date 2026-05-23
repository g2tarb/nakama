import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import {
  listPendingRequestsForPro,
  listSeancesForProWithSportif,
} from '@/lib/queries/seances';
import { getProById } from '@/lib/queries/pros';
import type { PendingRequest } from '@/components/pro/pending-requests';

import {
  DashboardClient,
  type DashboardSeance,
  type DashboardPro,
} from './_dashboard-client';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  // Profil pro réel — si pas encore créé, redirige vers l'onboarding
  const dbPro = await getProById(user.id);
  if (!dbPro) redirect('/inscription/pro');

  const [pendingRows, allSeances] = await Promise.all([
    listPendingRequestsForPro(user.id),
    listSeancesForProWithSportif(user.id),
  ]);

  const requests: PendingRequest[] = pendingRows.map((r) => ({
    seanceId: r.id,
    sportif: r.sportif
      ? { id: r.sportif.id, prenom: r.sportif.prenom, nom: r.sportif.nom }
      : null,
    carteNom: r.carteNom,
    dateISO: r.dateDebut.toISOString(),
    dureeMinutes: r.dureeMinutes,
    tarif: r.tarif,
  }));

  // Séances du jour pour la section "Aujourd'hui"
  const today = new Date();
  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  const todaySeances: DashboardSeance[] = allSeances
    .filter(
      (s) =>
        s.dateDebut >= startOfDay && s.dateDebut <= endOfDay && s.statut !== 'annulee',
    )
    .map((s) => ({
      id: s.id,
      sportifNom: s.sportif ? `${s.sportif.prenom} ${s.sportif.nom}` : 'Client',
      carteNom: s.carteNom,
      dateISO: s.dateDebut.toISOString(),
      dureeMinutes: s.dureeMinutes,
      statut: s.statut,
    }));

  const pro: DashboardPro = {
    id: dbPro.id,
    prenom: dbPro.prenom,
    note: dbPro.note ?? 0,
    nbAvis: dbPro.nbAvis ?? 0,
  };

  return (
    <DashboardClient pro={pro} pendingRequests={requests} todaySeances={todaySeances} />
  );
}

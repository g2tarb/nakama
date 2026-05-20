import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { listSeancesForSportifWithPro } from '@/lib/queries/seances';

import { RdvClient, type RdvSeance } from './_rdv-client';

export default async function RdvPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'sportif') redirect('/dashboard');

  const rows = await listSeancesForSportifWithPro(user.id);
  const seances: RdvSeance[] = rows.map((r) => ({
    id: r.id,
    proId: r.proId,
    dateISO: r.dateDebut.toISOString(),
    dureeMinutes: r.dureeMinutes,
    lieu: r.lieu ?? '',
    tarif: r.tarif,
    statut: r.statut,
    carteNom: r.carteNom,
    pro: r.pro
      ? {
          id: r.pro.id,
          prenom: r.pro.prenom,
          nom: r.pro.nom,
          photoUrl: r.pro.photoUrl,
          ville: r.pro.ville,
        }
      : null,
  }));

  return <RdvClient seances={seances} />;
}

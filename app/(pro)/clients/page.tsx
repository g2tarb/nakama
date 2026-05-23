import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { listSeancesForProWithSportif } from '@/lib/queries/seances';
import { db } from '@/lib/db/client';
import { sportifProfiles } from '@/lib/db/schema';
import { inArray } from 'drizzle-orm';
import { SPORTS_DISPONIBLES } from '@/lib/constants';

import ClientsPage, { type ClientRow } from './_clients-client';

export default async function ClientsServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const rows = await listSeancesForProWithSportif(user.id);

  // Agrège les sportifs uniques avec compteur de séances + dernière séance terminée
  const sportifAgg = new Map<
    string,
    { nbSeances: number; lastTermineeISO: string | null }
  >();
  for (const r of rows) {
    const cur = sportifAgg.get(r.sportifId) ?? {
      nbSeances: 0,
      lastTermineeISO: null,
    };
    cur.nbSeances += 1;
    if (r.statut === 'terminee') {
      const iso = r.dateDebut.toISOString();
      if (!cur.lastTermineeISO || iso > cur.lastTermineeISO) {
        cur.lastTermineeISO = iso;
      }
    }
    sportifAgg.set(r.sportifId, cur);
  }

  if (sportifAgg.size === 0) return <ClientsPage clients={[]} />;

  const sportifIds = Array.from(sportifAgg.keys());
  const sportifsRows = await db
    .select()
    .from(sportifProfiles)
    .where(inArray(sportifProfiles.id, sportifIds));

  const clients: ClientRow[] = sportifsRows.map((s) => {
    const agg = sportifAgg.get(s.id)!;
    const sport = s.sports?.[0];
    const sportLabel =
      SPORTS_DISPONIBLES.find((sp) => sp.value === sport)?.label ?? sport ?? null;
    return {
      id: s.id,
      prenom: s.prenom,
      nom: s.nom,
      photoUrl: s.photoUrl,
      sportLabel,
      nbSeances: agg.nbSeances,
      lastSeanceISO: agg.lastTermineeISO,
      clientDepuisISO: s.createdAt.toISOString(),
    };
  });

  // Tri : actifs en premier, puis par dernière séance desc
  clients.sort((a, b) => {
    if (!!a.lastSeanceISO !== !!b.lastSeanceISO) return a.lastSeanceISO ? -1 : 1;
    if (a.lastSeanceISO && b.lastSeanceISO) {
      return b.lastSeanceISO.localeCompare(a.lastSeanceISO);
    }
    return 0;
  });

  return <ClientsPage clients={clients} />;
}

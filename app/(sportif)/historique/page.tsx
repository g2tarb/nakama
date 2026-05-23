import { redirect } from 'next/navigation';
import { and, desc, eq, inArray } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances, proProfiles, sportifProfiles } from '@/lib/db/schema';
import { listAvisBySportif } from '@/lib/queries/avis';

import HistoriquePage, { type HistoriqueItem } from './_historique-client';

export default async function HistoriqueServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'sportif') redirect('/dashboard');

  // Prénom du sportif pour l'header
  const [profile] = await db
    .select({ prenom: sportifProfiles.prenom })
    .from(sportifProfiles)
    .where(eq(sportifProfiles.id, user.id))
    .limit(1);

  const rows = await db
    .select()
    .from(seances)
    .where(and(eq(seances.sportifId, user.id), eq(seances.statut, 'terminee')))
    .orderBy(desc(seances.dateDebut))
    .limit(50);

  if (rows.length === 0) {
    return <HistoriquePage prenom={profile?.prenom ?? 'Toi'} items={[]} />;
  }

  const proIds = Array.from(new Set(rows.map((r) => r.proId)));
  const [prosRows, avisRows] = await Promise.all([
    db
      .select({
        id: proProfiles.id,
        prenom: proProfiles.prenom,
        nom: proProfiles.nom,
        photoUrl: proProfiles.photoUrl,
      })
      .from(proProfiles)
      .where(inArray(proProfiles.id, proIds)),
    listAvisBySportif(user.id),
  ]);

  const proMap = new Map(prosRows.map((p) => [p.id, p]));
  const avisSeanceIds = new Set(avisRows.map((a) => a.seanceId));

  const items: HistoriqueItem[] = rows.map((r) => {
    const pro = proMap.get(r.proId);
    return {
      id: r.id,
      proId: r.proId,
      proPrenom: pro?.prenom ?? 'Pro',
      proNom: pro?.nom ?? '',
      proPhotoUrl: pro?.photoUrl ?? null,
      dateISO: r.dateDebut.toISOString(),
      dureeMinutes: r.dureeMinutes,
      lieu: r.lieu,
      ressentiClient:
        r.ressentiClient && r.ressentiClient >= 1 && r.ressentiClient <= 4
          ? (r.ressentiClient as 1 | 2 | 3 | 4)
          : null,
      compteRenduCoach: r.compteRenduCoach,
      hasAvis: avisSeanceIds.has(r.id),
    };
  });

  return <HistoriquePage prenom={profile?.prenom ?? 'Toi'} items={items} />;
}

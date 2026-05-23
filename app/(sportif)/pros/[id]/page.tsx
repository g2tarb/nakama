import { notFound, redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { getProWithCartes } from '@/lib/queries/pros';
import { getSportifProfile } from '@/lib/queries/sportif';
import { dbProToUiPro } from '@/lib/queries/adapters';
import { computeMatchScore } from '@/lib/matching';
import { db } from '@/lib/db/client';
import { avis, sportifProfiles } from '@/lib/db/schema';
import type { CarteService, Format, Sport, Avis } from '@/types';

import FicheProClient from './_fiche-client';

export default async function FicheProServerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');

  const { pro: dbPro, cartes: dbCartes } = await getProWithCartes(id);
  if (!dbPro) notFound();

  // Charge les avis publics du pro avec le prénom du sportif (initiale du nom seulement)
  const avisRows = await db
    .select()
    .from(avis)
    .where(eq(avis.proId, id))
    .orderBy(desc(avis.createdAt))
    .limit(20);

  let sportifNames: Map<string, { prenom: string; nom: string }> = new Map();
  if (avisRows.length > 0) {
    const sportifIds = Array.from(new Set(avisRows.map((a) => a.sportifId)));
    const rows = await db
      .select({
        id: sportifProfiles.id,
        prenom: sportifProfiles.prenom,
        nom: sportifProfiles.nom,
      })
      .from(sportifProfiles)
      .where(inArray(sportifProfiles.id, sportifIds));
    sportifNames = new Map(rows.map((r) => [r.id, { prenom: r.prenom, nom: r.nom }]));
  }

  const proUi = dbProToUiPro(dbPro);
  const cartesUi: CarteService[] = dbCartes.map((c) => ({
    id: c.id,
    nom: c.nom,
    sport: c.sport as Sport,
    description: c.description ?? '',
    tarifHeure: c.tarifHeure,
    dureeMinutes: c.dureeMinutes,
    tags: c.tags ?? [],
    format: (c.format ?? 'presentiel') as Format,
    actif: c.actif,
    nbReservations: c.nbReservations,
    caGenere: c.caGenere,
  }));
  const avisUi: Avis[] = avisRows.map((a) => {
    const author = sportifNames.get(a.sportifId);
    const auteur = author ? `${author.prenom} ${author.nom.charAt(0)}.` : 'Anonyme';
    return {
      id: a.id,
      auteur,
      note: a.note,
      date: a.createdAt.toISOString(),
      commentaire: a.commentaire ?? '',
    };
  });

  // Calcule le score matching côté serveur si l'user est un sportif
  let matchScore: number | null = null;
  if (user.role === 'sportif') {
    const sportifProfile = await getSportifProfile(user.id);
    if (sportifProfile) {
      // Adapter le profil DB vers le format UI Sportif pour computeMatchScore
      const sportifUi = {
        id: sportifProfile.id,
        prenom: sportifProfile.prenom,
        nom: sportifProfile.nom,
        photo: sportifProfile.photoUrl ?? '',
        age: sportifProfile.age ?? 0,
        genre: (sportifProfile.genre ?? 'autre') as 'homme' | 'femme' | 'autre',
        niveau: (sportifProfile.niveau ?? 'debutant') as
          | 'debutant'
          | 'intermediaire'
          | 'avance',
        objectifs: (sportifProfile.objectifs ?? []) as never[],
        sports: (sportifProfile.sports ?? []) as Sport[],
        frequence: (sportifProfile.frequence ?? '1x') as '1x' | '2-3x' | '4+',
        ville: sportifProfile.ville ?? '',
        codePostal: sportifProfile.codePostal ?? '',
        rayonKm: sportifProfile.rayonKm ?? 10,
        budgetMin: sportifProfile.budgetMin ?? 0,
        budgetMax: sportifProfile.budgetMax ?? 999,
        vibe: {
          pedagogieDiscipline: sportifProfile.vibePedagogie ?? 5,
          suiviAutonomie: sportifProfile.vibeSuivi ?? 5,
          dataRessenti: sportifProfile.vibeData ?? 5,
        },
        bio: sportifProfile.bio ?? '',
      };
      const result = computeMatchScore(sportifUi as never, {
        ...proUi,
        cartesServices: cartesUi,
        avis: avisUi,
      });
      matchScore = result?.scoreTotal ?? null;
    }
  }

  return (
    <FicheProClient
      pro={{ ...proUi, cartesServices: cartesUi, avis: avisUi }}
      matchScore={matchScore}
    />
  );
}

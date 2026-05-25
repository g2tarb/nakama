import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { and, asc, eq } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances, sportifProfiles } from '@/lib/db/schema';
import { SPORTS_DISPONIBLES } from '@/lib/constants';
import {
  getHistoriqueSeancesForSportif,
  getInfosSanteForSportif,
  getNotesCoachForSportif,
  getProgressionsForSportif,
} from '@/lib/queries/fiche-athlete';

import { FicheAthleteHeader } from '@/components/pro/fiche-athlete/header';
import { FicheAthleteClient } from './_fiche-athlete-client';

export default async function ClientFichePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const [client] = await db
    .select()
    .from(sportifProfiles)
    .where(eq(sportifProfiles.id, id))
    .limit(1);
  if (!client) notFound();

  // Vérif accès : ce client doit avoir au moins une séance avec ce pro.
  const proSeances = await db
    .select()
    .from(seances)
    .where(and(eq(seances.proId, user.id), eq(seances.sportifId, id)))
    .orderBy(asc(seances.dateDebut));

  if (proSeances.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[640px] px-4 py-12 text-center">
        <p className="text-text-secondary">
          Aucune séance partagée avec ce sportif pour le moment.
        </p>
        <Link
          href="/clients"
          className="text-accent-gold mt-4 inline-block text-sm hover:underline"
        >
          ← Retour aux clients
        </Link>
      </div>
    );
  }

  // Fetch data 4 tabs en parallèle
  const [infosSante, notes, progressions, historique] = await Promise.all([
    getInfosSanteForSportif(id, user.id).catch(() => []),
    getNotesCoachForSportif(id, user.id).catch(() => []),
    getProgressionsForSportif(id, user.id).catch(() => []),
    getHistoriqueSeancesForSportif(id, user.id).catch(() => []),
  ]);

  const sportPrincipal = (() => {
    const first = client.sports?.[0];
    if (!first) return null;
    return SPORTS_DISPONIBLES.find((s) => s.value === first)?.label ?? first;
  })();

  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 py-6 lg:px-10 lg:py-8">
      <FicheAthleteHeader
        sportifId={client.id}
        prenom={client.prenom}
        nom={client.nom}
        photoUrl={client.photoUrl}
        age={client.age}
        ville={client.ville}
        sportPrincipal={sportPrincipal}
        clientDepuisISO={client.createdAt.toISOString()}
        nbSeances={proSeances.length}
      />

      <FicheAthleteClient
        sportifId={id}
        infosSante={infosSante}
        notes={notes}
        progressions={progressions}
        historique={historique}
      />
    </div>
  );
}

import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { proProfiles } from '@/lib/db/schema';
import type { Formule } from '@/types';

import ParametresPage from './_parametres-client';

export default async function ParametresServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const [profile] = await db
    .select({
      formule: proProfiles.formule,
      photoUrl: proProfiles.photoUrl,
      prenom: proProfiles.prenom,
      nom: proProfiles.nom,
    })
    .from(proProfiles)
    .where(eq(proProfiles.id, user.id))
    .limit(1);

  const initialFormule: Formule = (profile?.formule ?? 'standard') as Formule;
  return (
    <ParametresPage
      initialFormule={initialFormule}
      photoUrl={profile?.photoUrl ?? null}
      prenom={profile?.prenom ?? 'Toi'}
      nom={profile?.nom ?? ''}
    />
  );
}

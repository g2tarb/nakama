import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { getSportifProfile } from '@/lib/queries/sportif';

import ProfilHubPage, { type ProfilSportif } from './_profil-client';

export default async function ProfilServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'sportif') redirect('/dashboard');

  const profile = await getSportifProfile(user.id);

  // Fallback minimal si pas encore d'onboarding terminé
  const sportif: ProfilSportif = profile
    ? {
        prenom: profile.prenom,
        nom: profile.nom,
        age: profile.age ?? null,
        ville: profile.ville ?? null,
        photoUrl: profile.photoUrl ?? null,
      }
    : {
        prenom: 'Toi',
        nom: '',
        age: null,
        ville: null,
        photoUrl: null,
      };

  return <ProfilHubPage sportif={sportif} />;
}

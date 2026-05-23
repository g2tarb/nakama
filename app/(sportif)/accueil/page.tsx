import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { getSportifProfile } from '@/lib/queries/sportif';

import AccueilSportifPage from './_accueil-client';

export default async function AccueilServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'sportif') redirect('/dashboard');

  const profile = await getSportifProfile(user.id);
  const prenom = profile?.prenom ?? 'toi';

  return <AccueilSportifPage prenom={prenom} />;
}

import { redirect } from 'next/navigation';
import { and, eq } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { cartesServices, proProfiles } from '@/lib/db/schema';
import type { CarteService, Sport, Format, Formule } from '@/types';

import CartesServicesPage from './_cartes-client';

export default async function CartesServicesServerPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const [profile] = await db
    .select({ formule: proProfiles.formule })
    .from(proProfiles)
    .where(eq(proProfiles.id, user.id))
    .limit(1);

  const rows = await db
    .select()
    .from(cartesServices)
    .where(and(eq(cartesServices.proId, user.id), eq(cartesServices.actif, true)));

  const initialCartes: CarteService[] = rows.map((c) => ({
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

  const formule: Formule = (profile?.formule ?? 'standard') as Formule;

  return <CartesServicesPage initialCartes={initialCartes} formule={formule} />;
}

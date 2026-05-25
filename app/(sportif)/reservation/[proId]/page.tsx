import { notFound } from 'next/navigation';

import { getProWithCartes } from '@/lib/queries/pros';
import { dbProToUiPro } from '@/lib/queries/adapters';
import type { CarteService, Format, Sport } from '@/types';

import { ReservationClient } from './_reservation-client';

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ proId: string }>;
}) {
  const { proId } = await params;
  const { pro: dbPro, cartes: dbCartes } = await getProWithCartes(proId);
  if (!dbPro) notFound();

  const pro = dbProToUiPro(dbPro);
  const cartes: CarteService[] = dbCartes.map((c) => ({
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

  return <ReservationClient pro={{ ...pro, cartesServices: cartes }} />;
}

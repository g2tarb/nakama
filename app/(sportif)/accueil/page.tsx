import { Suspense } from 'react';
import { redirect } from 'next/navigation';

import { getCurrentUser, isAuthConfigured } from '@/lib/auth/session';
import { getSportifProfile } from '@/lib/queries/sportif';
import { searchPros, listFeaturedPros } from '@/lib/queries/pros';
import { listSeancesForSportifWithPro } from '@/lib/queries/seances';
import { dbProToUiPro } from '@/lib/queries/adapters';
import { rankProsForSportif } from '@/lib/matching/server';
import { geocodeToCoords } from '@/lib/mapbox/geocode';
import { pros as mockPros } from '@/lib/mock-data';
import type { Pro } from '@/types';

import AccueilSportifPage from './_accueil-client';
import AccueilLoading from './loading';

export const dynamic = 'force-dynamic';

type Search = {
  sport?: string;
  ville?: string;
};

export default async function AccueilServerPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const sport = typeof sp.sport === 'string' ? sp.sport.trim() : '';
  const ville = typeof sp.ville === 'string' ? sp.ville.trim() : '';
  const hasActiveFilters = Boolean(sport || ville);

  // Mode mock si Supabase non configuré (démo sans .env).
  if (!isAuthConfigured()) {
    return (
      <Suspense fallback={<AccueilLoading />}>
        <AccueilSportifPage
          prenom="toi"
          initialPros={mockPros}
          featuredPros={mockPros.slice(0, 10)}
          nextSeance={null}
          scoreMap={{}}
          initialSport={sport}
          initialVille={ville}
        />
      </Suspense>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'sportif') redirect('/dashboard');

  const profile = await getSportifProfile(user.id);
  const prenom = profile?.prenom ?? 'toi';

  // Fetch pros vedettes (top par note) + prochaine séance du sportif
  const [featuredDb, mesSeances] = await Promise.all([
    listFeaturedPros(10).catch(() => []),
    listSeancesForSportifWithPro(user.id).catch(() => []),
  ]);
  const featuredPros: Pro[] = featuredDb.map((p) => dbProToUiPro(p));

  // Prochaine séance confirmée ou en attente à venir
  const now = Date.now();
  const upcomingSeance = mesSeances
    .filter(
      (s) =>
        (s.statut === 'confirmee' || s.statut === 'en_attente') &&
        s.dateDebut.getTime() > now,
    )
    .sort((a, b) => a.dateDebut.getTime() - b.dateDebut.getTime())[0];

  const nextSeance = upcomingSeance
    ? {
        proId: upcomingSeance.proId,
        proPrenom: upcomingSeance.pro?.prenom ?? 'Pro',
        proNom: upcomingSeance.pro?.nom ?? '',
        proSpecialite: '',
        dateISO: upcomingSeance.dateDebut.toISOString(),
        dureeMinutes: upcomingSeance.dureeMinutes,
        statut: upcomingSeance.statut,
      }
    : null;

  // Si aucun filtre actif : on évite l'appel DB de recherche, la vue curation
  // utilise les featuredPros depuis DB.
  if (!hasActiveFilters) {
    return (
      <Suspense fallback={<AccueilLoading />}>
        <AccueilSportifPage
          prenom={prenom}
          initialPros={[]}
          featuredPros={featuredPros}
          nextSeance={nextSeance}
          scoreMap={{}}
          initialSport={sport}
          initialVille={ville}
        />
      </Suspense>
    );
  }

  // Recherche : geocode → searchPros → rank par sportif
  let initialPros: Pro[] = [];
  let scoreMap: Record<string, number> = {};

  try {
    let center: { lat: number; lng: number } | null = null;
    let rayonKm = 50;

    if (ville) {
      center = await geocodeToCoords(null, ville);
    }
    if (!center && profile?.lat != null && profile?.lng != null) {
      center = { lat: profile.lat, lng: profile.lng };
      rayonKm = profile.rayonKm ?? 10;
    }

    const rows = await searchPros({
      limit: 100,
      ...(center
        ? { centerLat: center.lat, centerLng: center.lng, rayonKm: rayonKm + 50 }
        : {}),
    });
    initialPros = rows.map((r) => dbProToUiPro(r.pro));

    if (profile) {
      const matches = await rankProsForSportif(profile, 100);
      scoreMap = Object.fromEntries(matches.map((m) => [m.proId, m.scoreTotal]));
    }
  } catch (err) {
    console.error('[accueil/search] DB error, fallback mocks:', err);
    initialPros = mockPros;
  }

  if (initialPros.length === 0) {
    initialPros = mockPros;
  }

  return (
    <Suspense fallback={<AccueilLoading />}>
      <AccueilSportifPage
        prenom={prenom}
        initialPros={initialPros}
        featuredPros={featuredPros}
        nextSeance={nextSeance}
        scoreMap={scoreMap}
        initialSport={sport}
        initialVille={ville}
      />
    </Suspense>
  );
}

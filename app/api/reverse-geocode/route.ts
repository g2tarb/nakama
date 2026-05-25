import { NextResponse } from 'next/server';

import { reverseGeocode } from '@/lib/mapbox/geocode';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get('lat'));
  const lng = Number(searchParams.get('lng'));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: 'Coordonnées invalides (lat,lng requis)' },
      { status: 400 },
    );
  }
  // Basique sanity check : France métro ≈ lat 41-51 / lng -5 - 10. On laisse une marge.
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return NextResponse.json({ error: 'Coordonnées hors borne' }, { status: 400 });
  }

  try {
    const result = await reverseGeocode(lat, lng);
    if (!result) {
      return NextResponse.json(
        { error: 'Impossible de déterminer la ville pour ces coordonnées' },
        { status: 404 },
      );
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error('[api/reverse-geocode] erreur Mapbox', err);
    return NextResponse.json(
      { error: 'Erreur du service de géocodage' },
      { status: 502 },
    );
  }
}

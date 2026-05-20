import { config } from 'dotenv';
config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { eq, or } from 'drizzle-orm';

import * as schema from '../lib/db/schema';

const DATABASE_URL = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!;
const sql = postgres(DATABASE_URL, { prepare: false, max: 3 });
const db = drizzle(sql, { schema });

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function main() {
  console.log('🔍 Recherche des comptes Karim et Alice…\n');

  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const karim = list?.users.find((u) => u.email?.includes('karim-hassan'));
  const alice = list?.users.find((u) => u.email?.includes('alice-leclerc'));

  if (!karim) console.log('❌ Karim non trouvé');
  if (!alice) console.log('❌ Alice non trouvée');
  if (!karim || !alice) {
    await sql.end();
    return;
  }

  console.log('👤 Karim auth.user.id =', karim.id);
  console.log('👤 Alice auth.user.id =', alice.id);

  // Sportif profile Karim
  const [karimProfile] = await db
    .select()
    .from(schema.sportifProfiles)
    .where(eq(schema.sportifProfiles.id, karim.id));
  console.log('\n📊 Karim sportif_profile :');
  if (!karimProfile) {
    console.log('   ❌ AUCUN profil sportif en DB !');
  } else {
    console.log('   prenom    :', karimProfile.prenom);
    console.log('   ville     :', karimProfile.ville);
    console.log('   lat/lng   :', karimProfile.lat, karimProfile.lng);
    console.log('   rayonKm   :', karimProfile.rayonKm);
    console.log('   sports    :', karimProfile.sports);
  }

  // Pro profile Alice
  const [aliceProfile] = await db
    .select()
    .from(schema.proProfiles)
    .where(eq(schema.proProfiles.id, alice.id));
  console.log('\n📊 Alice pro_profile :');
  if (!aliceProfile) {
    console.log('   ❌ AUCUN profil pro en DB !');
  } else {
    console.log('   prenom    :', aliceProfile.prenom);
    console.log('   ville     :', aliceProfile.ville);
    console.log('   lat/lng   :', aliceProfile.lat, aliceProfile.lng);
    console.log('   sports    :', aliceProfile.sports);
    console.log('   specialite:', aliceProfile.specialite);
    console.log('   actif     :', aliceProfile.actif);
    console.log('   tarifMin  :', aliceProfile.tarifMin);
  }

  // Cartes services Alice
  const aliceCartes = await db
    .select()
    .from(schema.cartesServices)
    .where(eq(schema.cartesServices.proId, alice.id));
  console.log('\n💳 Cartes services Alice :', aliceCartes.length);
  aliceCartes.forEach((c) =>
    console.log(`   - ${c.nom} (${c.sport}) ${c.tarifHeure}€ actif=${c.actif}`),
  );

  // Conversations existantes
  const convsKarim = await db
    .select()
    .from(schema.conversations)
    .where(
      or(
        eq(schema.conversations.sportifId, karim.id),
        eq(schema.conversations.proId, karim.id),
      ),
    );
  console.log('\n💬 Conversations Karim :', convsKarim.length);
  for (const c of convsKarim) {
    console.log(
      `   conv.id=${c.id.slice(0, 8)}… proId=${c.proId.slice(0, 8)}… sportifId=${c.sportifId.slice(0, 8)}…`,
    );
  }

  // Distance Karim → Alice
  if (
    karimProfile?.lat != null &&
    karimProfile?.lng != null &&
    aliceProfile?.lat != null &&
    aliceProfile?.lng != null
  ) {
    const R = 6371;
    const dLat = ((aliceProfile.lat - karimProfile.lat) * Math.PI) / 180;
    const dLng = ((aliceProfile.lng - karimProfile.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((karimProfile.lat * Math.PI) / 180) *
        Math.cos((aliceProfile.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    const distance = 2 * R * Math.asin(Math.sqrt(a));
    console.log(`\n📍 Distance Karim → Alice : ${distance.toFixed(2)} km`);
    console.log(
      `   Rayon recherche Karim : ${karimProfile.rayonKm}km +50 (boost) = ${(karimProfile.rayonKm ?? 10) + 50}km`,
    );
    console.log(
      `   ${distance <= (karimProfile.rayonKm ?? 10) + 50 ? '✅ DANS le rayon' : '❌ HORS du rayon'}`,
    );
  } else {
    console.log('\n⚠️ Coords manquantes → recherche distance impossible');
  }

  await sql.end();
}

main().catch((e) => {
  console.error(e);
  sql.end().finally(() => process.exit(1));
});

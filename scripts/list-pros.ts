import { config } from 'dotenv';
config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { desc, eq, inArray } from 'drizzle-orm';

import * as schema from '../lib/db/schema';

const sql = postgres(process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!, {
  prepare: false,
  max: 3,
});
const db = drizzle(sql, { schema });

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://nakama-brown.vercel.app';

async function main() {
  console.log('🔍 Pros disponibles pour test visuel\n');

  // Liste les pros actifs, tri par note décroissante
  const pros = await db
    .select()
    .from(schema.proProfiles)
    .where(eq(schema.proProfiles.actif, true))
    .orderBy(desc(schema.proProfiles.note))
    .limit(15);

  // Compte les cartes services et avis pour chaque pro
  const proIds = pros.map((p) => p.id);
  const cartesCount = await db
    .select({
      proId: schema.cartesServices.proId,
    })
    .from(schema.cartesServices)
    .where(inArray(schema.cartesServices.proId, proIds));
  const avisCount = await db
    .select({ proId: schema.avis.proId })
    .from(schema.avis)
    .where(inArray(schema.avis.proId, proIds));

  // Récupère les emails (pour login si besoin)
  const { data: usersList } = await admin.auth.admin.listUsers({ perPage: 200 });
  const emailMap = new Map(usersList?.users.map((u) => [u.id, u.email]) ?? []);

  console.log(
    '|n°| Prénom Nom | Spécialité | Ville | Photo | Cartes | Avis | URL fiche'.padEnd(60),
  );
  console.log('-'.repeat(140));

  pros.forEach((p, i) => {
    const nbCartes = cartesCount.filter((c) => c.proId === p.id).length;
    const nbAvis = avisCount.filter((a) => a.proId === p.id).length;
    const email = emailMap.get(p.id) ?? '???';
    const photo = p.photoUrl ? '📷' : '—';
    const url = `${APP_URL}/pros/${p.id}`;
    console.log(
      `${String(i + 1).padStart(2)}| ${(p.prenom + ' ' + p.nom).padEnd(22)} | ${(p.specialite ?? '').padEnd(20)} | ${(p.ville ?? '').padEnd(20)} | ${photo} | ${String(nbCartes).padStart(2)} | ${String(nbAvis).padStart(2)} | ${url}`,
    );
    console.log(`   email: ${email}`);
  });

  await sql.end();
}

main().catch((e) => {
  console.error(e);
  sql.end().finally(() => process.exit(1));
});

/**
 * Smoke test du flow RDV complet en local
 * ----------------------------------------
 * Simule : sportif réserve → pro accepte → message échangé → avis créé
 * Tout via les queries Drizzle (bypass des server actions car celles-ci
 * exigent un cookie de session).
 *
 *   pnpm tsx scripts/smoke-flow.ts
 *
 * Crée 2 comptes auth.users factices puis nettoie à la fin.
 */
import { config } from 'dotenv';
config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { and, eq, sql as drizzleSql } from 'drizzle-orm';

import * as schema from '../lib/db/schema';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const DATABASE_URL = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!;

const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const sql = postgres(DATABASE_URL, { prepare: false, max: 5 });
const db = drizzle(sql, { schema });

const TS = Date.now();
const SPORTIF_EMAIL = `smoke-sportif-${TS}@nakama-demo.local`;
const PRO_EMAIL = `smoke-pro-${TS}@nakama-demo.local`;
const PASSWORD = 'smoke-test-2026';

type CleanupItem = {
  type: 'auth' | 'avis' | 'msg' | 'conv' | 'seance' | 'carte';
  id: string;
};
const cleanup: CleanupItem[] = [];

async function main() {
  console.log('━'.repeat(60));
  console.log('🧪 Smoke test flow RDV — Nakama');
  console.log('━'.repeat(60));

  // ─── 1. Création des comptes ───────────────────────────────────────
  console.log('\n[1/8] Création comptes auth + profils…');

  const { data: sportifAuth, error: e1 } = await admin.auth.admin.createUser({
    email: SPORTIF_EMAIL,
    password: PASSWORD,
    email_confirm: true,
  });
  if (e1 || !sportifAuth.user) throw new Error(`Sportif auth: ${e1?.message}`);
  cleanup.push({ type: 'auth', id: sportifAuth.user.id });

  const { data: proAuth, error: e2 } = await admin.auth.admin.createUser({
    email: PRO_EMAIL,
    password: PASSWORD,
    email_confirm: true,
  });
  if (e2 || !proAuth.user) throw new Error(`Pro auth: ${e2?.message}`);
  cleanup.push({ type: 'auth', id: proAuth.user.id });

  const sportifId = sportifAuth.user.id;
  const proId = proAuth.user.id;
  console.log(`   sportif.id = ${sportifId.slice(0, 8)}…`);
  console.log(`   pro.id     = ${proId.slice(0, 8)}…`);

  // user_roles
  await db
    .insert(schema.userRoles)
    .values([
      { userId: sportifId, role: 'sportif' },
      { userId: proId, role: 'pro' },
    ])
    .onConflictDoNothing();

  // sportif_profiles
  await db.insert(schema.sportifProfiles).values({
    id: sportifId,
    prenom: 'Smoke',
    nom: 'Sportif',
    age: 30,
    genre: 'homme',
    niveau: 'intermediaire',
    ville: 'Paris',
  });

  // pro_profiles
  await db.insert(schema.proProfiles).values({
    id: proId,
    prenom: 'Smoke',
    nom: 'Coach',
    specialite: 'coach_sportif',
    sports: ['musculation'],
    formats: ['presentiel'],
    ville: 'Paris',
    tarifMin: 50,
    tarifMax: 80,
    note: 0,
    nbAvis: 0,
  });

  // carte service
  const [carte] = await db
    .insert(schema.cartesServices)
    .values({
      proId,
      nom: 'Séance test',
      sport: 'musculation',
      description: 'Smoke test session',
      tarifHeure: 60,
      dureeMinutes: 60,
      format: 'presentiel',
    })
    .returning();
  if (!carte) throw new Error('Carte non créée');
  cleanup.push({ type: 'carte', id: carte.id });
  console.log(`   carte.id   = ${carte.id.slice(0, 8)}…`);

  // ─── 2. bookSeance ─────────────────────────────────────────────────
  console.log('\n[2/8] Réservation sportif → pro (statut en_attente)…');
  const dateDebut = new Date(Date.now() + 24 * 3600 * 1000); // J+1
  const [seance] = await db
    .insert(schema.seances)
    .values({
      proId,
      sportifId,
      carteServiceId: carte.id,
      dateDebut,
      dureeMinutes: 60,
      tarif: 60,
      lieu: 'Paris',
      statut: 'en_attente',
    })
    .returning();
  if (!seance) throw new Error('Séance non créée');
  cleanup.push({ type: 'seance', id: seance.id });
  console.log(`   seance.id  = ${seance.id.slice(0, 8)}… statut=en_attente ✅`);

  // ─── 3. listPendingRequestsForPro ───────────────────────────────────
  console.log('\n[3/8] Vérif : le pro voit la demande dans listPendingRequestsForPro…');
  const pendingRows = await db
    .select()
    .from(schema.seances)
    .where(and(eq(schema.seances.proId, proId), eq(schema.seances.statut, 'en_attente')));
  if (pendingRows.length !== 1)
    throw new Error(`Attendu 1 demande, reçu ${pendingRows.length}`);
  console.log(`   ✅ ${pendingRows.length} demande en attente côté pro`);

  // ─── 4. acceptSeance ────────────────────────────────────────────────
  console.log('\n[4/8] Pro accepte → statut confirmee…');
  const [accepted] = await db
    .update(schema.seances)
    .set({ statut: 'confirmee' })
    .where(eq(schema.seances.id, seance.id))
    .returning();
  if (!accepted || accepted.statut !== 'confirmee') throw new Error('Accept failed');
  console.log(`   ✅ statut=${accepted.statut}`);

  // ─── 5. getOrCreateConversation + sendMessage ──────────────────────
  console.log('\n[5/8] Création conversation + envoi message…');
  const [conv] = await db
    .insert(schema.conversations)
    .values({ proId, sportifId })
    .returning();
  if (!conv) throw new Error('Conv non créée');
  cleanup.push({ type: 'conv', id: conv.id });

  const [msg] = await db
    .insert(schema.messages)
    .values({
      conversationId: conv.id,
      authorId: sportifId,
      contenu: 'Salut, hâte de bosser avec toi !',
    })
    .returning();
  if (!msg) throw new Error('Msg non envoyé');
  cleanup.push({ type: 'msg', id: msg.id });
  console.log(`   ✅ conv.id=${conv.id.slice(0, 8)}… msg envoyé`);

  // ─── 6. listMessages ────────────────────────────────────────────────
  console.log('\n[6/8] Vérif : listMessages renvoie bien le message…');
  const msgRows = await db
    .select()
    .from(schema.messages)
    .where(eq(schema.messages.conversationId, conv.id));
  if (msgRows.length !== 1) throw new Error(`Attendu 1 msg, reçu ${msgRows.length}`);
  console.log(`   ✅ ${msgRows.length} message en DB`);

  // ─── 7. completeSeance ──────────────────────────────────────────────
  console.log('\n[7/8] Séance terminée + avis créé…');
  await db
    .update(schema.seances)
    .set({ statut: 'terminee' })
    .where(eq(schema.seances.id, seance.id));

  const [avisRow] = await db
    .insert(schema.avis)
    .values({
      proId,
      sportifId,
      seanceId: seance.id,
      note: 5,
      commentaire: 'Coach au top !',
    })
    .returning();
  if (!avisRow) throw new Error('Avis non créé');
  cleanup.push({ type: 'avis', id: avisRow.id });

  // Recalcule note moyenne pro
  const stats = await db
    .select({
      moyenne: drizzleSql<number>`avg(${schema.avis.note})::float`,
      total: drizzleSql<number>`count(*)::int`,
    })
    .from(schema.avis)
    .where(eq(schema.avis.proId, proId));
  await db
    .update(schema.proProfiles)
    .set({
      note: Number(stats[0]?.moyenne ?? 0),
      nbAvis: Number(stats[0]?.total ?? 0),
    })
    .where(eq(schema.proProfiles.id, proId));

  const [updatedPro] = await db
    .select()
    .from(schema.proProfiles)
    .where(eq(schema.proProfiles.id, proId));
  console.log(`   ✅ pro.note=${updatedPro?.note} pro.nbAvis=${updatedPro?.nbAvis}`);

  // ─── 8. Récap ───────────────────────────────────────────────────────
  console.log('\n[8/8] Récap final côté DB :');
  const finalSeance = await db
    .select()
    .from(schema.seances)
    .where(eq(schema.seances.id, seance.id));
  console.log(`   seance.statut = ${finalSeance[0]?.statut}`);
  console.log(`   avis count    = ${updatedPro?.nbAvis}`);
  console.log(`   avis moyenne  = ${updatedPro?.note}`);

  console.log('\n✅ Tous les checks DB passent.');
}

async function cleanupAll() {
  console.log('\n🧹 Cleanup…');
  // Ordre inverse : avis → msg → conv → seance → carte → auth (cascade règle le reste)
  for (const item of cleanup.reverse()) {
    try {
      if (item.type === 'auth') {
        await admin.auth.admin.deleteUser(item.id);
      } else if (item.type === 'avis') {
        await db.delete(schema.avis).where(eq(schema.avis.id, item.id));
      } else if (item.type === 'msg') {
        await db.delete(schema.messages).where(eq(schema.messages.id, item.id));
      } else if (item.type === 'conv') {
        await db.delete(schema.conversations).where(eq(schema.conversations.id, item.id));
      } else if (item.type === 'seance') {
        await db.delete(schema.seances).where(eq(schema.seances.id, item.id));
      } else if (item.type === 'carte') {
        await db
          .delete(schema.cartesServices)
          .where(eq(schema.cartesServices.id, item.id));
      }
    } catch (e) {
      console.warn(
        `   ⚠️ cleanup ${item.type}/${item.id.slice(0, 8)} : ${(e as Error).message}`,
      );
    }
  }
  console.log('   ✅ Cleanup terminé');
}

main()
  .catch((e) => {
    console.error('\n❌ Smoke test failed :', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanupAll().catch((e) => console.error('Cleanup failed:', e));
    await sql.end();
    process.exit();
  });

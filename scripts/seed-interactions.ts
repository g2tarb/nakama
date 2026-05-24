/**
 * Seed d'interactions réalistes pour la démo
 * --------------------------------------------
 * Pour 5 pros choisis et ~10 sportifs seed, crée :
 *  - 2-4 séances par couple (mix terminée / confirmée / en_attente)
 *  - 1 conversation par couple avec 4-6 messages
 *  - 1-2 avis par pro (sur les séances terminées)
 *
 * Idempotent : ne re-crée pas si des avis/messages existent déjà.
 *
 *   pnpm tsx scripts/seed-interactions.ts
 */
import { config } from 'dotenv';
config({ path: '.env.local' });

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { and, eq, desc, sql as drizzleSql } from 'drizzle-orm';

import * as schema from '../lib/db/schema';

const DATABASE_URL = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!;
const sql = postgres(DATABASE_URL, { prepare: false, max: 5 });
const db = drizzle(sql, { schema });

// 5 pros choisis pour la démo (top par note)
const FEATURED_PRO_EMAILS = [
  'pro-julie-martin@nakama-demo.local',
  'pro-sebastien-roux@nakama-demo.local',
  'pro-nathalie-petit@nakama-demo.local',
  'pro-lea-chen@nakama-demo.local',
  'pro-amina-benali@nakama-demo.local',
];

// 10 sportifs pour les interactions
const FEATURED_SPORTIF_EMAILS = [
  'sportif-karim-hassan@nakama-demo.local',
  'sportif-emma-garcia@nakama-demo.local',
  'sportif-sofia-marchetti@nakama-demo.local',
  'sportif-antoine-lefebvre@nakama-demo.local',
  'sportif-lea-chenais@nakama-demo.local',
  'sportif-thomas-leroy@nakama-demo.local',
  'sportif-nicolas-rousseau@nakama-demo.local',
  'sportif-camille-blanc@nakama-demo.local',
  'sportif-mateo-fontaine@nakama-demo.local',
  'sportif-yasmine-bouhassoun@nakama-demo.local',
];

const COACH_MESSAGES = [
  'Salut ! Merci pour ta réservation, on va faire un super boulot ensemble.',
  'Pense à bien t’hydrater avant la séance et prends une tenue confortable.',
  'Tu peux me dire quel est ton objectif principal pour les prochaines semaines ?',
  'Top, à demain ! On commence par un échauffement progressif.',
  'Super séance hier ! Tu as bien tenu sur les exercices de gainage.',
];

const SPORTIF_MESSAGES = [
  'Salut, hâte de commencer !',
  'Parfait, je note. À demain.',
  "Mon objectif c'est de reprendre une activité régulière et perdre quelques kilos.",
  'Top, motivée pour la suite.',
  'Merci pour la séance, je suis crevé(e) mais content(e) du résultat.',
];

const AVIS_COMMENTAIRES = [
  "Coach très à l'écoute, parfait pour reprendre en douceur. Je recommande !",
  "Séance intense mais bien encadrée. On voit vraiment qu'il maîtrise son sujet.",
  'Excellente approche pédagogique, je sens déjà la progression.',
  'Pro et bienveillant. Les exercices sont bien adaptés à mon niveau.',
  "Vraiment top, j'ai retrouvé la motivation grâce à toi !",
];

function pick<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => 0.5 - Math.random()).slice(0, n);
}
function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

async function getUserIdByEmail(email: string): Promise<string | null> {
  const rows = await sql<{ id: string }[]>`
    SELECT id FROM auth.users WHERE email = ${email} LIMIT 1
  `;
  return rows[0]?.id ?? null;
}

async function main() {
  console.log('🌱 Seed interactions démo\n');

  // Map email → user_id
  const proIds: Record<string, string> = {};
  for (const email of FEATURED_PRO_EMAILS) {
    const id = await getUserIdByEmail(email);
    if (!id) console.warn(`⚠️  Pro non trouvé : ${email}`);
    else proIds[email] = id;
  }
  const sportifIds: Record<string, string> = {};
  for (const email of FEATURED_SPORTIF_EMAILS) {
    const id = await getUserIdByEmail(email);
    if (!id) console.warn(`⚠️  Sportif non trouvé : ${email}`);
    else sportifIds[email] = id;
  }

  const proIdList = Object.values(proIds);
  const sportifIdList = Object.values(sportifIds);
  console.log(`✅ ${proIdList.length} pros + ${sportifIdList.length} sportifs trouvés\n`);

  if (proIdList.length === 0 || sportifIdList.length === 0) {
    console.error('Pas assez de comptes pour seed.');
    await sql.end();
    process.exit(1);
  }

  let convsCreated = 0;
  let messagesCreated = 0;
  let seancesCreated = 0;
  let avisCreated = 0;

  for (const proId of proIdList) {
    // Récupère les cartes du pro
    const cartes = await db
      .select()
      .from(schema.cartesServices)
      .where(eq(schema.cartesServices.proId, proId))
      .limit(5);
    if (cartes.length === 0) {
      console.warn(`⚠️  Pas de carte pour pro ${proId.slice(0, 8)}…`);
      continue;
    }

    // 3-5 sportifs aléatoires par pro
    const partners = pick(sportifIdList, 3 + Math.floor(Math.random() * 3));

    for (const sportifId of partners) {
      // ─── Conversation ─────────────────────────────────────────
      const existingConv = await db
        .select()
        .from(schema.conversations)
        .where(
          and(
            eq(schema.conversations.proId, proId),
            eq(schema.conversations.sportifId, sportifId),
          ),
        )
        .limit(1);

      let convId: string;
      if (existingConv[0]) {
        convId = existingConv[0].id;
      } else {
        const [newConv] = await db
          .insert(schema.conversations)
          .values({ proId, sportifId })
          .returning();
        if (!newConv) continue;
        convId = newConv.id;
        convsCreated++;
      }

      // ─── Messages (4-6) ───────────────────────────────────────
      const existingMsgs = await db
        .select({ count: drizzleSql<number>`count(*)::int` })
        .from(schema.messages)
        .where(eq(schema.messages.conversationId, convId));
      const msgCount = Number(existingMsgs[0]?.count ?? 0);
      if (msgCount === 0) {
        const nbMsg = 4 + Math.floor(Math.random() * 3);
        const baseTime = Date.now() - 7 * 24 * 3600 * 1000; // il y a 7j
        for (let i = 0; i < nbMsg; i++) {
          const isCoach = i % 2 === 0;
          const authorId = isCoach ? proId : sportifId;
          const contenu = isCoach ? pickOne(COACH_MESSAGES) : pickOne(SPORTIF_MESSAGES);
          const createdAt = new Date(
            baseTime + i * 3600 * 1000 + Math.random() * 1800_000,
          );
          await db.insert(schema.messages).values({
            conversationId: convId,
            authorId,
            contenu,
            lu: true,
            createdAt,
          });
          messagesCreated++;
        }
        // Met à jour dernier_message
        await db
          .update(schema.conversations)
          .set({ dernierMessage: new Date() })
          .where(eq(schema.conversations.id, convId));
      }

      // ─── Séances (2-3) ────────────────────────────────────────
      const existingSeances = await db
        .select()
        .from(schema.seances)
        .where(
          and(eq(schema.seances.proId, proId), eq(schema.seances.sportifId, sportifId)),
        );

      if (existingSeances.length === 0) {
        const nbSeances = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < nbSeances; i++) {
          const carte = pickOne(cartes);
          // Mix : 50% passée terminée, 30% future confirmée, 20% en attente
          const r = Math.random();
          let dateOffset: number;
          let statut: 'terminee' | 'confirmee' | 'en_attente';
          if (r < 0.5) {
            dateOffset = -(7 + i * 14) * 24 * 3600 * 1000; // -1 à -5 sem
            statut = 'terminee';
          } else if (r < 0.8) {
            dateOffset = (3 + i * 5) * 24 * 3600 * 1000; // +3 à +15 j
            statut = 'confirmee';
          } else {
            dateOffset = (1 + i * 2) * 24 * 3600 * 1000;
            statut = 'en_attente';
          }
          const dateDebut = new Date(Date.now() + dateOffset);
          // Heure 9-18h
          dateDebut.setHours(9 + Math.floor(Math.random() * 9), 0, 0, 0);

          await db.insert(schema.seances).values({
            proId,
            sportifId,
            carteServiceId: carte.id,
            dateDebut,
            dureeMinutes: carte.dureeMinutes,
            lieu: 'Paris',
            tarif: carte.tarifHeure,
            statut,
            ressentiClient:
              statut === 'terminee'
                ? ((Math.floor(Math.random() * 3) + 2) as 2 | 3 | 4)
                : null,
          });
          seancesCreated++;
        }
      }
    }

    // ─── Avis sur séances terminées du pro (max 3) ──────────────
    const terminees = await db
      .select()
      .from(schema.seances)
      .where(and(eq(schema.seances.proId, proId), eq(schema.seances.statut, 'terminee')))
      .orderBy(desc(schema.seances.dateDebut))
      .limit(5);

    for (const seance of terminees) {
      // Vérifie qu'il n'y a pas déjà un avis
      const existing = await db
        .select({ id: schema.avis.id })
        .from(schema.avis)
        .where(eq(schema.avis.seanceId, seance.id))
        .limit(1);
      if (existing[0]) continue;

      const note = 4 + (Math.random() > 0.4 ? 1 : 0); // 4 ou 5
      await db.insert(schema.avis).values({
        proId,
        sportifId: seance.sportifId,
        seanceId: seance.id,
        note,
        commentaire: pickOne(AVIS_COMMENTAIRES),
      });
      avisCreated++;
    }

    // Recalcule la note moyenne du pro
    const stats = await db
      .select({
        moyenne: drizzleSql<number>`avg(${schema.avis.note})::float`,
        total: drizzleSql<number>`count(*)::int`,
      })
      .from(schema.avis)
      .where(eq(schema.avis.proId, proId));
    if (stats[0]) {
      await db
        .update(schema.proProfiles)
        .set({
          note: Number(stats[0].moyenne ?? 0),
          nbAvis: Number(stats[0].total ?? 0),
        })
        .where(eq(schema.proProfiles.id, proId));
    }
  }

  console.log(`\n✅ Seed terminé :`);
  console.log(`   conversations créées : ${convsCreated}`);
  console.log(`   messages créés       : ${messagesCreated}`);
  console.log(`   séances créées       : ${seancesCreated}`);
  console.log(`   avis créés           : ${avisCreated}`);

  await sql.end();
}

main().catch((e) => {
  console.error(e);
  sql.end().finally(() => process.exit(1));
});

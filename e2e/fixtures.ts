/* eslint-disable react-hooks/rules-of-hooks */
/**
 * Fixtures Playwright pour Nakama
 * ---------------------------------
 * Crée et nettoie des comptes de test isolés à chaque run.
 *
 * Chaque worker reçoit son propre tuple (sportif, pro) avec
 * email unique → pas de collision avec le seed démo.
 */
import { test as base } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { eq } from 'drizzle-orm';
import { config as loadEnv } from 'dotenv';

loadEnv({ path: '.env.local' });

import * as schema from '../lib/db/schema';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const DATABASE_URL = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!;

const PASSWORD = 'e2e-test-2026';

export type TestAccount = {
  id: string;
  email: string;
  password: string;
  prenom: string;
  nom: string;
};

export type Accounts = {
  sportif: TestAccount;
  pro: TestAccount;
  carteServiceId: string;
};

export const test = base.extend<{ accounts: Accounts }>({
  accounts: async ({}, use) => {
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const sql = postgres(DATABASE_URL, { prepare: false, max: 3 });
    const db = drizzle(sql, { schema });

    const ts = Date.now();
    const sportifEmail = `e2e-sportif-${ts}@nakama-demo.local`;
    const proEmail = `e2e-pro-${ts}@nakama-demo.local`;

    // 1. Sportif
    const sportifAuth = await admin.auth.admin.createUser({
      email: sportifEmail,
      password: PASSWORD,
      email_confirm: true,
    });
    if (!sportifAuth.data.user) throw new Error('Sportif auth failed');

    // 2. Pro
    const proAuth = await admin.auth.admin.createUser({
      email: proEmail,
      password: PASSWORD,
      email_confirm: true,
    });
    if (!proAuth.data.user) throw new Error('Pro auth failed');

    const sportifId = sportifAuth.data.user.id;
    const proId = proAuth.data.user.id;

    // user_roles
    await db
      .insert(schema.userRoles)
      .values([
        { userId: sportifId, role: 'sportif' },
        { userId: proId, role: 'pro' },
      ])
      .onConflictDoNothing();

    // profils
    await db.insert(schema.sportifProfiles).values({
      id: sportifId,
      prenom: 'E2E',
      nom: 'Sportif',
      age: 30,
      genre: 'homme',
      niveau: 'intermediaire',
      ville: 'Paris',
    });

    await db.insert(schema.proProfiles).values({
      id: proId,
      prenom: 'E2E',
      nom: 'Coach',
      specialite: 'coach_sportif',
      sports: ['musculation'],
      formats: ['presentiel'],
      ville: 'Paris',
      tarifMin: 50,
      tarifMax: 80,
    });

    // Carte service pour permettre la réservation
    const [carte] = await db
      .insert(schema.cartesServices)
      .values({
        proId,
        nom: 'Séance E2E',
        sport: 'musculation',
        description: 'Test e2e',
        tarifHeure: 60,
        dureeMinutes: 60,
        format: 'presentiel',
      })
      .returning();
    if (!carte) throw new Error('Carte non créée');

    const accounts: Accounts = {
      sportif: {
        id: sportifId,
        email: sportifEmail,
        password: PASSWORD,
        prenom: 'E2E',
        nom: 'Sportif',
      },
      pro: {
        id: proId,
        email: proEmail,
        password: PASSWORD,
        prenom: 'E2E',
        nom: 'Coach',
      },
      carteServiceId: carte.id,
    };

    await use(accounts);

    // Cleanup en cascade : suppression des auth users → ON DELETE CASCADE supprime profils/seances/messages/avis
    await admin.auth.admin.deleteUser(sportifId).catch(() => null);
    await admin.auth.admin.deleteUser(proId).catch(() => null);
    // Sécurité : si la cascade ne s'est pas faite (pas de FK auth.users → profile.id), on force
    await db
      .delete(schema.proProfiles)
      .where(eq(schema.proProfiles.id, proId))
      .catch(() => null);
    await db
      .delete(schema.sportifProfiles)
      .where(eq(schema.sportifProfiles.id, sportifId))
      .catch(() => null);

    await sql.end();
  },
});

export { expect } from '@playwright/test';

# Nuit Nakama — Blockers rencontrés

Document généré par l'agent autonome `chore/prod-finition-nuit` durant la nuit du 2026-05-25 au 2026-05-26.

## Blocker 1 — Pas de `.env.local`, migration DB impossible

**Contexte** : la mission M4 (Fiche Athlète Unifiée) demande de générer une migration Drizzle pour les tables `infos_sante`, `notes_coach`, `progressions_client` + colonnes `seances.ressenti_client`, `seances.charge_percue`, `seances.compte_rendu_coach`.

**Investigation effectuée** :

1. `lib/db/schema.ts` lu intégralement.
2. **Bonne nouvelle** : `healthNotes` (équiv `infos_sante`) et `coachNotes` (équiv `notes_coach`) **existent déjà** dans le schema. Les colonnes `seances.ressentiClient`, `seances.chargePercue`, `seances.compteRenduCoach` aussi.
3. **Manque** uniquement la table `progressions_client` (mesures poids / charge_max / perf_km dans le temps).
4. `drizzle.config.ts` lit `DATABASE_URL_DIRECT ?? DATABASE_URL`. Aucun `.env.local` présent sur le filesystem (seul `.env.example`).

**Décision** : pas de migration Drizzle. Sans `.env.local`, `pnpm drizzle-kit push` échouera. Je ne peux pas non plus pousser un schema modifié en aveugle (risque de désynchronisation entre `schema.ts` et Postgres prod si la table n'a pas la même structure).

**Approche mock-first adoptée** :

- Création de `lib/mock-data/fiche-athlete.ts` avec données crédibles pour `pros[4]` (Léo Martinez) et ses 10 sportifs (`sportif-001` à `sportif-010`).
- Création de `lib/queries/fiche-athlete.ts` avec stratégie : tente DB → si vide ou erreur, fallback mocks. Ainsi en démo locale ou en prod avec DB vide, l'UI reste riche.
- `lib/actions/fiche-athlete.ts` : mutations DB normales si `isAuthConfigured()`, sinon noop (toast info).
- La table `progressions_client` **n'est pas ajoutée au schema.ts** (un futur Sprint 3 le fera). Les progressions vivent uniquement en mock + en mémoire pour l'instant.

**À faire pour débloquer (Erwin / futur dev)** :

1. Créer `.env.local` (copie de `.env.example` + remplissage des clés Supabase).
2. Ajouter au schema.ts :

```ts
export const progressionsClient = pgTable(
  'progressions_client',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sportifId: uuid('sportif_id')
      .references(() => sportifProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    proId: uuid('pro_id')
      .references(() => proProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    metricKey: text('metric_key').notNull(),
    valeur: doublePrecision('valeur').notNull(),
    unite: text('unite').notNull(),
    mesureAt: timestamp('mesure_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('idx_prog_sportif').on(t.sportifId, t.mesureAt)],
);
```

3. `pnpm drizzle-kit generate` puis `pnpm drizzle-kit push`.
4. Brancher `getProgressionsForSportif()` dans `lib/queries/fiche-athlete.ts` sur la vraie table (remplacer le fallback mocks).
5. Optionnel : ajouter une colonne `proId` à `healthNotes` pour permettre la séparation par pro (actuellement les infos santé sont globales par sportif, partagées entre tous ses pros).

## Blocker 2 — Aucun pour l'instant

Mise à jour si un nouveau blocker apparaît plus tard dans la nuit.

# Audit de livraison Nakama, Sprint 2

**Date de l'audit** : 2026-05-24
**Repo** : g2tarb/nakama
**Branche analysée** : `feat/s2-j1-bugs-audit` (note : la branche `main` ne contient que J1+J2 ; J3 reste sur `feat/s2-j1-bugs-audit` à la date de l'audit, pas encore mergé sur `main`)
**Commit HEAD** : `b7f1000` `docs(log): clôture J3 dans le journal Sprint 2`

---

## 1. État du repo

### 1.1 Branches

```
* feat/s2-j1-bugs-audit
  main
  refacto/palette-near-black
  remotes/origin/HEAD -> origin/main
  remotes/origin/feat/s2-j1-bugs-audit
  remotes/origin/main
  remotes/origin/refacto/palette-near-black
```

### 1.2 Derniers commits sur `feat/s2-j1-bugs-audit` (20 derniers)

```
b7f1000 docs(log): clôture J3 dans le journal Sprint 2
9f9e943 feat(mock): ajoute 3 conversations pour pros[4] (5-8 DoD C7)
a55a650 docs(log): consigne merge main + C6 dans le journal Sprint 2
31d1900 refacto(ux): fusionne la recherche dans /accueil et drop /recherche (C6)
3e8f5e3 Merge remote-tracking branch 'origin/main' into feat/s2-j1-bugs-audit
925c921 docs(log): consigne C3 et C8 dans le journal Sprint 2
b2548a3 fix(pro): isAuthConfigured() couvre tous les env vars publics requis
a8aae86 fix(nav): préserve la bottom nav sur messages détail pour le sportif
df9cdf5 docs(log): consigne le commit C1 (logo) dans le journal Sprint 2
103af2f feat(brand): intègre le logo officiel Nakama sur toutes les surfaces
f1d8b2d fix(ux): liens morts, boutons fantomes, badge messages non lus dynamique
681fc79 fix(pro-nav): ajoute Messages dans la nav mobile et desktop pro
3af765e feat(real-data): toutes les pages utilisent les vraies donnees du user connecte + upload photo
1d8fac7 fix(sportif): /accueil et /profil lisent le vrai profil sportif depuis DB
c40577f fix(messages): EmptyConversations wrapper client pour eviter sérialisation fonction icone
370df02 feat(mobile-ux): haptic + toast + pull-to-refresh + empty states illustres
6534569 fix(h1): figeage hauteur ending rotatif avec spacer invisible du plus long
d225bfc feat(connexion): bulles flottantes en arriere plan, inversees noir/jaune si inscription pro
5c77119 feat(splash): ecran de chargement 3s avec lettres NAKAMA qui sautent
e8bc4a3 fix(onboarding-pro): cree la premiere carte de service en DB
```

### 1.3 Commits par jalon Sprint 2

D'après `docs/sprint-2-log.md` et l'analyse des SHAs :

**Jalon 1 (PR #1 mergée sur `main` via `71239cf`)** :

- `98ca725` C2 : formatPrice NBSP + FAB/ModeSwitcher au-dessus du bottom nav
- `17ca723` C4 : nav desktop inline à md+ pour sportif et pro
- `7078a6b` C5 : pt-8 compensation bandeau démo (fiche pro)
- `fa47555` + `ab4077b` C6 (partie 1) : HeroSearchBar préponderante + toggle Suggestions/Proximité
- `1d60302` C7 (partie 1) : planning dense pros[4] + SeanceDetailDialog
- `6c42b30` C9 : audit complétion Sprint 1
- `75e7401` C10 : vitest + 14 tests + centralisation helpers

**Jalon 2 (post-PR #1, commits directs sur `main` ou via cette branche)** :

- `103af2f` C1 : intégration logo officiel Nakama
- `a8aae86` C3 : préserve la bottom nav sur messages détail (sportif)
- `b2548a3` C8 : isAuthConfigured() couvre tous les env vars publics

**Jalon 3 (sur `feat/s2-j1-bugs-audit` uniquement, après merge main)** :

- `31d1900` C6 (final) : drop /recherche, fusion dans /accueil, redirect 308
- `9f9e943` C7 (final) : 3 conversations additionnelles pour pros[4]

### 1.4 État de merge

- J1 mergé sur main : ✅ (via PR #1, commit `71239cf`)
- J2 mergé sur main : ✅ (commits C1/C3/C8 visibles dans `git log origin/main`)
- J3 mergé sur main : ❌ (les commits `31d1900`, `9f9e943`, `b7f1000` ne sont QUE sur `feat/s2-j1-bugs-audit`, pas encore sur main)

> **Important pour Erwin** : l'audit a été conduit sur la branche `feat/s2-j1-bugs-audit` (le plus récent) qui contient main + J3. Si le client review depuis `main`, C6 final (drop /recherche) et C7 final (conversations 5-8) ne seront pas visibles. La PR/merge sur main est en attente d'approbation Erwin selon le journal.

---

## 2. Recherche du brief Sprint 1

### 2.1 Fichiers candidats trouvés

```
find . -type f -iname "brief*.md" -o -iname "cahier*.md" -o -iname "sprint*.md" \
  -o -iname "specs*.md" -o -iname "scope*.md" -o -iname "PROMPT*.md" \
  -not -path "*/node_modules/*"
```

Résultat : `./docs/sprint-2-log.md` (journal, pas un brief)

Aucun fichier `BRIEF*.md`, `cahier*.md`, `PROMPT*.md`, `specs*.md`, `scope*.md` trouvé. Le fichier `docs/audit-completion-s1.md` (ligne 5) mentionne `BRIEF-DEV (1).md` comme référence — ce fichier n'est PAS commité dans le repo.

### 2.2 Contenu pertinent : écrans actuellement présents dans `app/`

```
find app -name "page.tsx" | sort
```

**Public** : `/` (landing), `/cgu`, `/confidentialite`, `/mentions-legales`

**Auth** : `/connexion`, `/inscription/pro`, `/inscription/sportif`

**Sportif** : `/accueil`, `/aide`, `/favoris`, `/historique`, `/notifications`, `/paiements`, `/profil`, `/profil/info`, `/pros/[id]`, `/rdv`, `/reglages`, `/reservation/[proId]`, `/reservation/confirmation`, `/suivi`

**Pro** : `/agenda`, `/cartes-services`, `/clients`, `/clients/[id]`, `/dashboard`, `/parametres`, `/revenus`

**Partagé (hors route group)** : `/messages`, `/messages/[id]` — note : après le merge de main, cette route a été déplacée hors des route groups `(sportif)` et `(pro)`.

### 2.3 Conclusion

Brief Sprint 1 **non trouvé dans le repo**. Le fichier `BRIEF-DEV (1).md` référencé par `docs/audit-completion-s1.md:5` est externe au repo. Pour audit complet de la conformité Sprint 1, Erwin doit fournir ce document. L'audit S1 interne (`docs/audit-completion-s1.md`, livré au titre du chantier C9) couvre néanmoins 28 écrans avec 24 complets / 3 partiels (légaux) / 1 non livré (messagerie pro).

---

## 3. Audit Sprint 2 chantier par chantier

### C1 : Intégration logo SVG officiel

**Statut global** : ✅

**DoD vérifiées** :

- 4 fichiers SVG dans `public/logos/` : ✅
  - Preuve : `ls -la public/logos/` →
    ```
    nakama-blanc.svg (4929 B)
    nakama-noir.svg (4625 B)
    nakama-primaire.svg (3381 B)
    nakama-secondaire.svg (3381 B)
    ```
- `components/common/logo.tsx` créé : ✅
  - Preuve : `components/common/logo.tsx:22-39` — composant `Logo` avec props `variant` (4 valeurs), `size` (4 valeurs), `className`, `priority`. SIZE_MAP {sm:24, md:32, lg:48, xl:64}.
- Wordmarks texte précédents remplacés par `<Logo />` : ✅
  - Preuve : `grep -rn ">NAKAMA<" --include="*.tsx" components/ app/` → 0 matches résiduels.
  - Usages du composant `<Logo>` : 6 occurrences (`app/page.tsx:17`, `app/(sportif)/_layout-shell.tsx:37`, `app/(pro)/_layout-shell.tsx:99` et `:175`, `app/(auth)/inscription/pro/page.tsx:188`, `app/(auth)/inscription/sportif/page.tsx:155`).
- Favicon (`app/icon.tsx`) : ✅
  - Preuve : `app/icon.tsx:11-32` lit le SVG primaire, l'encode en base64, le rend dans une `ImageResponse` 32×32 sur fond `#0A0A0A`.
- Apple icon (`app/apple-icon.tsx`) : ✅
  - Preuve : `app/apple-icon.tsx:11-32` même approche, 180×180.
- OG image (`app/opengraph-image.tsx`) : ✅
  - Preuve : `app/opengraph-image.tsx:7-74` 1200×630, logo + tagline « Le Doctolib du coaching sportif ».
- `public/manifest.json` mis à jour : ✅
  - Preuve : `public/manifest.json` — `theme_color: "#0A0A0A"`, `background_color: "#0A0A0A"`, array `icons` avec 3 entrées (svg + /icon + /apple-icon), `start_url: /accueil`.

**Commit associé** : `103af2f` `feat(brand): intègre le logo officiel Nakama sur toutes les surfaces`

**Écarts ou notes** : aucun. Conforme.

---

### C2 : Bugs mobile + audit transverse 375px

**Statut global** : 🟡

**DoD vérifiées** :

- Helper `formatPrice()` défini avec NBSP : ✅
  - Preuve : `lib/formatters.ts:4-11`. Le `od -c` sur la ligne 10 confirme la présence des bytes UTF-8 `\302 \240` = NBSP (caractère U+00A0) entre `${formatted}` et `€`.
- Usages de `formatPrice()` dans l'app : ✅
  - Preuve : `grep -rn "formatPrice(" --include="*.tsx" --include="*.ts" app/ components/ lib/` → 25 occurrences.
- Aucune occurrence directe de `€` (hors helper) : 🟡
  - Preuve : `grep -rn "€" --include="*.tsx" app/ components/ | grep -vE "//|formatPrice"` → 4 matches :
    - `app/(sportif)/profil/info/page.tsx:127` : `{profile.budgetMin}€ – {profile.budgetMax}€ / heure` (concat direct, sans NBSP)
    - `app/(sportif)/reglages/page.tsx:76` : `LinkRow label="Devise" value="EUR (€)"` (label fixe — acceptable)
    - `app/(pro)/cartes-services/_cartes-client.tsx:268` : `Tarif (€/h)` (libellé form — acceptable)
    - `app/(legal)/cgu/page.tsx:50` : texte légal `0,50€` (citation contractuelle — acceptable)
  - Seul `profil/info/page.tsx:127` est un oubli potentiel : budget mini/maxi affichés sans `formatPrice`. Reste à valider visuellement si ça wrap mal en 375px.
- `whitespace-nowrap` appliqué au dashboard pro : ✅
  - Preuve : `app/(pro)/dashboard/_dashboard-client.tsx:294` (StatCard) et `:315` (RevenueValue) ont `whitespace-nowrap tabular-nums`.
- `ModeSwitcher` au-dessus du bottom nav : ✅
  - Preuve : `components/common/mode-switcher.tsx:22` → `bottom-[calc(5rem+env(safe-area-inset-bottom)+0.5rem)] left-6 z-[100] md:right-6 md:bottom-6 md:left-auto`. Hauteur bottom nav = `h-20` (5rem) + safe-area, donc le ModeSwitcher est bien placé au-dessus.
- FAB agenda pro positionné de même : ✅
  - Preuve : `app/(pro)/agenda/_agenda-client.tsx:414` → `fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom)+0.5rem)] z-40 ...`.

**Commit associé** : `98ca725` `fix(mobile): formatPrice NBSP + FAB/ModeSwitcher au-dessus du bottom nav`

**Écarts ou notes** : 4 occurrences de `€` directes restent. 3 sont des libellés statiques (Devise, Tarif (€/h), CGU) acceptables. La 4ᵉ (`profil/info/page.tsx:127`) est un oubli potentiel à confirmer visuellement (le budget peut wrapper).

---

### C3 : Bottom nav neutralisée sur conversation détail messages

**Statut global** : 🟡

**DoD vérifiées** :

- Fix initial (la conversation utilisait `h-[calc(100vh-9rem)]` qui débordait sous la bottom nav) : ✅
  - Preuve : `app/messages/[id]/_conversation-client.tsx:96` → `flex h-[100dvh] flex-col` (plus de calc cassé).
- Aucun `position: fixed inset-0` qui couvrirait la nav : ✅
  - Preuve : `grep -rn "fixed inset-0" --include="*.tsx" app/messages/` → 0 matches.
- Bouton « back » présent : ✅
  - Preuve : `app/messages/[id]/_conversation-client.tsx:98-105` → bouton avec `ArrowLeft` + `router.push(backHref)`.
- Bottom nav **présente** sur conversation détail : ❌
  - Preuve : `app/messages/layout.tsx:10-20` ne contient AUCUNE bottom nav, juste `<div className="bg-background min-h-screen">{children}</div>`. La route `/messages` n'est PAS dans le route group `(sportif)` ni `(pro)`. Donc le shell sportif (`app/(sportif)/_layout-shell.tsx`) et le shell pro (`app/(pro)/_layout-shell.tsx`) ne s'appliquent pas, et leur bottom nav respective est invisible sur `/messages` et `/messages/[id]`.
  - Référence : `docs/sprint-2-log.md:31` confirme que le merge main a déplacé `/messages` hors du route group sportif.

**Commit associé** : `a8aae86` `fix(nav): préserve la bottom nav sur messages détail pour le sportif`

**Écarts ou notes** : Le commit C3 était valide AVANT le merge de main. Après le merge `3e8f5e3`, la route `/messages` a été déplacée hors des route groups, ce qui supprime la bottom nav de l'écran (au lieu de la neutraliser par chevauchement). C'est un autre comportement que celui demandé par H10/H11. À vérifier humainement : Haykel veut-il voir la bottom nav lorsqu'il est en conversation, ou la conversation plein écran sans bottom nav est-elle acceptable ?

---

### C4 : Nav desktop sportif manquante (et pro)

**Statut global** : ✅

**DoD vérifiées** :

- Nav desktop sportif : ✅
  - Preuve : `app/(sportif)/_layout-shell.tsx:39-69` → `<nav className="hidden flex-1 items-center justify-center gap-7 md:flex">` avec 4 NavLinks (Accueil, RDV, Messages, Profil) + active state animé via `motion.span layoutId="sportif-desktop-nav-indicator"`.
- Nav desktop pro (sidebar lg+ et nav inline md à lg) : ✅
  - Preuve : `app/(pro)/_layout-shell.tsx:89-166` sidebar fixe `lg:flex` avec 7 SIDEBAR_ITEMS (Tableau de bord, Agenda, Mes athlètes, Messages, Cartes de service, Revenus, Réglages).
  - `app/(pro)/_layout-shell.tsx:177-207` nav inline `hidden md:flex` avec 5 DESKTOP_NAV (Bord, Agenda, Athlètes, Messages, Revenus).
- Active state via `usePathname()` : ✅
  - Preuve : `_layout-shell.tsx:26-30` (sportif) et `:76-86` (pro).
- Composant header dédié (extraction) : ❓
  - Preuve : pas de `SportifHeader.tsx` ou `ProHeader.tsx` dans `components/sportif/` ou `components/pro/`. Les headers/navs sont inline dans les layout shells. Acceptable si non requis par la DoD littérale.

**Commit associé** : `17ca723` `feat(layout): nav desktop inline a md+ pour sportif et pro`

**Écarts ou notes** : la composition est inline dans les layout shells, pas extraite en composants dédiés. Fonctionnellement équivalent.

---

### C5 : Fiche pro — bandeau démo cache nom du pro

**Statut global** : ✅

**DoD vérifiées** :

- Composant `DemoBanner` localisé : ✅
  - Preuve : `components/common/demo-banner.tsx:6-25` — sticky top-0 z-[60], dismissible (state `show`).
- `DemoBanner` injecté dans le `RootLayout` : ✅
  - Preuve : `app/layout.tsx:6` import + `app/layout.tsx:123` `<DemoBanner />`.
- Compensation `pt-8` au layout fiche pro : ✅
  - Preuve : `app/(sportif)/pros/[id]/_fiche-client.tsx:63` → `<div className="pt-8 pb-40 md:pb-24">`. Le hero image démarre après le bandeau.

**Commit associé** : `7078a6b` `fix(fiche-pro): pt-8 compensation bandeau demo`

**Écarts ou notes** : aucun. Conforme. Note : `pt-8` (32px) suffisant pour le bandeau (py-2 + text-xs ≈ 36px max), peut nécessiter un fin tuning visuel à valider humainement.

---

### C6 : Refonte UX — drop /recherche, fusion dans /accueil

**Statut global** : ✅

**DoD vérifiées** :

- Route `/recherche` supprimée : ✅
  - Preuve : `ls app/(sportif)/recherche/` → "No such file or directory". `find app -type d -name "recherche"` → vide.
- Redirect 308 `/recherche` → `/accueil` : ✅
  - Preuve : `next.config.ts:12-15` :
    ```
    { source: '/recherche', destination: '/accueil', permanent: true },
    { source: '/recherche/:path*', destination: '/accueil', permanent: true },
    ```
- `HeroSearchBar` préponderant : ✅
  - Preuve : `components/sportif/hero-search-bar.tsx:34-126` — 2 champs (`Sport` select + `Ville/CP` input) + bouton submit doré + section « Populaire » avec 4 pills (Boxe/Yoga/Course/Muscu).
- BottomSheet filtres : ✅
  - Preuve : `app/(sportif)/accueil/_accueil-client.tsx:27` import `BottomSheet`, `:391-486` utilisation avec filtres Spécialité/Sport/Format + slider tarif.
- ResultsSection conditionnelle (URL params) : ✅
  - Preuve : `_accueil-client.tsx:88-105` — `hasActiveFilters = Boolean(urlSport || urlVille)`; if true → `<ResultsSection>`, else → `<CurationSection>`.
- CurationSection avec NextSession + Suggestions/Proximité + Comment ça marche + Découvre par sport : ✅
  - Preuve : `_accueil-client.tsx:110-282` — NextSessionCard ligne 149-159, ToggleTabs Suggestions/Proximité mobile ligne 161-186, sections desktop séparées Matchés/À proximité 188-222, Comment ça marche 224-248, Découvre par sport 250-279.
- Bottom nav passe à 4 items (drop Recherche) : ✅
  - Preuve : `app/(sportif)/_layout-shell.tsx:12-17` → 4 items (Accueil, RDV, Messages, Profil).
- Composants `FiltersBar`, `PopularSportsPills`, `ResultsSection`, `CurationSection` extraits : 🟡
  - Preuve : `find components -iname "*results*" -o -iname "*curation*" -o -iname "*filters*" -o -iname "*pills*"` → vide. Ces sous-composants sont des fonctions internes à `_accueil-client.tsx`, pas des fichiers séparés. Pills populaires sont inline dans `hero-search-bar.tsx`. Fonctionnellement équivalent.
- Store Zustand `useSearchFilters` persist : ❌
  - Preuve : `stores/` ne contient pas `useSearchFilters.ts`. Volontairement skippé selon `docs/sprint-2-log.md:47` : « C6 reliquat (Zustand useSearchFilters persist) : skippé. URL-params drivent state, la spec n'est pas claire sur le comportement quand URL est vide mais store rempli, le bénéfice UX ne justifie pas la complexité bidirectionnelle URL↔store. À reconsidérer si demande explicite. »
  - Existe à la place : `stores/accueil-store.ts` (`useAccueilStore`, persist `nakama-accueil`) pour le toggle Suggestions/Proximité uniquement.

**Commits associés** : `fa47555`, `ab4077b` (HeroSearchBar + Toggle), `31d1900` (drop /recherche + redirect)

**Écarts ou notes** : Composants ResultsSection/CurationSection inline plutôt qu'extraits. Store Zustand `useSearchFilters` skippé volontairement, justification dans le journal. Erwin doit valider que cette décision est acceptable.

---

### C7 : Enrichissement espace pro

**Statut global** : ✅

**DoD vérifiées** :

- Générateur déterministe de séances pour pros[4] : ✅
  - Preuve : `lib/mock-data/seances.ts:472-637` — `generateProVedetteSeances()`, `PRO_VEDETTE_ID = 'pro-005'`, `REF_TODAY = 2026-05-19`, 4 semaines (S-1, S, S+1, S+2). Reproductible (seed-based).
- Statuts mixtes (terminée/annulée passé, confirmée/en_attente présent, mix futur) : ✅
  - Preuve : `seances.ts:605-617` — logique conditionnelle sur `dayStart < todayStart` / `=== todayStart` / `> todayStart` avec modulo pour statut.
- DoD ≥ 80 séances pour pros[4] : ✅
  - Preuve : journal `sprint-2-log.md:41` rapporte 116 séances. Calcul statique cohérent (4 semaines × 7 jours × ~4-6 séances/jour pour pros[4] uniquement).
- DoD 8-12 sportifs uniques (clients) : ✅
  - Preuve : `seances.ts:516-527` — `SPORTIF_POOL` contient exactement 10 sportifs (sportif-001 à sportif-010).
- DoD 5-8 conversations pour pros[4] : ✅
  - Preuve : `grep -c "pro-005" lib/mock-data/conversations.ts` → 15 matches (lignes des `participants:` et `auteurId:`). `grep -n "participants.*pro-005" lib/mock-data/conversations.ts` → 6 conversations distinctes (lignes 125, 255, 388, 461, 502, 535) avec sportif-001/004/006/008/010/015. 6 ∈ [5;8] ✅.
- `SeanceDetailDialog` créé avec tous les champs : ✅
  - Preuve : `components/pro/seance-detail-dialog.tsx:48-279`. Inclut :
    - sport + format (ligne 64-65, 132-134)
    - lieu (177-191) avec icon Globe (distanciel) ou MapPin (présentiel)
    - prix via `formatPrice` (189-191)
    - sportif lien (147-175) vers `/clients/${id}`
    - statut pill (122-130) avec STATUT_PILL mapping
    - ressenti client (194-216) si présent
    - notes coach privées (218-227) si présent
    - actions accept/cancel (240-274) avec `acceptSeanceAction` / `cancelSeanceAction`
- Dialog branchée sur `/agenda` : ✅
  - Preuve : `app/(pro)/agenda/_agenda-client.tsx:36` import + `:235`, `:442` onSeanceClick callbacks + `:566` `<SeanceDetailDialog>` rendu.
- 3 conversations additionnelles pour pros[4] (commit J3) : ✅
  - Preuve : `lib/mock-data/conversations.ts` ligne 460, 501, 534 → conv-016, conv-017, conv-018.

**Commits associés** : `1d60302` (planning + dialog), `9f9e943` (3 conversations additionnelles)

**Écarts ou notes** : aucun. Conforme. Note : `docs/sprint-2-log.md:44` indique que la timeline du dashboard pro renvoie vers `/agenda` plutôt que d'ouvrir la dialog directement — décision documentée et assumée.

---

### C8 : Erreur serveur intermittente sur espace pro

**Statut global** : ✅

**DoD vérifiées** :

- Helper `isAuthConfigured()` couvre 4 env vars : ✅
  - Preuve : `lib/auth/session.ts:62-69` — check `NEXT_PUBLIC_SUPABASE_URL && NEXT_PUBLIC_SUPABASE_ANON_KEY && NEXT_PUBLIC_APP_URL && NEXT_PUBLIC_R2_PUBLIC_URL`.
- Usage dans layouts sportif et pro : ✅
  - Preuve : `app/(sportif)/layout.tsx:4` import + `:16` usage. `app/(pro)/layout.tsx:4` + `:15` usage. Également `app/(sportif)/accueil/page.tsx:3,32`.
- `app/error.tsx` créé avec logging : ✅
  - Preuve : `app/error.tsx:1-50` — composant `ErrorBoundary` avec `useEffect` qui logge `message/stack/digest/route` via `console.error('[error-boundary]', ...)` + UI Réessayer/Accueil.
- `app/global-error.tsx` enrichi avec logging : ✅
  - Preuve : `git show b2548a3 --stat` montre `app/global-error.tsx | 12 ++++++++++++` (12 lignes ajoutées dans le commit).

**Commit associé** : `b2548a3` `fix(pro): isAuthConfigured() couvre tous les env vars publics requis`

**Écarts ou notes** : la cause racine identifiée (zod-validation crash si env vars partiels) est documentée dans le commit message. Le fix bloque le crash en amont (test isAuthConfigured() avant getCurrentUser()), avec safety net (error boundary + log) en cas d'autres causes. À valider en preview Vercel que l'erreur ne se reproduit plus.

---

### C9 : Audit de complétion Sprint 1

**Statut global** : ✅

**DoD vérifiées** :

- Fichier `docs/audit-completion-s1.md` existe : ✅
  - Preuve : `ls docs/audit-completion-s1.md` → présent (87 lignes).
- Contenu structuré : ✅
  - Preuve : sections « Méthodologie », « Résultats » (4 sous-tables : Public, Auth, Sportif, Pro), « Écrans bonus », « Synthèse » avec tableau (24/3/1/+6), « Points d'attention pour Sprint 2 ».
- Tous les écrans listés avec statut : ✅
  - Preuve : 28 lignes de tableau couvrant 4 publics + 3 auth + 10 sportif + 8 pro = 25 brief (cohérent) + 6 écrans bonus listés en plus.

**Commit associé** : `6c42b30` `docs(audit): completion Sprint 1 - 24 complets, 3 partiels (legaux), 1 non livre (messagerie pro)`

**Écarts ou notes** : Le total "28" du document mentionne 4 (public) + 3 (auth) + 10 (sportif) + 8 (pro) = 25, mais l'audit dit 24+3+1=28. Léger décalage de comptage, sans impact sur la lecture. Le ratio sport/pro/public est correct.

---

### C10 : Setup Vitest + tests matching + centralisation helpers

**Statut global** : ✅

**DoD vérifiées** :

- `vitest.config.ts` présent : ✅
  - Preuve : `vitest.config.ts:1-19` avec alias `@`, env node, include `test/**/*.test.ts`, coverage v8 sur `lib/matching.ts`.
- Script npm `test` : ✅
  - Preuve : `package.json` `"test": "vitest run"` + `"test:watch": "vitest"`.
- Tests matching : ✅
  - Preuve : `test/lib/matching.test.ts` existe, `grep -c "it(\|test("` → 14 tests.
- Coverage ≥ 80% (claim DoD) : ❓
  - Preuve : non vérifiable en statique (nécessiterait `pnpm vitest run --coverage`). Journal `sprint-2-log.md:45` rapporte 100% lines / 87.5% branches sur `lib/matching.ts`.
- Helper `getSpecialiteLabel` centralisé : ✅
  - Preuve : `lib/utils.ts:10` `export function getSpecialiteLabel(value: string): string`.
- Helper `getStatutBadgeProps` centralisé : ✅
  - Preuve : `lib/constants.ts:108` `export function getStatutBadgeProps(statut: StatutSeance)`.
- Composant `PillButton` extrait : ✅
  - Preuve : `components/common/pill-button.tsx` existe.

**Commit associé** : `75e7401` `test(matching): vitest + 14 tests (100% lignes, 87.5% branches) + centralisation helpers`

**Écarts ou notes** : Coverage exact non vérifiable en statique (nécessite exécution `pnpm test --coverage`). À pousser dans la section « À vérifier humainement ».

---

## 4. Vérification retours Haykel (WhatsApp 18 mai 2026)

### Tableau de vérification

| #   | Feedback                                       | Statut | Preuve                                                                                                                            | Chantier lié |
| --- | ---------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| H1  | € passe à la ligne dashboard pro               | ✅     | `app/(pro)/dashboard/_dashboard-client.tsx:294,315` + `lib/formatters.ts:10` (NBSP confirmé via od -c) + whitespace-nowrap        | C2           |
| H2  | + agenda mal positionné                        | ✅     | `app/(pro)/agenda/_agenda-client.tsx:414` FAB `fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom)+0.5rem)]`              | C2           |
| H3  | ModeSwitcher cache Profil                      | ✅     | `components/common/mode-switcher.tsx:22` `bottom-[calc(5rem+env(safe-area-inset-bottom)+0.5rem)]` au-dessus du bottom nav (h-20)  | C2           |
| H4  | Sportif desktop incomplet (agenda/msg/profil)  | ✅     | `app/(sportif)/_layout-shell.tsx:39-69` nav desktop md+ avec 4 items + active state animé                                         | C4           |
| H5  | Accueil sportif fouillis (Matchés + Proximité) | ✅     | `_accueil-client.tsx:161-186` ToggleTabs Suggestions/Proximité mobile (1 section visible à la fois) + sections desktop séparées   | C6           |
| H6  | Barre recherche pas assez visible              | ✅     | `components/sportif/hero-search-bar.tsx` HeroSearchBar préponderant en haut de /accueil, 2 champs distincts + populaires + CTA OR | C6           |
| H7  | Bandeau démo cache nom pro                     | ✅     | `app/(sportif)/pros/[id]/_fiche-client.tsx:63` pt-8 ajouté ; `demo-banner.tsx` sticky top-0                                       | C5           |
| H8  | Simuler séances variées + détail clic          | ✅     | `lib/mock-data/seances.ts:572-637` générateur 116 séances pros[4] + `seance-detail-dialog.tsx` complète                           | C7           |
| H9  | Onglets pro vides                              | ✅     | Agenda (116 séances), Clients (10 sportifs unique via SPORTIF_POOL), Messages (6 conversations pros[4]) tous remplis              | C7           |
| H10 | Conversation pro masque bandeau onglets        | 🟡     | `/messages` hors route group → bottom nav PAS visible sur conversation pro. Bug initial (chevauchement) résolu mais nav absente   | C3           |
| H11 | Conversation sportif idem                      | 🟡     | Idem H10 — `/messages` hors route group sportif, bottom nav absente sur conversation                                              | C3           |
| H12 | Page erreur serveur intermittente              | ✅     | `lib/auth/session.ts:62-69` `isAuthConfigured()` + `app/error.tsx` + `app/global-error.tsx` logging                               | C8           |
| H13 | Redondance accueil vs recherche                | ✅     | `/recherche` supprimée + redirect 308 dans `next.config.ts:12-15` → /accueil héberge maintenant la recherche                      | C6           |

---

## 5. Synthèse chiffrée

### Tableau de bord par chantier

| Chantier  | DoD totales | ✅     | 🟡    | ❌    | ❓    |
| --------- | ----------- | ------ | ----- | ----- | ----- |
| C1        | 7           | 7      | 0     | 0     | 0     |
| C2        | 6           | 5      | 1     | 0     | 0     |
| C3        | 4           | 3      | 0     | 1     | 0     |
| C4        | 4           | 3      | 0     | 0     | 1     |
| C5        | 3           | 3      | 0     | 0     | 0     |
| C6        | 9           | 7      | 1     | 1     | 0     |
| C7        | 8           | 8      | 0     | 0     | 0     |
| C8        | 4           | 4      | 0     | 0     | 0     |
| C9        | 3           | 3      | 0     | 0     | 0     |
| C10       | 7           | 6      | 0     | 0     | 1     |
| **Total** | **55**      | **49** | **2** | **2** | **2** |

### Statut Haykel feedbacks

| Statut            | Nombre            |
| ----------------- | ----------------- |
| ✅ Conforme       | 11 / 13           |
| 🟡 Partiel        | 2 / 13 (H10, H11) |
| ❌ Non conforme   | 0 / 13            |
| ❓ Non vérifiable | 0 / 13            |

### Conformité globale

- Taux DoD conformes : **89%** (49/55)
- Taux DoD partielles ou non-conformes : 7% (4/55)
- Taux DoD non vérifiables en statique : 4% (2/55)
- Taux feedbacks Haykel adressés (✅ + 🟡) : **100%** (13/13 abordés, 11 strictement résolus + 2 partiels)
- Taux feedbacks Haykel strictement résolus : **85%** (11/13)

---

## 6. À vérifier humainement (non vérifiable en statique)

- **C10 — coverage exact `lib/matching.ts`** : le journal annonce 100% lines / 87.5% branches. Pour confirmer : `pnpm test -- --coverage` (devrait passer le seuil ≥80% claim DoD).
- **C4 — extraction `SportifHeader.tsx`/`ProHeader.tsx`** : non extraits en composants dédiés. Si la DoD littérale exigeait l'extraction, c'est manquant. Si l'objectif était fonctionnel (nav desktop opérationnelle), c'est rempli.
- **C2 — `profil/info/page.tsx:127`** : `{profile.budgetMin}€ – {profile.budgetMax}€ / heure` n'utilise pas `formatPrice`, donc pas de NBSP. À vérifier visuellement sur 375px pour confirmer que le wrap est ou non gênant.
- **C5 — fin tuning visuel** : `pt-8` (32px) sur la fiche pro. Le bandeau démo a `py-2` + texte petit. À confirmer en preview que le nom du pro respire bien et n'est plus partiellement coupé.
- **C3 / H10-H11 — décision UX** : `/messages` étant hors route group, la bottom nav est totalement absente sur la conversation. Cela résout le chevauchement mais retire complètement la nav. À valider avec Haykel : veut-il (a) la nav présente pendant la conversation, ou (b) un mode plein écran sans nav acceptable ?
- **C8 — non-régression en preview Vercel** : le fix bloque la cause supposée (env vars partiels). À confirmer en preview que l'erreur serveur ne se reproduit plus.
- **C1 — rendu visuel des icônes** : `app/icon.tsx`, `app/apple-icon.tsx`, `app/opengraph-image.tsx` rendent côté serveur via `ImageResponse`. À valider en preview que les routes `/icon` (32×32 PNG), `/apple-icon` (180×180 PNG) et `/opengraph-image.png` (1200×630) renvoient bien le rendu attendu.
- **Performance générale & cross-device** : aucun test sur 375px effectif en statique. À valider en preview sur iPhone 13/SE et desktop 1280px.

---

## 7. Risques identifiés et angles morts

- **J3 pas mergé sur `main`** : la branche `feat/s2-j1-bugs-audit` contient encore `31d1900` (C6 final : drop /recherche), `9f9e943` (C7 final : 5-8 conversations), `b7f1000` (journal). Si la démo client se fait depuis `main`, ces deux finitions seront absentes. **Recommandation** : si la démo doit refléter le Sprint 2 complet, mergér la branche sur main avant la session client.
- **Route `/messages` hors layouts spécifiques** : après merge de main, `/messages` et `/messages/[id]` ne sont plus dans les route groups `(sportif)`/`(pro)`. Conséquences :
  1. Pas de bottom nav (mobile) sur ces écrans (= H10/H11 partiellement adressé).
  2. Pas de sidebar (desktop) sur ces écrans côté pro (rupture UX vs reste de l'espace pro).
  3. Le badge « unread » de la bottom nav (gérée via `unreadCount` props) ne s'incrémente plus en temps réel car le shell n'est pas remonté entre `/messages` et `/dashboard`.
- **Brief Sprint 1 absent du repo** : `docs/audit-completion-s1.md:5` réfère à un fichier `BRIEF-DEV (1).md` qui n'est pas commité. L'audit S1 ne peut donc être contre-validé en autonomie ; il faut le brief externe pour confirmer la couverture exacte.
- **Le journal Sprint 2 (C9 et `docs/sprint-2-log.md`) est la seule trace** des DoD attendues. Pas de fichier `PROMPT.md` ou `BRIEF-S2.md` dans le repo pour cross-check. L'audit s'appuie donc sur `sprint-2-log.md` (rédigé par l'équipe livreuse) qui est auto-déclaratif.
- **`useSearchFilters` store skippé volontairement** : décision documentée mais à valider explicitement par Erwin / Haykel pour ne pas avoir de surprise en démo (« la dernière recherche n'est pas mémorisée entre sessions »).
- **Tests E2E Playwright (booking-flow.spec.ts)** : présent dans `e2e/` mais hors scope explicite Sprint 2. Pas exécuté en statique. À noter qu'il existe.
- **`_dashboard-client.tsx` timeline** : les séances cliquées dans la timeline du dashboard pro redirigent vers `/agenda` au lieu d'ouvrir directement la dialog (cf. `sprint-2-log.md:44`). Décision documentée, sans impact négatif mais à valider en démo.

---

## 8. Informations complémentaires

- **Effort tests** : présence parallèle de `e2e/booking-flow.spec.ts` (Playwright) + `test/lib/matching.test.ts` (Vitest) + `scripts/smoke-flow.ts` (smoke test). Solid pour MVP.
- **Stack confirmée** : Next 15.5.x App Router, React 19, Tailwind v4, shadcn `base-nova`, Drizzle ORM (Supabase Postgres), Zustand 5, Recharts 3, Framer Motion 12 — conforme `CLAUDE.md` / `AGENTS.md`.
- **`output: 'standalone'`** dans `next.config.ts` + `force-dynamic` global dans `app/layout.tsx` (mentionné `AGENTS.md`). Comportement attendu pour démo Vercel.
- **Husky pre-commit** activé (`"prepare": "husky"`).
- **Supabase MCP plugin** disponible dans l'environnement de l'auditeur mais non sollicité (audit statique uniquement).
- **Branche orpheline** : `refacto/palette-near-black` existe locale + remote (origin/refacto/palette-near-black). Statut inconnu, semble être un vestige du refacto theme (commits `c0a2636`, `7eadc7a` déjà mergés sur main via PR antérieure). Pas un blocant.
- **Aucun secret ou `.env` exposé en clair** dans le diff parcouru. `lib/auth/session.ts` ne logge pas de tokens.
- **`AGENTS.md` est la référence canonique** pour les conventions code, scripts pnpm et workarounds Next 15. Pas de README.md exhaustif côté repo public (juste le fichier racine).

---

_Fin de l'audit._

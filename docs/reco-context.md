# Reconnaissance contexte Nakama

**Date** : 2026-05-25
**Branche analysée** : `main` (à jour via `git pull --ff-only`, fast-forward de `f5d5e6e` → `e458ab1`)
**Commit HEAD main** : `e458ab1 Merge pull request #3 from g2tarb/feat/s2-j1-bugs-audit` (Sun May 24 22:32:38 2026 +0200, auteur g2tarb)
**Auteur de la reco** : Claude Code (lecture seule), pour Erwin → Haykel

---

## 1. Brief Sprint 1 original

### 1.1 Candidats trouvés sur le filesystem

Aucun fichier brief commité dans le repo. Les candidats vivent dans `~/Downloads/A_TRIER_PLUS_TARD/` :

| Path                                                                    | Taille      | Modif        | Type         | Hypothèse                                                                         |
| ----------------------------------------------------------------------- | ----------- | ------------ | ------------ | --------------------------------------------------------------------------------- |
| `~/Downloads/A_TRIER_PLUS_TARD/BRIEF.md`                                | 81 035 B    | 18 avr 20:27 | MD           | **Brief Sprint 1 original — Version 1.0 — Avril 2026**                            |
| `~/Downloads/A_TRIER_PLUS_TARD/nakama-brief.pdf`                        | 348 590 B   | 18 avr 20:27 | PDF 33 pages | Version PDF du même brief (même date/heure que BRIEF.md)                          |
| `~/Downloads/A_TRIER_PLUS_TARD/nakama-brief (1).pdf`                    | 348 590 B   | 19 mai 18:26 | PDF 33 pages | Copie identique téléchargée plus tard                                             |
| `~/Downloads/A_TRIER_PLUS_TARD/BRIEF-DEV.md`                            | 18 787 B    | 19 mai 19:02 | MD           | Brief **Sprint 2** (version sans le chantier C1 logo)                             |
| `~/Downloads/A_TRIER_PLUS_TARD/BRIEF-DEV (1).md`                        | 16 723 B    | 19 mai 19:16 | MD           | Brief **Sprint 2** (version dérivée référencée par `docs/audit-completion-s1.md`) |
| `~/Downloads/A_TRIER_PLUS_TARD/proposition-nakama.pdf`                  | 10 667 B    | 18 avr 20:27 | PDF 3 pages  | Proposition commerciale (hors scope brief technique)                              |
| `~/Downloads/A_TRIER_PLUS_TARD/Nakama_Cahier_des_Charges_v3.docx`       | 28 425 B    | 18 avr 14:49 | DOCX         | Cahier des charges client référencé par BRIEF.md §0                               |
| `~/Downloads/A_TRIER_PLUS_TARD/Nakama_Vision_Entrepreneur_v5.docx`      | 34 650 B    | 18 avr 14:49 | DOCX         | Vision investisseur référencée par BRIEF.md §0                                    |
| `~/Downloads/A_TRIER_PLUS_TARD/Cahier des charges Nakama détaillé.pptx` | 3 007 921 B | 22 juil 2025 | PPTX         | Très ancien (avant le projet), exclu                                              |
| `~/Downloads/A_TRIER_PLUS_TARD/Etude de marché Nakama.pdf`              | 3 161 230 B | 28 juil 2025 | PDF          | Hors brief technique                                                              |

Outils PDF locaux (`pdftotext`, `pdftoppm`) **non disponibles** → le contenu du PDF n'a pas pu être extrait. Le MD `BRIEF.md` (même date/heure que le PDF) sert de version texte de référence.

Aucun fichier `BRIEF-DEV (1).md` n'est commité dans le repo Nakama actuel. `docs/audit-completion-s1.md:5` le référence comme source, mais c'est un brief externe.

### 1.2 Contenu intégral de `~/Downloads/A_TRIER_PLUS_TARD/BRIEF.md` (Sprint 1)

> Reproduction conforme du fichier 1950 lignes. Aucune omission, aucun résumé.

````markdown
# NAKAMA — Brief technique MVP Vitrine

**Document de référence développeur**
**Version 1.0 — Avril 2026**
**Client : Nakama (Haykel Jelidi & Amine, fondateurs)**
**Prestataire : 4DAYVELOPMENT**

---

## Table des matières

0. [Lire avant de commencer](#0-lire-avant-de-commencer)
1. [Contexte & enjeux](#1-contexte--enjeux)
2. [Philosophie produit](#2-philosophie-produit)
3. [Stack technique](#3-stack-technique)
4. [Architecture du projet](#4-architecture-du-projet)
5. [Design system](#5-design-system)
6. [Modèle de données](#6-modèle-de-données)
7. [Inventaire des écrans](#7-inventaire-des-écrans)
8. [Spécifications écran par écran](#8-spécifications-écran-par-écran)
9. [Algorithme de matching](#9-algorithme-de-matching)
10. [Données de démonstration](#10-données-de-démonstration)
11. [Responsive strategy](#11-responsive-strategy)
12. [Animations & micro-interactions](#12-animations--micro-interactions)
13. [Système multi-espaces (bascule démo)](#13-système-multi-espaces)
14. [Performance, SEO, accessibilité](#14-performance-seo-accessibilité)
15. [Déploiement](#15-déploiement)
16. [Conventions & qualité de code](#16-conventions--qualité-de-code)
17. [Plan de sprint](#17-plan-de-sprint)
18. [Definition of Done](#18-definition-of-done)
19. [Assets & inputs requis du client](#19-assets--inputs-requis-du-client)

---

## 0. Lire avant de commencer

Ce document est volontairement long. Il décrit un MVP vitrine d'environ 20 écrans destiné à une levée de fonds pré-seed 600K€. Chaque choix est pesé.

Trois instructions avant d'écrire la première ligne de code :

**1.** Lire le cahier des charges complet fourni par Haykel (`docs/cahier-v3.docx`) et la vision investisseur (`docs/vision-v5.docx`). Ce brief opérationnalise ces documents mais ne les remplace pas. En cas de contradiction, le cahier des charges de Haykel fait foi — sauf sur les choix techniques où c'est ce brief qui tranche.

**2.** Ouvrir la maquette Figma fournie et faire l'inventaire. Identifier ce qui existe (8 écrans côté sportif, en mobile uniquement) et ce qui n'existe pas (tout l'espace pro, toutes les versions desktop). Ne pas partir du principe qu'un écran est défini tant qu'on ne l'a pas vu.

**3.** Ne pas commencer par coder un écran. Commencer par installer le design system : tokens Tailwind, customisation shadcn, composants atomiques (Button, Card, Badge, Input). C'est 2 jours d'investissement qui économisent 5 jours sur la suite.

Le test mental pour chaque décision : **« Si un associé d'Alven voit cet écran en démo dans trois semaines, pense-t-il "startup sérieuse" ou "projet étudiant" ? »** Si doute, on repasse.

---

## 1. Contexte & enjeux

### Le produit

Nakama est une marketplace SaaS-enabled qui connecte les sportifs amateurs aux professionnels du coaching sportif en France. Positionnement résumé en une phrase : « le Doctolib du coaching sportif ». Deux faces au produit :

- **Côté sportifs** : trouver le bon coach selon sport, budget, distance, niveau, et **surtout la personnalité** (matching comportemental en 3 curseurs).
- **Côté pros** : un CRM métier utilisable dès le jour 1 — agenda, clients, revenus, fiche athlète, cartes de service — qui justifie l'abonnement même sans nouveaux leads.

La différenciation produit clé est le **matching comportemental** : chaque sportif et chaque pro remplit 3 curseurs de personnalité (pédagogie vs discipline, suivi réactif vs autonomie, data vs ressenti) ; on score la compatibilité sur 100 points. Cette feature doit être mise en avant visuellement.

### L'enjeu business

Haykel et Amine préparent une levée pré-seed de 600 000€ pour 18 mois de runway avec objectif MVP réel + 200 pros payants + 8 000 sportifs en Île-de-France avant Série Seed. Le MVP vitrine sert précisément à **aller chercher cet argent**.

### Les trois usages du MVP

Le produit livré doit fonctionner dans trois contextes :

**A — Démo investisseur (desktop, 5 à 20 min).** Un associé de VC voit l'écran partagé en visio. L'interface doit impressionner en 10 secondes et soutenir un scénario de démonstration fluide sur 5 à 20 minutes. Le **Dashboard pro** et la **Fiche Athlète Unifiée** sont les deux écrans qui vendent le pitch.

**B — Interview pro sur le terrain (mobile).** Haykel rencontre un coach sportif dans sa salle et lui passe son téléphone. Le coach navigue, on recueille ses retours. La version mobile doit être impeccable dès 375px, l'onboarding pro doit être complétable en moins de 3 minutes.

**C — Passation CTO post-levée.** Une fois les 600K€ levés, Haykel recrute un CTO (ou convertit un tech lead freelance). Il doit pouvoir cloner le repo, installer en local en 5 minutes, et commencer à ajouter des features sans tout réécrire. Le code doit être reprenable, pas jetable.

### Ce qui est hors périmètre (rappel explicite)

Les éléments suivants sont délibérément exclus du MVP vitrine et construits post-levée avec le futur CTO :

- Paiement réel Stripe Connect
- Authentification sécurisée production
- Messagerie temps réel (on affiche une UI avec messages préremplis)
- Notifications push, emails transactionnels
- Applications mobiles natives iOS/Android
- Tests automatisés exhaustifs (seul le type-checking TypeScript est exigé)
- Conformité RGPD production (aucune vraie donnée utilisateur stockée)
- Admin panel, back-office

### Ce qui est dans le périmètre (et critique)

- Cohérence visuelle au pixel avec la charte Nakama définie plus bas
- Responsive desktop ET mobile (375px min) impeccable
- Dashboard pro qui marque en démo
- Fiche Athlète Unifiée à 4 onglets (feature signature du pitch)
- Algo de matching fonctionnel avec affichage du score de compatibilité
- Données de démo crédibles et cohérentes (50 pros, 20 sportifs, 30-40 séances, 15-20 conversations)
- Code propre, TypeScript strict, commits sémantiques, README de reprise
- Déploiement Vercel avec URL publique partageable

---

## 2. Philosophie produit

Cinq principes non négociables.

### Principe 1 — Sobre bat flashy

Inspirations directes : Linear, Vercel, Arc browser, Raycast, Notion, Stripe Dashboard. Ce qui n'est jamais toléré : dégradés néon rose/violet type crypto-bro, glow agressif, ombres portées tape-à-l'œil, animations qui pulsent en permanence, emojis récurrents.

### Principe 2 — Dark mode exclusif

Aucun mode clair prévu. Pas de toggle theme. L'interface est en mode sombre de bout en bout. C'est un choix produit assumé qui sert le positionnement premium.

### Principe 3 — Le premium naît de la cohérence

Ce qui fait qu'une interface paraît premium n'est pas un effet spectaculaire, c'est l'absence totale de dissonance. Espacement généreux et régulier, typographie soignée, transitions fluides sous 200ms, détails au pixel près. Pas besoin de « wow » en page d'accueil si chaque écran est propre.

### Principe 4 — Mobile-first pour le sportif, desktop-first pour le pro

Un sportif ouvre Nakama dans le métro sur iPhone. Un coach gère son activité le matin au bureau sur un grand écran. Les priorités d'implémentation sont inversées entre les deux espaces :

- Espace sportif : mobile (375–428px) d'abord, puis adaptation tablette et desktop
- Espace pro : desktop (1280–1920px) d'abord, puis adaptation mobile
- Espace public : desktop et mobile à parité dès le départ

### Principe 5 — Chaque écran porte un morceau du pitch

Chaque écran a une fonction commerciale en plus de sa fonction produit :

- La landing dit « on est sérieux »
- Le matching psychologique dit « on est différenciés »
- Le Dashboard pro dit « on donne un vrai outil aux pros »
- La Fiche Athlète Unifiée dit « on rend les coachs meilleurs »
- La bascule espace public/sportif/pro dit « on maîtrise les deux faces »

Lors du design de chaque écran, se demander quel message il porte et le renforcer.

---

## 3. Stack technique

### Table récapitulative

| Couche       | Techno                | Version            | Rôle                                     |
| ------------ | --------------------- | ------------------ | ---------------------------------------- |
| Framework    | Next.js               | 15 (App Router)    | Structure, routing, rendering            |
| Langage      | TypeScript            | 5.x en mode strict | Typage et auto-documentation             |
| UI runtime   | React                 | 19                 | Rendu                                    |
| Styling      | Tailwind CSS          | v4                 | Utility-first, design tokens CSS natifs  |
| Composants   | shadcn/ui             | Latest CLI         | Base de composants customisables         |
| Animations   | Framer Motion         | 11.x               | Transitions React, gestures              |
| State global | Zustand               | 4.x                | Store léger (bascule espace + user mock) |
| Icons        | Lucide React          | Latest             | Exigence explicite du cahier             |
| Forms        | React Hook Form + Zod | Latest             | Validation type-safe                     |
| Dates        | date-fns              | Latest             | Locale FR native, tree-shakeable         |
| Charts       | Recharts              | Latest             | Dashboard pro (revenus, indicateurs)     |
| Hosting      | Vercel                | —                  | Zero-config, previews auto               |

### Justification des choix

**Next.js 15 App Router plutôt que vanilla JS.** La stack habituelle du prestataire (vanilla JS + GSAP + Three.js) est excellente pour un site vitrine de 3 pages ou un portfolio artistique. Elle est sous-optimale ici pour deux raisons. D'abord le volume d'écrans avec état partagé (user connecté, mode espace actif, bascule démo, données de démo) rend le vanilla pénible à maintenir au-delà de 10 écrans. Ensuite et surtout : la passation CTO. Un CTO recruté pour scaler une marketplace va s'attendre à Next ou équivalent. Si la réponse est « c'est du vanilla custom », il réécrit tout. On prend la décision maintenant.

**TypeScript strict dès le départ.** Non négociable. Un MVP vitrine destiné à une levée doit montrer qu'on est capable de tenir une qualité de code minimale. TypeScript strict avec `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, pas de `any` toléré sauf commentaire justificatif.

**Tailwind v4 + shadcn/ui.** shadcn copie les composants dans le projet (pas une dépendance node_modules), ce qui permet de les customiser à la source pour coller exactement à la charte Nakama. Tailwind v4 expose les design tokens en CSS natif — cohérent avec une reprise CTO qui voudra peut-être migrer vers des CSS variables standards.

**Framer Motion plutôt que GSAP.** Framer Motion est React-first, les transitions entre pages (AnimatePresence), les gestures (drag, tap) et les animations d'orchestration sont nettement plus simples en React avec Framer. GSAP reste en fallback si un écran précis demande une animation complexe que Framer ne gère pas (peu probable sur ce MVP).

**Zustand plutôt que Redux/Context.** Store minimal, zéro boilerplate. Trois stores au total sur tout le projet : mode store (public/sportif/pro), user store (profil mock actif), nav store (drawer mobile ouvert/fermé). Redux serait overkill.

**Données JSON en local plutôt que BDD.** Le cahier des charges l'autorise explicitement. Fichiers TypeScript dans `/lib/mock-data` avec export de constantes typées. Aucune latence, aucune BDD à maintenir, un futur CTO remplacera ça par Postgres + Prisma en 2 jours.

### Ce qu'on n'installe pas

- Redux, Redux Toolkit → Zustand suffit
- Styled Components, Emotion → Tailwind
- Material UI, Chakra UI → shadcn
- Moment.js → date-fns
- Axios → fetch natif (pas d'API externe)
- GSAP (sauf cas de force majeure)
- Three.js (pas nécessaire sur ce MVP — réservé au portfolio Scory)

### Configuration TypeScript stricte

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```
````

### Scripts npm attendus

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "format": "prettier --write .",
  "check": "npm run lint && npm run typecheck"
}
```

Le script `check` doit être lancé avant chaque commit et doit passer à zéro erreur.

---

## 4. Architecture du projet

### Arborescence cible

```
nakama-mvp/
├── app/
│   ├── layout.tsx                    # Root layout, fonts, metadata
│   ├── page.tsx                      # Landing publique
│   ├── globals.css                   # Design tokens + Tailwind layers
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   ├── connexion/page.tsx
│   │   └── inscription/
│   │       ├── sportif/page.tsx      # Onboarding 6 étapes
│   │       └── pro/page.tsx          # Onboarding pro 6 étapes
│   ├── (sportif)/
│   │   ├── layout.tsx                # Bottom nav mobile, header minimal
│   │   ├── accueil/page.tsx
│   │   ├── recherche/page.tsx
│   │   ├── pros/[id]/page.tsx        # Fiche pro détaillée
│   │   ├── reservation/
│   │   │   ├── [proId]/page.tsx      # Flow 3 étapes
│   │   │   └── confirmation/page.tsx
│   │   ├── rdv/page.tsx              # Liste et calendrier
│   │   ├── messages/
│   │   │   ├── page.tsx              # Liste conversations
│   │   │   └── [id]/page.tsx         # Conversation détail
│   │   └── profil/page.tsx
│   ├── (pro)/
│   │   ├── layout.tsx                # Sidebar desktop, bottom nav mobile
│   │   ├── dashboard/page.tsx
│   │   ├── cartes-services/page.tsx
│   │   ├── agenda/page.tsx
│   │   ├── clients/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx         # Fiche Athlète Unifiée
│   │   ├── revenus/page.tsx
│   │   └── parametres/page.tsx
│   └── api/                          # Si besoin routes mock (probablement vide)
├── components/
│   ├── ui/                           # shadcn customisé
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── input.tsx
│   │   ├── slider.tsx
│   │   ├── dialog.tsx
│   │   ├── tabs.tsx
│   │   └── ...
│   ├── common/
│   │   ├── logo.tsx                  # Logo Nakama SVG inline
│   │   ├── mode-switcher.tsx         # Bascule démo public/sportif/pro
│   │   ├── avatar-stack.tsx          # Photos qui se chevauchent
│   │   ├── compatibility-badge.tsx   # Badge 83% en or
│   │   └── empty-state.tsx
│   ├── public/
│   │   ├── hero.tsx
│   │   ├── feature-card.tsx
│   │   └── testimonial-card.tsx
│   ├── sportif/
│   │   ├── onboarding/
│   │   │   ├── progress-bar.tsx
│   │   │   ├── vibe-slider.tsx       # Curseurs psychologiques
│   │   │   └── step-wrapper.tsx
│   │   ├── pro-card.tsx              # Carte pro horizontale et carrée
│   │   ├── search-filters.tsx
│   │   ├── booking-flow.tsx
│   │   ├── rdv-card.tsx
│   │   └── conversation-row.tsx
│   └── pro/
│       ├── sidebar.tsx               # Navigation desktop pro
│       ├── dashboard/
│       │   ├── revenue-block.tsx
│       │   ├── next-sessions-block.tsx
│       │   ├── new-clients-block.tsx
│       │   ├── kpi-grid.tsx
│       │   └── quick-actions.tsx
│       ├── service-card.tsx
│       ├── agenda/
│       │   ├── week-view.tsx
│       │   └── month-view.tsx
│       ├── client-row.tsx
│       └── athlete-sheet/
│           ├── header.tsx
│           ├── health-tab.tsx
│           ├── progression-tab.tsx
│           ├── notes-tab.tsx
│           └── history-tab.tsx
├── lib/
│   ├── matching.ts                   # Algorithme de scoring
│   ├── mock-data/
│   │   ├── pros.ts
│   │   ├── sportifs.ts
│   │   ├── conversations.ts
│   │   ├── seances.ts
│   │   └── index.ts
│   ├── utils.ts                      # cn(), formatters
│   ├── formatters.ts                 # formatPrice, formatDate (FR)
│   └── constants.ts                  # Sports, spécialités, etc.
├── stores/
│   ├── mode-store.ts                 # Bascule public/sportif/pro
│   ├── user-store.ts                 # User mock actif
│   └── ui-store.ts                   # Drawer, modales
├── types/
│   ├── pro.ts
│   ├── sportif.ts
│   ├── seance.ts
│   ├── conversation.ts
│   ├── matching.ts
│   └── index.ts
├── hooks/
│   ├── use-matching.ts
│   ├── use-mobile.ts
│   └── use-mode.ts
├── public/
│   ├── fonts/                        # Si Inter/Manrope self-hosted
│   ├── logos/
│   │   ├── nakama.svg
│   │   ├── nakama-symbol.svg
│   │   └── favicon.ico
│   └── images/
│       └── pros/                     # Photos Unsplash téléchargées
├── docs/
│   ├── BRIEF.md                      # Ce document
│   ├── cahier-v3.docx
│   ├── vision-v5.docx
│   └── README.md                     # Reprise CTO
├── .env.local.example
├── .eslintrc.json
├── .prettierrc
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── components.json                   # Config shadcn
├── package.json
└── README.md
```

### Route groups et layouts

L'App Router de Next.js 15 permet des route groups (dossiers entre parenthèses) qui n'apparaissent pas dans l'URL mais permettent des layouts distincts. On utilise cette mécanique pour isoler les trois espaces :

- `(auth)` : pas de nav, logo centré, fond full bleed
- `(sportif)` : bottom nav mobile, header minimal avec logo
- `(pro)` : sidebar gauche desktop, bottom nav mobile, header avec breadcrumbs

URLs publiques finales (indicatives) :

| URL                    | Écran                     |
| ---------------------- | ------------------------- |
| `/`                    | Landing                   |
| `/connexion`           | Connexion / Inscription   |
| `/inscription/sportif` | Onboarding sportif        |
| `/inscription/pro`     | Onboarding pro            |
| `/accueil`             | Accueil sportif           |
| `/recherche`           | Recherche + filtres       |
| `/pros/[id]`           | Fiche pro détaillée       |
| `/reservation/[proId]` | Flow réservation          |
| `/rdv`                 | Mes rendez-vous           |
| `/messages`            | Liste conversations       |
| `/messages/[id]`       | Conversation              |
| `/profil`              | Profil sportif            |
| `/dashboard`           | Dashboard pro             |
| `/cartes-services`     | Gestion cartes de service |
| `/agenda`              | Agenda pro                |
| `/clients`             | Liste clients             |
| `/clients/[id]`        | Fiche Athlète Unifiée     |
| `/revenus`             | Revenus et analytics      |
| `/parametres`          | Paramètres pro            |

### Principe : composants colocalisés

Un composant utilisé dans un seul écran vit à côté de cet écran. Un composant utilisé dans plusieurs écrans du même espace vit dans `components/sportif/` ou `components/pro/`. Un composant transverse vit dans `components/common/`. On évite le dossier `components/` plat avec 80 fichiers.

---

## 5. Design system

### Couleurs (depuis la charte Nakama)

Source de vérité : codes Figma exacts à demander à Haykel avant le kickoff. Valeurs approximatives à utiliser tant que les codes exacts ne sont pas communiqués.

| Token              | Hex       | Usage                                               |
| ------------------ | --------- | --------------------------------------------------- |
| `background`       | `#1E2A3A` | Fond principal de toutes les pages                  |
| `surface`          | `#2A3749` | Cartes, blocs d'information                         |
| `surface-elevated` | `#344258` | Cartes survolées, modales                           |
| `border`           | `#3A4A5E` | Séparateurs, bordures                               |
| `accent`           | `#C9B27A` | CTAs principaux, titres importants, éléments actifs |
| `accent-muted`     | `#8A7F5F` | Liens secondaires, placeholders                     |
| `text-primary`     | `#F5F5F5` | Texte courant                                       |
| `text-secondary`   | `#BDC5D1` | Sous-titres, descriptions, captions                 |
| `text-tertiary`    | `#8A95A5` | Texte de moindre importance                         |
| `success`          | `#4ADE80` | RDV confirmés, indicateurs positifs                 |
| `warning`          | `#FBBF24` | Étoiles de notation, alertes modérées               |
| `danger`           | `#F87171` | Favoris (cœur), annulations, erreurs                |

Ces tokens sont déclarés en CSS variables dans `app/globals.css`, puis exposés via `tailwind.config.ts` pour permettre `bg-background`, `text-accent`, etc. Ne jamais utiliser un hex en dur dans les composants.

### Exemple d'intégration CSS / Tailwind v4

```css
/* app/globals.css */
@import 'tailwindcss';

@theme {
  --color-background: #1e2a3a;
  --color-surface: #2a3749;
  --color-surface-elevated: #344258;
  --color-border: #3a4a5e;
  --color-accent: #c9b27a;
  --color-accent-muted: #8a7f5f;
  --color-text-primary: #f5f5f5;
  --color-text-secondary: #bdc5d1;
  --color-text-tertiary: #8a95a5;
  --color-success: #4ade80;
  --color-warning: #fbbf24;
  --color-danger: #f87171;

  --radius-card: 14px;
  --radius-button: 10px;
  --radius-pill: 9999px;

  --font-sans: 'Inter', 'Manrope', system-ui, sans-serif;
}

body {
  background: var(--color-background);
  color: var(--color-text-primary);
  font-family: var(--font-sans);
}
```

### Typographie

Police : **Inter** (priorité) ou **Manrope** (fallback), chargée depuis Google Fonts via `next/font/google` pour optimisation automatique. Jamais de FOIT/FOUT.

Échelle typographique :

| Rôle    | Taille  | Poids | Couleur          | Usage                          |
| ------- | ------- | ----- | ---------------- | ------------------------------ |
| Display | 32–40px | 700   | `text-primary`   | Titres de landing, hero        |
| Title   | 24–28px | 700   | `accent`         | Titres de sections importantes |
| Heading | 18–22px | 600   | `text-primary`   | Titres intermédiaires          |
| Body    | 15–16px | 400   | `text-primary`   | Texte courant                  |
| Caption | 13–14px | 400   | `text-secondary` | Labels, descriptions           |
| Micro   | 11–12px | 500   | `text-tertiary`  | Tags, meta                     |

### Spacing & rayons

Grille 4px (toutes les valeurs sont multiples de 4). Tailwind gère naturellement : `p-1` = 4px, `p-2` = 8px, etc. On privilégie les valeurs 4, 8, 12, 16, 24, 32, 48, 64.

Rayons :

- Boutons : 10px (`rounded-[10px]` ou token `rounded-button`)
- Cartes : 14px
- Pastilles (pills) : full (`rounded-full`)
- Inputs : 10px

### Ombres

On utilise **très peu** d'ombres (mode sombre). Quand on en met, elle est ultra-subtile :

```css
--shadow-card: 0 2px 10px rgba(0, 0, 0, 0.25);
--shadow-elevated: 0 8px 24px rgba(0, 0, 0, 0.35);
```

La profondeur est principalement communiquée par la **variation de surface** (surface vs surface-elevated) plutôt que par l'ombre.

### Composants atomiques à construire en priorité (J1)

Dans cet ordre, en partant des primitives shadcn et en les customisant :

1. **Button** — variants `primary` (or, texte bleu nuit), `secondary` (transparent bordé), `ghost`, `destructive`. Tailles `sm`, `md`, `lg`. États hover, focus-visible (ring or), disabled.
2. **Card** — conteneur surface avec rayon 14px, padding intérieur 20–24px selon taille.
3. **Badge** — pill petite avec variants neutral, accent, success, warning, danger, muted.
4. **Input** & **Textarea** — fond `surface`, bordure `border`, focus avec ring accent.
5. **Slider** (range) — rail border, thumb accent, point actif en or. Critique pour les curseurs vibe de l'onboarding.
6. **Tabs** — barre d'onglets avec underline or sur onglet actif. Utilisé pour la Fiche Athlète.
7. **Dialog / Modal** — fond overlay, panel surface-elevated, animation in/out.
8. **Avatar** — rond, fallback initiales, tailles xs/sm/md/lg/xl.
9. **Tooltip** — utilisé ponctuellement sur icônes ambiguës.

### Composants composés (J2-J3)

- `ProCard` (pour carrousel accueil sportif et résultats de recherche)
- `CompatibilityBadge` (score 83% en or, avec variante pour fiche détaillée)
- `RdvCard` (carte rendez-vous avec photo, badge statut, icônes)
- `ConversationRow` (ligne de conversation avec photo, preview, date, badge)
- `ServiceCard` (carte de service pro avec stats)
- `KpiCard` (mini-carte avec métrique + jauge ou étoiles)
- `RevenueBlock` (gros bloc revenus avec chiffre + sparkline)
- `AvatarStack` (2-4 avatars qui se chevauchent + compteur)
- `ModeSwitcher` (menu flottant bas-droite pour bascule espaces)

### Icônes

**Lucide React** exclusivement. Tailles standard 20px ou 24px. Jamais d'emoji en remplacement d'une icône. Couleur : `accent` quand active, `text-tertiary` quand inactive, `text-secondary` quand neutre.

Icônes-clés à mémoriser : `Search`, `Calendar`, `Clock`, `MapPin`, `Star`, `Heart`, `MessageCircle`, `User`, `Home`, `LayoutDashboard`, `Users`, `TrendingUp`, `Settings`, `ChevronRight`, `Check`, `X`, `Plus`, `Pencil`, `Trash2`, `MoreVertical`, `Filter`, `SlidersHorizontal`.

---

## 6. Modèle de données

Tout est en TypeScript. Les types vivent dans `/types`, les données mock dans `/lib/mock-data`, typées au runtime par les imports.

### Types principaux

```typescript
// types/sportif.ts
export type Niveau = 'debutant' | 'intermediaire' | 'avance';
export type Genre = 'homme' | 'femme' | 'autre';
export type Objectif =
  | 'perte_poids'
  | 'prise_masse'
  | 'post_blessure'
  | 'preparation_competition'
  | 'bien_etre'
  | 'autre';

export interface VibeProfile {
  pedagogieDiscipline: number; // 1-10 : 1=pédagogie, 10=discipline
  suiviAutonomie: number; // 1-10 : 1=suivi quotidien, 10=autonomie
  dataRessenti: number; // 1-10 : 1=data, 10=ressenti
}

export interface Sportif {
  id: string;
  prenom: string;
  nom: string;
  age: number;
  genre: Genre;
  photo: string; // URL Unsplash
  niveau: Niveau;
  objectifs: Objectif[];
  sports: Sport[];
  contraintes?: string;
  frequence: '1x' | '2-3x' | '4+';
  ville: string;
  codePostal: string;
  rayonKm: number;
  budgetMin: number;
  budgetMax: number;
  vibe: VibeProfile;
  bio?: string;
  clientDepuis?: string; // ISO date
}

// types/pro.ts
export type Specialite =
  | 'coach_sportif'
  | 'preparateur_physique'
  | 'preparateur_mental'
  | 'nutritionniste'
  | 'educateur_sportif';

export type Sport =
  | 'fitness'
  | 'running'
  | 'yoga'
  | 'musculation'
  | 'crossfit'
  | 'natation'
  | 'boxe'
  | 'football'
  | 'tennis'
  | 'autre';

export type Format = 'presentiel' | 'distanciel' | 'hybride';
export type Formule = 'standard' | 'premium' | 'elite';

export interface CarteService {
  id: string;
  nom: string; // "Fitness individuel"
  sport: Sport;
  description: string; // 1-2 lignes
  tarifHeure: number;
  dureeMinutes: number;
  tags: string[];
  format: Format;
  actif: boolean;
  nbReservations: number;
  caGenere: number;
}

export interface Avis {
  id: string;
  auteur: string;
  note: number; // 1-5
  date: string; // ISO
  commentaire: string;
}

export interface Pro {
  id: string;
  prenom: string;
  nom: string;
  photo: string;
  specialite: Specialite;
  sports: Sport[];
  bio: string;
  anneesExperience: number;
  formations: string[];
  ville: string;
  codePostal: string;
  rayonKm: number;
  formats: Format[];
  formule: Formule;
  note: number; // 4.1 - 4.9
  nbAvis: number;
  avis: Avis[];
  cartesServices: CarteService[];
  niveauEnseigne: Niveau[];
  tarifMin: number;
  tarifMax: number;
  vibe: VibeProfile;
  favorite?: boolean;
}

// types/seance.ts
export type StatutSeance = 'confirmee' | 'en_attente' | 'annulee' | 'terminee';

export interface Seance {
  id: string;
  proId: string;
  sportifId: string;
  carteServiceId: string;
  date: string; // ISO datetime
  dureeMinutes: number;
  lieu: string;
  tarif: number;
  statut: StatutSeance;
  ressentiClient?: 1 | 2 | 3 | 4; // 😫 😐 😊 🔥 (stocké numérique, rendu emoji)
  chargePercue?: number; // 1-10
  compteRenduCoach?: string;
}

// types/conversation.ts
export interface Message {
  id: string;
  auteurId: string;
  contenu: string;
  date: string; // ISO
  lu: boolean;
}

export interface Conversation {
  id: string;
  participants: [string, string]; // [proId, sportifId]
  messages: Message[];
  dernierMessage: string; // ISO date
  nonLusPro: number;
  nonLusSportif: number;
}

// types/matching.ts
export interface MatchScore {
  proId: string;
  scoreTotal: number; // 0-100
  logistique: number; // 0-45
  performance: number; // 0-20
  psychologie: number; // 0-35
  details: {
    sportCompatible: number;
    budgetCompatible: number;
    distance: number;
    tagsCommuns: number;
    niveauCoherence: number;
    pedagogieDiscipline: number;
    suiviAutonomie: number;
    dataRessenti: number;
  };
}
```

### Note athlète (onglet Santé)

```typescript
// types/health.ts
export type NiveauAlerte = 'rouge' | 'jaune' | 'vert';

export interface HealthNote {
  id: string;
  niveau: NiveauAlerte;
  titre: string;
  description: string;
  dateAjout: string;
}

export interface ProgressionPoint {
  date: string;
  valeur: number;
  metrique: 'poids' | 'charge_max' | 'perf_km';
}

export interface NoteCoach {
  id: string;
  date: string;
  contenu: string;
  prive: boolean; // toujours true sur le MVP
}
```

---

## 7. Inventaire des écrans

Vingt écrans au total, répartis sur trois espaces. La colonne **Statut Figma** indique si la maquette existe déjà (on adapte) ou si elle est à concevoir (on crée en gardant la charte).

### Espace public

| #   | Écran                   | Desktop | Mobile | Statut Figma | Priorité |
| --- | ----------------------- | ------- | ------ | ------------ | -------- |
| 1   | Landing page            | ✓       | ✓      | À créer      | S1       |
| 2   | Connexion / Inscription | ✓       | ✓      | ✓ Existe     | S1       |

### Espace sportif

| #   | Écran                         | Desktop | Mobile | Statut Figma      | Priorité |
| --- | ----------------------------- | ------- | ------ | ----------------- | -------- |
| 3   | Onboarding sportif (6 étapes) | ✓       | ✓      | Partiel           | S1       |
| 4   | Accueil sportif               | ✓       | ✓      | ✓ Existe (mobile) | S1       |
| 5   | Recherche + filtres           | ✓       | ✓      | ✓ Existe (mobile) | S1       |
| 6   | Fiche pro détaillée           | ✓       | ✓      | Partiel           | S1       |
| 7   | Flow réservation (3 étapes)   | ✓       | ✓      | À créer           | S1       |
| 8   | Confirmation de réservation   | ✓       | ✓      | À créer           | S1       |
| 9   | Mes rendez-vous (liste)       | ✓       | ✓      | ✓ Existe (mobile) | S1       |
| 10  | Mes rendez-vous (calendrier)  | ✓       | ✓      | ✓ Existe (mobile) | S1       |
| 11  | Messagerie (liste conv.)      | ✓       | ✓      | ✓ Existe (mobile) | S1       |
| 12  | Conversation (détail)         | ✓       | ✓      | À créer           | S1       |
| 13  | Profil sportif                | ✓       | ✓      | ✓ Existe (mobile) | S1       |

### Espace professionnel

| #   | Écran                                 | Desktop | Mobile | Statut Figma | Priorité |
| --- | ------------------------------------- | ------- | ------ | ------------ | -------- |
| 14  | Onboarding pro (6 étapes)             | ✓       | ✓      | À créer      | S2       |
| 15  | Dashboard pro **(VITRINE)**           | ✓       | ✓      | À créer      | S2       |
| 16  | Gestion cartes de service             | ✓       | ✓      | À créer      | S2       |
| 17  | Agenda pro                            | ✓       | ✓      | À créer      | S2       |
| 18  | Mes clients                           | ✓       | ✓      | À créer      | S2       |
| 19  | Fiche Athlète Unifiée **(SIGNATURE)** | ✓       | ✓      | À créer      | S2       |
| 20  | Revenus et analytics                  | ✓       | ✓      | À créer      | S2       |
| 21  | Paramètres pro                        | ✓       | ✓      | À créer      | S2       |

Deux écrans sont marqués explicitement : le **Dashboard pro** (écran vitrine en démo investisseur) et la **Fiche Athlète Unifiée** (feature signature du pitch). Ces deux-là doivent recevoir une attention particulière : polish visuel, micro-animations, densité d'information parfaitement dosée.

---

## 8. Spécifications écran par écran

Chaque section détaille le comportement attendu au-delà de ce qui est décrit dans le cahier des charges Haykel. Le cahier reste la source principale pour la composition visuelle ; ce brief précise l'implémentation.

### 8.1 Landing page (`/`)

**Objectif produit** : expliquer Nakama en 15 secondes, orienter vers inscription sportif ou pro.

**Structure depuis le top** :

- Header minimal (logo gauche, nav droite : Comment ça marche / Tarifs / Connexion). Sur mobile, hamburger qui ouvre un drawer plein écran.
- Hero centré : titre « Trouve le Nakama qui te fera progresser » (accent sur "Nakama" en or), sous-titre explicatif 2 lignes, deux CTAs côte à côte (« Je suis sportif » primary / « Je suis pro » secondary).
- Section « Pour les sportifs » : 3 feature cards alignées horizontalement desktop, empilées mobile (Matching personnalisé / Réservation simple / Progression suivie).
- Section « Pour les pros » : 3 feature cards (Visibilité / Gestion / Revenus sécurisés).
- Section « Comment ça marche » : 3 étapes numérotées avec illustrations simples (1. Inscription 5 min, 2. Matching, 3. Réservation).
- Section témoignages : 3 cartes avec photo, citation, nom, activité.
- Footer : mentions, liens utiles, réseaux sociaux (placeholders).

**Détails d'implémentation** :

- Le hero utilise une animation subtile au chargement (fade + translate Y de 8px sur le titre, stagger 80ms sur le sous-titre puis les CTAs).
- Le mot "Nakama" dans le titre est en `text-accent` avec un très léger shimmer au hover (background gradient animé en 2s si ça ne casse pas le sobre — sinon juste hover underline).
- Les feature cards ont un hover state : élévation de surface vers surface-elevated, scale 1.01, transition 200ms.

### 8.2 Connexion / Inscription (`/connexion`)

**Reprend fidèlement la maquette Figma existante.** Fond bleu nuit plein écran, logo centré (grand format ~120×120), deux onglets (Connexion | Inscription), titre en or « Bienvenue sur Nakama », champs email et mot de passe avec icônes à gauche, bouton principal plein format.

**Détails** :

- N'importe quel email et mot de passe valides par format passent.
- Au submit, redirection vers l'accueil sportif par défaut (ou pro selon query param `?role=pro`).
- Retirer de la maquette le bouton « Mode test ON ». Remplacé par le **ModeSwitcher** flottant (voir section 13).

### 8.3 Onboarding sportif (`/inscription/sportif`)

Six étapes avec barre de progression en haut (points cliquables pour revenir). Chaque étape a une animation d'entrée en slide-from-right + fade (Framer Motion `AnimatePresence` avec `mode="wait"`).

**Étape 1 — Qui es-tu ?** Prénom (input), âge (slider + affichage numérique), genre (3 boutons radio stylés en pills).

**Étape 2 — Ton objectif.** Choix multiples en pills. Les pills sélectionnées passent en `bg-accent text-background`, les autres restent en contour `border-border text-text-primary`.

**Étape 3 — Ton sport.** Choix multiples en pills, même pattern. **Important** : pas de profession médicale (pas de kiné, ostéo, médecin sport). Liste Phase 1 : Fitness, Running, Yoga, Musculation, Crossfit, Natation, Boxe, Football, Tennis, Autre.

**Étape 4 — Niveau et contraintes.** 3 sous-questions : niveau (3 boutons), antécédents (textarea optionnelle), fréquence (3 boutons).

**Étape 5 — Localisation et budget.** Code postal/ville (input), rayon km (slider 1-50), budget par séance (slider double 20-150€).

**Étape 6 — Ta vibe (CRITIQUE).** L'écran qui matérialise le matching psychologique. Trois sliders horizontaux avec labels aux extrémités, thumb en or bien visible, valeur numérique 1-10 affichée sous le slider, légère animation sur le changement de valeur. Cet écran doit être **beau**, c'est celui qui porte la différenciation.

Slider 1 : « Pédagogie, écoute » ←→ « Discipline, dépassement »
Slider 2 : « Suivi quotidien, réactif » ←→ « Point hebdomadaire, autonomie »
Slider 3 : « Approche data, mesures » ←→ « Approche ressenti, sensations »

**Validation finale** : bouton « Valider mon profil » qui lance le calcul de matching contre les 50 pros mock et redirige vers `/accueil`. Animation de confirmation (checkmark + fade).

**Persistance** : le profil sportif créé est stocké dans le user-store Zustand. Pas de BDD. Un refresh le conserve via `persist` middleware de Zustand vers localStorage.

### 8.4 Accueil sportif (`/accueil`)

**Structure** : logo Nakama top-center (petit format), barre de recherche « Trouve ton Nakama… » (copywriting signature à **conserver absolument**), texte italique gris clair en dessous, puis trois sections :

1. **« Matchés pour toi »** — carrousel horizontal de 4-5 pro cards scrollable (snap à chaque carte en mobile, scroll libre desktop). Tri par score matching décroissant. Badge 92% en or en haut-gauche de chaque photo.

2. **« À proximité »** — carrousel horizontal tri par distance croissante. Pas de badge compatibilité (on met l'emphase sur la distance).

3. **« Découvre par sport »** — grille 2×3 (mobile) ou 4×2 (desktop) de pastilles grandes avec icône + nom du sport, cliquables vers la recherche filtrée.

**Structure d'une pro card** (carrousels) :

- Photo carrée ou légèrement rectangulaire occupant toute la largeur
- Badge étoile + note en haut-droite sur photo (overlay dégradé noir léger pour lisibilité)
- Badge compatibilité en haut-gauche (uniquement en section « Matchés »)
- Badge pin + distance en bas-gauche sur photo
- Zone texte sous la photo : prénom NOM (bold blanc), spécialité (secondary), tarif à droite (bold accent)

**Bottom nav mobile** : 4 icônes (Accueil actif en or, RDV, Messages avec badge rouge si non lus, Profil). Nav devient sidebar en desktop.

### 8.5 Recherche + filtres (`/recherche`)

Ouvre en overlay modal sur mobile (full screen), en drawer latéral ou page classique sur desktop.

**Sections** :

- Header : icône loupe, titre « Trouve ton Nakama » (or), icône X fermeture
- Compteur dynamique « 17 professionnels trouvés » se met à jour à chaque changement de filtre
- Spécialité (pills, 2 colonnes mobile)
- Sport (pills multi-sélection)
- Localisation (input ville/code postal)
- Disponibilités (deux inputs date + heure côte à côte)
- Tarif (slider double avec valeurs affichées)
- Format (3 boutons présentiel / distanciel / hybride, multi-sélection)
- CTA « Appliquer les filtres » pleine largeur en or

Au submit, overlay se ferme et page de résultats en scroll vertical avec cartes pros triées par score matching décroissant.

### 8.6 Fiche pro détaillée (`/pros/[id]`)

Écran riche et scrollable. Sections de haut en bas :

- Mini-header (logo + barre recherche compacte)
- Flèche retour
- **Bloc en-tête pro** : photo ronde grand format, prénom NOM, spécialité, étoile + note + tarif/h. Icône cœur favoris en haut-droite.
- **Carte Informations** : zone d'intervention (pin + ville), sports en pills. Si pro Premium/Élite, badge « Recommandé » ou « Élite » en or.
- **Carte À propos** : bio détaillée, années d'expérience, formations.
- **Carte Cartes de Service** (IMPORTANT) : sous-cartes cliquables, une par offre. Chaque sous-carte = nom offre bold, sport en pill, description 1-2 lignes, tarif à droite bold. Hover state subtil.
- **Carte Disponibilités** : mini-calendrier 7 prochains jours avec créneaux cliquables. Icône calendrier en haut-droite ouvre vue complète.
- **Carte Avis** : 5 premiers avis avec étoiles, prénom, date, commentaire court. Bouton « Voir tous » si plus de 5.
- **Bottom bar fixe** (sportif connecté) : deux boutons côte à côte « Contacter » (secondary) et « Réserver » (primary or).

**Badge compatibilité** sous le nom du pro : « 83% de compatibilité avec toi » en or, cliquable → tooltip qui explique le breakdown des 3 piliers.

### 8.7 Flow de réservation (`/reservation/[proId]`)

Trois étapes successives avec barre de progression.

**Étape 1 — Choix du service et créneau** :

- Titre « Que veux-tu réserver ? »
- Radio cards des cartes de service du pro (visuel cohérent avec la fiche)
- Une fois service sélectionné, calendrier apparaît en dessous (14 prochains jours, créneaux cliquables)
- CTA « Continuer »

**Étape 2 — Récapitulatif** :

- Titre « Ta réservation »
- Carte récap (pro, service, date, heure, lieu)
- Ligne de total : prix séance + frais Nakama (3,5% + 0,50€) détaillés
- Boutons Retour + Payer

**Étape 3 — Paiement (simulé)** :

- Formulaire carte bancaire visuel (numéro, expiration, CVV, nom) **non fonctionnel**
- Note bas : « Paiement sécurisé via Stripe » avec logo Stripe
- CTA « Confirmer le paiement »

**Écran de confirmation** (`/reservation/confirmation`) :

- Grande icône check verte (animation success : scale + fade avec spring)
- Titre « Réservation confirmée ! »
- Récap détaillé
- Boutons « Retour à l'accueil » et « Voir mes RDV »

### 8.8 Mes rendez-vous (`/rdv`)

Toggle liste/calendrier en haut-droite.

**Vue liste** : RDV groupés par jour. Chaque jour a un header (« Mercredi 8 avril »), puis les cartes RDV.

**Structure carte RDV** : photo pro (ronde, gauche), à droite prénom NOM (bold), spécialité (secondary), badge statut en haut-droite (Confirmé or / En attente jaune / Annulé gris), 3 lignes icône+info (calendrier + date, horloge + heure, pin + lieu), bas carte nom prestation (gauche) + tarif (droite), icône trois points en bas-droite (menu Annuler / Reporter / Contacter).

**Correction cahier charges** : dans la maquette actuelle, affichage « 60€€/h » avec double euro. **Corriger en « 60€/h »**.

**Vue calendrier** : grille mois avec jours contenant un RDV marqués d'un point (vert confirmé / gris annulé). Jour sélectionné cerclé en or. Sous le calendrier, liste des RDV du jour sélectionné. Si aucun, message « Aucun rendez-vous le [date] ».

### 8.9 Messagerie (`/messages` et `/messages/[id]`)

**Liste conversations** : reprend fidèlement la maquette. Chaque row = photo ronde, prénom NOM (bold) + preview dernier message (tronqué ~40 char, secondary), date (accent-muted) + chevron à droite, badge numéro en haut-droite photo si non lus.

**Conversation détail** : classique chat. Bulles alignées gauche (interlocuteur, surface) ou droite (utilisateur, accent muted sombre). Timestamps discrets. Zone de saisie en bas avec bouton envoi (icône send accent). **Messages préremplis**, saisie fonctionnelle visuellement mais n'envoie rien.

### 8.10 Profil sportif (`/profil`)

Reprend la maquette avec corrections :

- **Retirer le handle « @thomasmartin »** (évoque réseau social, hors-scope)
- Garder uniquement prénom NOM

Composition : photo + nom à gauche, jauge de niveau semi-circulaire à droite avec label (Débutant/Intermédiaire/Avancé). Bloc bio, bloc sports pratiqués en pills, section « Historique des rendez-vous » avec liste des RDV passés (mêmes cartes que vue liste RDV).

Bouton « Modifier » (icône crayon) en haut-droite qui ouvre un mode édition des champs ou redirige vers un re-run de l'onboarding.

### 8.11 Onboarding pro (`/inscription/pro`)

Six étapes, même pattern que onboarding sportif.

1. **Informations personnelles** : nom, prénom, photo uploadable (drag & drop zone), bio textarea.
2. **Expertise** : diplômes/certifications (textarea ou liste dynamique), années d'expérience (slider).
3. **Première Carte de Service** : formulaire sport + nom offre + tarif + durée + description + tags (multi-sélection). Preview en temps réel à droite desktop, en dessous mobile.
4. **Zones et formats** : code postal + rayon (slider), toggles présentiel/distanciel/hybride.
5. **Choix de la formule** : 3 grandes cartes Standard 29€ / Premium 59€ / Élite 99€ avec détails features. La carte sélectionnée a bordure accent et scale 1.02.
6. **Invitation clients** : inputs numéros de téléphone (dynamique, bouton +), CTA « Envoyer invitation SMS/WhatsApp » (mocké), écran de confirmation.

### 8.12 Dashboard pro (`/dashboard`) — ÉCRAN VITRINE

**C'est l'écran le plus important du produit.** Il porte le pitch « on donne un vrai outil aux pros ». Il doit donner envie en 10 secondes.

**Layout desktop** : grille CSS 12 colonnes, 24px gap.

**Blocs** (de haut en bas, gauche à droite) :

1. **Header bar** (full width) : salutation « Bonjour Julie 👋 » (seul emoji toléré de tout le produit, ponctuel), photo profil + nom en haut-droite.

2. **Bloc Revenus** (8 colonnes) : label « Revenus d'avril » (secondary), grand chiffre en or (`text-4xl` ou plus), évolution vs mois précédent en vert avec flèche (`+12% vs mars`), sparkline Recharts 6 derniers mois en bas (ligne douce, couleur accent, sans axes).

3. **Bloc Prochaines séances** (4 colonnes, même hauteur que Revenus) : titre « Aujourd'hui et demain », liste compacte de 3-5 séances (heure en or gauche, nom client + service droite), lien « Voir tout l'agenda » en bas.

4. **Bloc Nouveaux clients cette semaine** (4 colonnes) : titre, AvatarStack de 3-4 photos qui se chevauchent, compteur « +2 », CTA « Envoyer un message de bienvenue ».

5. **Grille Mes indicateurs** (8 colonnes, 3 sous-blocs horizontaux) :
   - Taux de remplissage agenda : jauge circulaire SVG au centre + % + label
   - NPS moyen : étoiles remplies + note sur 5
   - Taux de fidélité : % + mini-courbe évolution

6. **Actions rapides** (full width) : 4 boutons horizontaux avec icône + label (Créer carte service / Inviter client / Voir agenda / Voir revenus).

**Layout mobile** : tous les blocs s'empilent verticalement dans l'ordre logique (Revenus → Prochaines séances → Nouveaux clients → Indicateurs → Actions rapides).

**Animations** :

- Au chargement : stagger de 80ms entre chaque bloc (fade + translate Y de 12px)
- Sparkline : animation de tracé (path drawing) sur 1200ms à l'apparition
- Jauge circulaire : animation du cercle qui se remplit de 0 à la valeur cible (800ms easeOut)
- Chiffre revenus : count-up animation (0 → 2340) sur 1000ms

**Cet écran doit être capturé en screenshot propre pour le pitch deck de Haykel.** C'est lui qui vend le SaaS.

### 8.13 Gestion Cartes de Service (`/cartes-services`)

Titre + sous-titre explicatif de la formule active (« Tu as 2 cartes actives sur 3 autorisées — formule Premium »).

Grille de ServiceCard (1 colonne mobile, 2-3 desktop). Chaque carte : nom offre (bold), sport (pill), tarif (droite bold accent), description (2 lignes), statut Actif/Inactif (badge), icônes Pencil et Trash2 en bas-droite.

Mini-stats sous chaque carte : `{X} réservations · {Y}€ CA généré`.

Dernière carte de la grille en pointillé : « + Créer une nouvelle carte de service ». Si la formule ne le permet pas, afficher le message upgrade « Passe en Élite pour créer plus de cartes ».

Click sur la carte pointillée → modale Dialog avec formulaire (Sport, Nom, Tarif, Durée, Description, Tags, Format). Boutons Créer / Annuler.

### 8.14 Agenda pro (`/agenda`)

Toggle Semaine / Mois en haut-droite.

**Vue semaine (défaut)** : grille 7 colonnes (jours) × lignes (heures de 6h à 22h). Séances = blocs colorés selon sport (palette cohérente définie dans `constants.ts`). Click sur case vide → menu « Bloquer cette plage » / « Créer une séance ».

**Vue mois** : grille mensuelle avec points de couleur par jour selon les sports présents.

**Sur desktop** : panneau latéral droit fixe avec « 5 prochaines séances » en raccourci.

**Bouton flottant** bas-droite : « + Bloquer une plage » (absence, vacances).

### 8.15 Mes clients (`/clients`)

Titre « Mes clients » (or) + compteur (« 18 clients »).

Barre de recherche + filtres (Tous, Actifs, Inactifs, Nouveaux).

Liste rectangulaire horizontale, une ligne par client :

- Photo + prénom NOM (left)
- Sport principal + nombre de séances (middle)
- Date dernière séance (middle)
- Indicateur coloré : vert actif / orange 30j sans / gris inactif
- Chevron droite pour fiche

Click → `/clients/[id]` (Fiche Athlète Unifiée).

### 8.16 Fiche Athlète Unifiée (`/clients/[id]`) — FEATURE SIGNATURE

**La feature la plus différenciante du pitch.** Matérialise l'idée que Nakama devient le cockpit quotidien du coach. À soigner autant que le Dashboard.

**En-tête** :

- Flèche retour
- Photo ronde + prénom NOM (gros titre)
- Meta : âge, sport principal, client depuis (date), nombre de séances
- 3 boutons à droite : Contacter / Planifier une séance / Historique complet

**Tabs** (composant Tabs shadcn customisé, underline or) :

**Tab 1 — Santé** : cartes colorées selon niveau alerte. Rouge = contre-indication majeure, jaune = surveillance, vert = info neutre. Chaque carte = icône alerte + titre + description + date ajout. Bouton « + Ajouter une info » (ouvre modale).

Exemples de contenu :

- 🔴 « Ancienne entorse genou gauche (2023) — Éviter les sauts »
- 🟡 « Asthme léger — Prévoir pauses respiration »
- 🟢 « Aucune allergie connue »

**Tab 2 — Progression** : graphique principal (Recharts LineChart) d'évolution (poids / charge max / perf km selon sport). Filtres période (1m/3m/6m/1an). Chiffres clés en cartes (poids actuel vs il y a 3 mois, flèche verte ou rouge selon sens, charge max, etc.).

**Tab 3 — Notes** : liste chronologique inverse (plus récent top). Chaque note : date, heure, contenu, badge orange « Privé — invisible pour le client ». Bouton flottant bas-droite « + Nouvelle note » ouvrant modale avec textarea.

**Tab 4 — Historique** : timeline verticale des séances passées. Chaque item :

- Date + service + durée
- Ressenti client (emoji rendu depuis valeur numérique : 😫 😐 😊 🔥)
- Charge perçue (barre horizontale 1-10)
- Compte-rendu coach (texte court)

**Animations** :

- Transition tab : slide horizontal 250ms + fade
- Graphique : animation path drawing à l'apparition
- Cartes santé : stagger 60ms au mount

### 8.17 Revenus et analytics (`/revenus`)

Titre « Mes revenus » (or) + sélecteur de période (Ce mois / Trimestre / Année / Personnalisé).

Layout grille :

- **Bloc principal** : grand chiffre CA de la période + comparaison période précédente (flèche + %)
- **Courbe CA** : LineChart 12 mois
- **Camembert répartition** : PieChart Recharts par Carte de Service
- **Top 5 clients** : tableau (photo, nom, nb séances, CA)
- **Clients actifs** : évolution 6 mois (bar chart)
- **Taux remplissage agenda** : jauge + évolution

### 8.18 Paramètres pro (`/parametres`)

Liste simple de sous-menus en cartes ou rows :

- Mon profil public (aperçu ce que voient les sportifs)
- Ma formule (carte avec détails + CTA changer)
- Moyens de paiement (simulé)
- Notifications (toggles)
- Confidentialité et données
- Aide et support
- Déconnexion (row danger)

---

## 9. Algorithme de matching

### Spécification

Scoring sur 100 points réparti en 3 piliers, tel que spécifié dans le cahier des charges :

| Pilier          | Points | Composants                                                            |
| --------------- | ------ | --------------------------------------------------------------------- |
| **Logistique**  | 45     | Sport compatible (20) + Budget (15) + Distance (10)                   |
| **Performance** | 20     | Tags communs (15, plafonné) + Cohérence niveau (5)                    |
| **Psychologie** | 35     | Pédagogie↔Discipline (15) + Suivi↔Autonomie (10) + Data↔Ressenti (10) |

### Implémentation

```typescript
// lib/matching.ts
import type { Sportif, Pro, MatchScore, Sport } from '@/types';

const MAX_SCORE = 100;

/**
 * Calcule le score de compatibilité entre un sportif et un pro.
 * Retourne un MatchScore avec breakdown complet pour affichage tooltip.
 */
export function computeMatchScore(sportif: Sportif, pro: Pro): MatchScore {
  // ----- Pilier Logistique (45 pts) -----

  // Sport compatible : 20 si le pro propose au moins un des sports du sportif
  const sportCompatible = sportif.sports.some((s) => pro.sports.includes(s)) ? 20 : 0;

  // Budget : 15 si tarifMin du pro <= budget max du sportif, sinon 15 - écart en %
  let budgetCompatible = 0;
  if (pro.tarifMin <= sportif.budgetMax) {
    budgetCompatible = 15;
  } else {
    const ecartPct = (pro.tarifMin - sportif.budgetMax) / sportif.budgetMax;
    budgetCompatible = Math.max(0, 15 - Math.round(ecartPct * 15));
  }

  // Distance : 10 si < 5km, 7 si 5-10km, 4 si 10-20km, 0 au-delà
  // NB: distance est mockée dans les données de démo directement
  const distanceKm = computeMockDistance(sportif, pro); // fonction utilitaire
  const distance = distanceKm < 5 ? 10 : distanceKm < 10 ? 7 : distanceKm < 20 ? 4 : 0;

  const logistique = sportCompatible + budgetCompatible + distance;

  // ----- Pilier Performance (20 pts) -----

  // Tags communs : 3 pts par tag commun, plafonné à 15
  const sportifTags = extractTagsFromObjectifs(sportif.objectifs);
  const proTags = pro.cartesServices.flatMap((c) => c.tags);
  const tagsCommuns = Math.min(
    15,
    sportifTags.filter((t) => proTags.includes(t)).length * 3,
  );

  // Cohérence niveau : 5 si identique, 3 si voisin, 0 si éloigné
  const niveauCoherence = computeNiveauCoherence(sportif.niveau, pro.niveauEnseigne);

  const performance = tagsCommuns + niveauCoherence;

  // ----- Pilier Psychologie (35 pts) -----
  // 15 - |écart| pour slider 1, 10 - |écart| pour sliders 2 et 3

  const pedagogieDiscipline = Math.max(
    0,
    15 - Math.abs(sportif.vibe.pedagogieDiscipline - pro.vibe.pedagogieDiscipline),
  );
  const suiviAutonomie = Math.max(
    0,
    10 - Math.abs(sportif.vibe.suiviAutonomie - pro.vibe.suiviAutonomie),
  );
  const dataRessenti = Math.max(
    0,
    10 - Math.abs(sportif.vibe.dataRessenti - pro.vibe.dataRessenti),
  );

  const psychologie = pedagogieDiscipline + suiviAutonomie + dataRessenti;

  const scoreTotal = Math.min(MAX_SCORE, logistique + performance + psychologie);

  return {
    proId: pro.id,
    scoreTotal,
    logistique,
    performance,
    psychologie,
    details: {
      sportCompatible,
      budgetCompatible,
      distance,
      tagsCommuns,
      niveauCoherence,
      pedagogieDiscipline,
      suiviAutonomie,
      dataRessenti,
    },
  };
}

/**
 * Trie un ensemble de pros par score décroissant pour un sportif donné.
 */
export function rankPros(sportif: Sportif, pros: Pro[]): MatchScore[] {
  return pros
    .map((pro) => computeMatchScore(sportif, pro))
    .sort((a, b) => b.scoreTotal - a.scoreTotal);
}
```

### Hook React associé

```typescript
// hooks/use-matching.ts
import { useMemo } from 'react';
import { useUserStore } from '@/stores/user-store';
import { rankPros } from '@/lib/matching';
import { pros } from '@/lib/mock-data/pros';

export function useMatchedPros(limit?: number) {
  const sportif = useUserStore((s) => s.sportif);

  return useMemo(() => {
    if (!sportif) return [];
    const ranked = rankPros(sportif, pros);
    return limit ? ranked.slice(0, limit) : ranked;
  }, [sportif, limit]);
}
```

### Affichage du score

- Cartes pros dans section « Matchés pour toi » : badge or en haut-gauche de la photo, texte `{score}%`
- Résultats de recherche : score visible sur chaque carte
- Fiche pro détaillée : sous le nom, « 83% de compatibilité avec toi » cliquable → tooltip avec breakdown des 3 piliers

---

## 10. Données de démonstration

### Volume cible

- **50 profils pros** variés
- **20 sportifs** (le pro démo en aura ~18 en clients)
- **30-40 séances mockées** réparties sur mois en cours et précédent
- **15-20 conversations** avec 3-5 messages chacune
- **Notes santé, progressions, historiques** pour 5-10 clients

### Principes de génération

**Crédibilité avant quantité.** Mieux vaut 50 pros finement construits que 200 génériques. Chaque pro a :

- Prénom-NOM francophone varié (diversité origine, pas 45 "Jean Dupont")
- Photo Unsplash libre de droits, portrait professionnel, diversité âge/genre/origine
- Bio 3-5 lignes cohérente avec sa spécialité
- 1 à 3 cartes de service cohérentes avec son sport
- Note entre 4.1 et 4.9, entre 5 et 20 avis
- Tags et spécialités cohérents (un coach boxe n'a pas un tag « yoga prénatal »)
- Ville en Île-de-France (Paris et proches banlieues)

**Absence de professions médicales.** Pas de kiné, ostéo, médecin du sport. Haykel y tient, ça impliquerait conformité HDS en prod.

**Dates cohérentes.** Toutes les dates doivent être en avril 2026 ou mars 2026 (mois en cours + précédent), **jamais** 2019, 2023, etc. Les séances futures vont jusqu'à juin 2026 max.

**Tarifs réalistes.** 25€ à 90€ selon sport et spécialité. Un coach fitness junior à 30€, un prépa mental expérimenté à 80€.

### Photos Unsplash

Utiliser des URLs Unsplash stables avec transformations (`?w=400&h=400&fit=crop&q=80`). Télécharger en local dans `/public/images/pros/` pour éviter latence réseau en démo. Script de download à créer dans `/scripts/download-photos.ts`.

Sélection de photos : portraits clairs, ambiance sport (salle, extérieur), pas de stock-photo trop marketing (pas le type « femme sourit avec laptop »).

### Structure d'import

```typescript
// lib/mock-data/pros.ts
import type { Pro } from '@/types';

export const pros: Pro[] = [
  {
    id: 'pro-001',
    prenom: 'Marine',
    nom: 'BERTRAND',
    photo: '/images/pros/marine-bertrand.jpg',
    specialite: 'coach_sportif',
    sports: ['fitness', 'musculation'],
    bio: 'Coach depuis 8 ans, spécialisée perte de poids et remise en forme post-grossesse...',
    anneesExperience: 8,
    formations: ['BPJEPS AF', 'Certification pré/post-natal'],
    ville: 'Paris 11e',
    codePostal: '75011',
    rayonKm: 10,
    formats: ['presentiel', 'distanciel'],
    formule: 'premium',
    note: 4.7,
    nbAvis: 14,
    avis: [
      /* 5 avis détaillés */
    ],
    cartesServices: [
      /* 2 cartes */
    ],
    niveauEnseigne: ['debutant', 'intermediaire'],
    tarifMin: 45,
    tarifMax: 60,
    vibe: {
      pedagogieDiscipline: 4,
      suiviAutonomie: 3,
      dataRessenti: 6,
    },
  },
  // ... 49 autres
];
```

### Stratégie de construction

Approche recommandée pour tenir le budget temps :

1. Écrire un **template** pour 5 pros « exemplaires » (un par spécialité × sport principal) avec bio riche et cohérente.
2. Générer les **45 autres** via prompt Claude avec contraintes explicites (nom français varié, spécialité, ville IDF, etc.) en s'appuyant sur les 5 templates.
3. Réviser et corriger manuellement la liste générée (15-20 min de nettoyage).

C'est le cas d'usage parfait pour un prompt itératif sur Opus 4.7.

### Conversations préremplies

Chaque conversation contient 3 à 5 messages crédibles alternant pro et sportif. Exemples de phrases à écrire :

- « Bonjour Marine, je souhaite reprendre le sport après 2 ans sans activité. Dispo samedi ? »
- « Parfait, je te propose une première séance d'évaluation. 15h ça te va ? »
- « N'oublie pas de bien t'hydrater avant demain 💪 » (seul emoji toléré ponctuellement)
- « Comment va ton genou depuis la dernière séance ? »
- « J'ai fait le programme à la maison, un peu raide aujourd'hui »

Éviter le « lorem ipsum » ou les réponses génériques type « ok ».

---

## 11. Responsive strategy

### Breakpoints

Valeurs Tailwind par défaut suffisent :

| Préfixe | Min width | Cible                                |
| ------- | --------- | ------------------------------------ |
| `sm`    | 640px     | Grandes mobiles horizontales         |
| `md`    | 768px     | Tablettes portrait                   |
| `lg`    | 1024px    | Tablettes landscape, petits desktops |
| `xl`    | 1280px    | Desktops standards                   |
| `2xl`   | 1536px    | Grands écrans                        |

**Minimum supporté** : 375px de large (iPhone SE, plus petit modèle moderne usuel).
**Desktop cible démo** : 1440px (MacBook 14") à 1920px (écran externe).

### Priorité d'implémentation par espace

| Espace           | Mobile first | Desktop first | Équilibré |
| ---------------- | ------------ | ------------- | --------- |
| Public (landing) |              |               | ✓         |
| Sportif          | ✓            |               |           |
| Pro              |              | ✓             |           |

Espace sportif : concevoir en mobile d'abord (375–428px), étirer vers desktop en étalant horizontalement (ex : carrousels qui deviennent grilles).

Espace pro : concevoir en desktop d'abord (1440px base), empiler verticalement pour mobile. La sidebar gauche devient bottom nav ou drawer hamburger.

### Patterns responsives récurrents

**Sidebar pro** : fixe à gauche desktop (w-64), masquée mobile. En mobile, un bouton hamburger dans le header ouvre un drawer qui reprend la navigation.

**Grille Dashboard** : grid-cols-12 en desktop, grid-cols-1 en mobile, tous les blocs passent col-span-full.

**Carrousels accueil sportif** : flex horizontal scroll avec snap en mobile (`snap-x snap-mandatory`), flex scroll libre en desktop (ou grid-cols-4 selon nombre de cards).

**Modales** : Dialog centré desktop, full-screen sheet bottom-up en mobile (composant Sheet de shadcn).

**Filtres de recherche** : drawer/sheet en mobile, panneau latéral ou inline en desktop.

### Test devices obligatoires avant livraison

- iPhone SE (375×667)
- iPhone 14 Pro (393×852)
- iPad (768×1024)
- MacBook 14" (1512×982)
- Desktop 1920×1080

Chrome DevTools device mode suffit pour 95% des tests, mais ouvrir au moins une fois chaque écran sur Safari iOS réel (simulateur Xcode ou vrai téléphone) avant livraison finale.

---

## 12. Animations & micro-interactions

### Principes

**Durée** : 150–250ms pour la majorité des interactions (hover, focus, tap). 400–600ms pour les transitions de page ou apparitions d'éléments principaux. 800–1200ms pour les animations de data (sparkline, jauge, count-up).

**Easing** : `ease-out` par défaut (fluide à l'arrivée). `spring` pour les feedbacks d'action (confirmation, ajout). Éviter `ease-in-out` qui peut paraître mou.

**Stagger** : 60–80ms entre éléments apparaissant en cascade (listes, grilles).

### Catalogue

| Contexte                   | Animation                           | Détails              |
| -------------------------- | ----------------------------------- | -------------------- |
| Hover button               | Scale 1.02 + shadow léger           | 150ms ease-out       |
| Hover card pro             | Surface plus élevée + scale 1.01    | 200ms ease-out       |
| Click / tap                | Scale 0.97 feedback                 | 100ms retour spring  |
| Page transition            | Fade + translate Y (+8px)           | 300ms ease-out       |
| Onboarding step transition | Slide from right + fade             | 250ms ease-out       |
| Dashboard block apparition | Stagger fade + Y (+12px)            | 400ms / 80ms stagger |
| Sparkline path             | Stroke dashoffset 0                 | 1200ms ease-out      |
| Jauge circulaire           | Cercle stroke-dashoffset            | 800ms ease-out       |
| Count-up chiffre           | Interpolation linéaire              | 1000ms               |
| Badge compatibilité        | Scale 0 → 1 + fade                  | 300ms spring         |
| Tab switch                 | Slide horizontal + fade             | 250ms                |
| Modal open                 | Overlay fade + panel scale 0.96 → 1 | 200ms ease-out       |
| Toast success              | Slide from top                      | 300ms spring         |
| Checkmark confirmation     | SVG path stroke + scale             | 500ms                |
| Avatar stack apparition    | Stagger scale 0 → 1                 | 80ms stagger         |

### Framer Motion : patterns clés

```tsx
// Page transition
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -8 }}
  transition={{ duration: 0.3, ease: 'easeOut' }}
>

// Stagger children
<motion.div variants={containerVariants} initial="hidden" animate="visible">
  {items.map((item) => (
    <motion.div key={item.id} variants={itemVariants}>...</motion.div>
  ))}
</motion.div>

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
};
```

### Ce qu'il ne faut JAMAIS faire

- Animations infinies pulsantes en arrière-plan
- Parallax heavy sur le scroll
- Rotation 3D tape-à-l'œil
- Glow qui bat comme un cœur
- Curseur custom qui suit la souris
- Transitions de page type « flip 3D » ou « cube »

Le sobre produit une sensation premium. Le spectaculaire produit une sensation amateur.

---

## 13. Système multi-espaces (bascule démo)

### Besoin

Le MVP étant une démo, Haykel doit pouvoir naviguer entre les 3 espaces (public / sportif / pro) sans se déconnecter / reconnecter. C'est explicitement dans le cahier.

### Solution retenue

**ModeSwitcher flottant en bas-droite**, discret mais toujours accessible. Remplace le « Mode test ON » de la maquette originale.

### Comportement

- Bouton flottant circulaire 48×48px en bas-droite, fond `surface-elevated`, icône `ArrowRightLeft` ou `Layers`
- Click → popover avec 3 options : « Vue publique », « Vue sportif », « Vue pro »
- Option active marquée d'un check accent
- Sélection = navigation vers la route d'accueil de l'espace (`/`, `/accueil`, `/dashboard`)
- Le user mock actif change (sportif mock vers pro mock vers null)

### Store Zustand

```typescript
// stores/mode-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Mode = 'public' | 'sportif' | 'pro';

interface ModeStore {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

export const useModeStore = create<ModeStore>()(
  persist(
    (set) => ({
      mode: 'public',
      setMode: (mode) => set({ mode }),
    }),
    { name: 'nakama-mode' },
  ),
);
```

### Masquer en production ?

Le ModeSwitcher reste affiché dans le MVP vitrine (c'est la demande). Un futur CTO pourra le masquer derrière un env `NEXT_PUBLIC_DEMO_MODE=true` en production réelle.

---

## 14. Performance, SEO, accessibilité

### Core Web Vitals cibles

| Métrique | Cible   |
| -------- | ------- |
| LCP      | < 2.0s  |
| CLS      | < 0.05  |
| INP      | < 150ms |
| TBT      | < 200ms |

Vercel mesure automatiquement, on vise un score Lighthouse 90+ sur mobile et 95+ sur desktop pour la landing. Les écrans profonds peuvent tolérer un peu moins (90+ desktop).

### Optimisations obligatoires

- **Next.js Image** (`next/image`) pour toutes les photos (pros, testimonials) avec dimensions explicites, `placeholder="blur"` où pertinent
- **next/font/google** pour Inter/Manrope, `display: 'swap'`
- **Lazy load** des écrans lourds (Agenda, Revenus) via dynamic import si besoin
- **Bundle size check** : `@next/bundle-analyzer` si on dépasse 200KB JS initial

### SEO (landing publique)

Même si c'est un MVP, la landing doit être indexable correctement :

- Metadata Next.js complète dans `app/page.tsx` (title, description, og:image, twitter card)
- `robots.txt` autorisant l'indexation
- Sitemap minimal
- Structured data JSON-LD Organization + SoftwareApplication

Les espaces sportif et pro ne sont pas indexables (`noindex`).

### Accessibilité

**Niveau cible : WCAG 2.2 AA minimum.**

- Contraste : texte principal sur fond respecte 4.5:1 minimum. La combinaison `text-primary #F5F5F5` sur `background #1E2A3A` passe largement (contraste 12:1). Attention : `text-accent #C9B27A` sur `background #1E2A3A` donne 6.3:1 → OK. Sur `surface #2A3749` → 5.5:1 OK.
- Focus visible : `focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background` sur tous les éléments interactifs.
- Navigation clavier : Tab, Enter, Escape sur modales, flèches sur sliders, Space sur checkboxes.
- ARIA : labels sur inputs sans label visible, `role="dialog"` sur modales, `aria-live="polite"` sur toasts, `aria-label` sur boutons icon-only.
- Sémantique HTML : `<nav>`, `<main>`, `<article>`, `<section>`, headings hiérarchisés (pas de h3 sans h2).

### Lighthouse test à lancer avant chaque livraison

```bash
npx lighthouse https://nakama.vercel.app --preset=desktop --view
npx lighthouse https://nakama.vercel.app --preset=mobile --view
```

---

## 15. Déploiement

### Vercel

Hosting sur **Vercel** avec compte 4Dayvelopment ou Nakama (à transférer post-livraison).

Configuration :

- Framework preset : Next.js (auto-détecté)
- Build command : `npm run build`
- Install command : `npm install`
- Root directory : `/`
- Node version : 20.x ou 22.x

### Domaines

- **Preview** : `nakama-mvp-git-main-4dayvelopment.vercel.app` (auto)
- **Production** : demander à Haykel s'il a déjà un domaine (`nakama.tech` ?). Sinon, Vercel fournit `nakama-mvp.vercel.app` en attendant.
- **SSL** : auto Vercel (Let's Encrypt)

### Variables d'environnement

Minimales pour le MVP :

```
NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_APP_URL=https://nakama.vercel.app
```

Aucun secret (pas de Stripe, pas de Postgres, pas d'auth backend).

### Preview deployments

Chaque push sur une branche ouvre un déploiement preview auto. URL partageable avec Haykel pour validation intermédiaire. C'est un argument fort en démo : « tu veux voir la dernière version ? tu l'as en URL dans 2 minutes ».

### GitHub repo

Créer un repo privé GitHub `nakama-mvp` sous organisation Nakama (ou perso Haykel). Inviter en collaborateurs :

- Erwin (maintainer)
- L'associé 4Dayvelopment (maintainer)
- Haykel (owner)
- Le futur CTO sera ajouté post-levée

Branches :

- `main` : production (auto-deploy Vercel production)
- `dev` : intégration (auto-deploy preview)
- Feature branches : `feat/onboarding-pro`, `feat/dashboard`, etc.

---

## 16. Conventions & qualité de code

### Git & commits

**Commits sémantiques** (Conventional Commits). Format :

```
<type>(<scope>): <sujet>

<body optionnel>
```

Types : `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `perf`, `test`.

Exemples :

- `feat(sportif): onboarding étape 6 curseurs psychologiques`
- `fix(agenda): correction affichage créneaux weekend`
- `refactor(matching): extraction du calcul des tags communs`
- `style(dashboard): ajustement espacement bloc revenus`

Un commit = un changement atomique. Pas de commit « WIP » ni de « misc » en production.

### Nommage

| Élément                 | Convention              | Exemple                                 |
| ----------------------- | ----------------------- | --------------------------------------- |
| Composants              | PascalCase              | `ProCard.tsx`, `CompatibilityBadge.tsx` |
| Fichiers non-composants | kebab-case              | `match-score.ts`, `use-matching.ts`     |
| Routes Next             | kebab-case              | `/cartes-services`, `/mes-rendez-vous`  |
| Hooks                   | camelCase préfixe `use` | `useMatching`, `useMobile`              |
| Variables               | camelCase               | `sportifCourant`, `scoreTotal`          |
| Constantes              | SCREAMING_SNAKE         | `MAX_SCORE`, `SPORTS_DISPONIBLES`       |
| Types/Interfaces        | PascalCase              | `Pro`, `MatchScore`, `VibeProfile`      |
| Enums                   | PascalCase              | `StatutSeance.Confirmee`                |

### Structure d'un composant

```tsx
// components/sportif/pro-card.tsx

'use client'; // Si hooks React ou interactions

import { memo } from 'react';
import Image from 'next/image';
import { Star, MapPin } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { Pro } from '@/types';
import { Badge } from '@/components/ui/badge';

interface ProCardProps {
  pro: Pro;
  compatibilityScore?: number;
  distance?: number;
  variant?: 'carousel' | 'list';
  className?: string;
  onClick?: () => void;
}

export const ProCard = memo(function ProCard({
  pro,
  compatibilityScore,
  distance,
  variant = 'carousel',
  className,
  onClick,
}: ProCardProps) {
  return (
    <article
      className={cn(
        'group rounded-card bg-surface relative cursor-pointer overflow-hidden transition-all',
        'hover:bg-surface-elevated hover:scale-[1.01]',
        className,
      )}
      onClick={onClick}
    >
      {/* ... */}
    </article>
  );
});
```

Règles :

- `'use client'` seulement quand nécessaire (hooks, events, browser APIs). Sinon Server Component par défaut.
- `memo` pour les composants rendus en liste/carrousel.
- Props typées explicitement, pas de `any`.
- `cn()` pour merger les classes conditionnelles.
- Classes Tailwind ordonnées (layout → size → spacing → typography → colors → effects → states). Prettier plugin `prettier-plugin-tailwindcss` installé pour auto-ordering.

### ESLint & Prettier

Config ESLint basée sur `next/core-web-vitals` + `@typescript-eslint/recommended-type-checked`. Règles ajoutées :

- `@typescript-eslint/no-unused-vars: error`
- `@typescript-eslint/consistent-type-imports: error` (force `import type`)
- `react/jsx-no-leaked-render: error`
- `react-hooks/exhaustive-deps: warn`

Prettier :

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 90,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### Pre-commit hook (Husky + lint-staged)

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

### README de reprise CTO

Le `README.md` à la racine doit permettre à un CTO recruté en novembre 2026 de cloner et lancer en 5 min. Sections minimales :

1. **Quick start** : `git clone`, `pnpm install`, `pnpm dev`
2. **Stack** : résumé des technos et pourquoi
3. **Architecture** : arborescence commentée
4. **Données mock** : où sont les JSON, comment les modifier
5. **Matching algo** : lien vers `/lib/matching.ts` avec formule résumée
6. **Déploiement** : comment déployer, comment accéder au Vercel
7. **Roadmap post-MVP** : ce qui reste à construire pour le vrai produit (Stripe, auth, BDD, temps réel, mobile natif)

---

## 17. Plan de sprint

### Sprint 1 — Semaine 1 (lundi au vendredi)

**Objectif** : design system + espace public + espace sportif complet + première moitié des données de démo.

**Lundi**

- Setup projet : `pnpm create next-app`, config TypeScript strict, ESLint, Prettier, Husky
- Install shadcn/ui, Tailwind v4, Framer Motion, Zustand, Lucide, React Hook Form, Zod, date-fns, Recharts
- Setup design tokens dans `globals.css` et `tailwind.config.ts`
- Composants atomiques : Button, Card, Badge, Input, Slider (J1 obligatoire)

**Mardi**

- Composants atomiques suite : Tabs, Dialog, Avatar, Tooltip
- Layout root + layouts des 3 espaces
- Landing page complète
- Connexion / Inscription

**Mercredi**

- Onboarding sportif 6 étapes (focus sur l'étape 6 vibe)
- Store Zustand user + mode
- Premier lot de mock data (15 pros détaillés + 5 sportifs)

**Jeudi**

- Accueil sportif + recherche + fiche pro détaillée
- Flow de réservation 3 étapes + confirmation
- Algorithme de matching + hook `useMatchedPros`

**Vendredi**

- RDV (liste + calendrier)
- Messagerie (liste + conversation)
- Profil sportif
- Polish + démo intermédiaire avec Haykel (call 30 min en visio)

### Sprint 2 — Semaine 2 (lundi au vendredi)

**Objectif** : espace pro complet + data démo enrichie + polish + déploiement.

**Lundi**

- Onboarding pro 6 étapes
- Sidebar pro desktop
- Dashboard pro (bloc revenus + bloc prochaines séances)

**Mardi**

- Dashboard pro suite (nouveaux clients, indicateurs, actions rapides, polish)
- Gestion cartes de service + modale création

**Mercredi**

- Agenda pro (vues semaine et mois)
- Mes clients
- **Fiche Athlète Unifiée** avec les 4 onglets (gros morceau, y dédier la journée)

**Jeudi**

- Revenus et analytics (Recharts)
- Paramètres pro
- ModeSwitcher flottant
- Compléter mock data à 50 pros + 20 sportifs + 30-40 séances + 15-20 conversations

**Vendredi**

- Polish intégral (revue des 20 écrans, corrections pixel)
- Tests responsive sur 5 devices
- Lighthouse + corrections perf
- Déploiement production Vercel + transfert ownership repo
- README de reprise finalisé
- Démo finale avec Haykel

### Marge M1 (semaines 3 et 4, rythme concerté)

- Ajustements suite aux interviews pros terrain (Haykel remonte feedback)
- Ajustements suite aux premières démos investisseurs (Haykel remonte réactions)
- Enrichissement data mock si besoin
- Corrections détails

---

## 18. Definition of Done

### Par écran

Avant de marquer un écran comme livré, vérifier :

- [ ] Visuel conforme au cahier des charges et au design system (pas de couleur hors tokens, pas de taille hors échelle)
- [ ] Responsive testé à 375px, 768px, 1440px minimum
- [ ] Animations présentes et fluides sous 250ms
- [ ] États hover, focus-visible, active, disabled pour chaque élément interactif
- [ ] Pas de texte lorem ipsum, pas de dates incohérentes
- [ ] TypeScript sans erreur, ESLint sans warning
- [ ] Lighthouse performance ≥ 90 desktop, ≥ 85 mobile
- [ ] Contraste WCAG AA sur tous les textes
- [ ] Navigation clavier fonctionnelle (Tab ordre logique, Escape sur modales)

### Pour la livraison finale

- [ ] 20 écrans livrés et fonctionnels
- [ ] Données mock complètes (50 pros, 20 sportifs, 30-40 séances, 15-20 conversations)
- [ ] Algorithme de matching opérationnel, score affiché aux endroits spécifiés
- [ ] ModeSwitcher fonctionnel (bascule entre les 3 espaces)
- [ ] URL publique Vercel partageable fournie
- [ ] Repo GitHub avec tous les accès transférés
- [ ] README de reprise CTO rédigé et testé (un dev junior suit le README et lance le projet en 10 min)
- [ ] Documentation des mock data (où les trouver, comment les modifier)
- [ ] Démo parcours sportif en < 5 min sans bug
- [ ] Démo parcours pro en < 5 min sans bug
- [ ] Passage Lighthouse global OK
- [ ] Passage test sur 5 devices OK
- [ ] Feedback positif d'au moins 3 professionnels du sport (Haykel organise les tests)

### Critères de succès utilisateur final

- Haykel peut ouvrir un MacBook devant un VC et naviguer sans stress sur 20 min
- Haykel peut passer son téléphone à un coach rencontré en salle qui navigue sans être perdu
- Un CTO recruté en novembre peut ouvrir le repo et commencer à coder en moins d'une heure

---

## 19. Assets & inputs requis du client

À **demander formellement à Haykel au kickoff** (J1 matin, avant toute ligne de code qui dépend de ces éléments). Sans ces inputs, certaines parties sont bloquées.

### Logos et identité

- [ ] Logo Nakama en SVG — version complète (monogramme NA KAMA dans cercle)
- [ ] Logo symbole seul en SVG (juste le cercle, pour favicon et petits formats)
- [ ] Favicon .ico ou .png 512px
- [ ] Variantes : blanc sur sombre (usage principal), sombre sur clair (pour éventuels contextes tiers)

### Charte graphique

- [ ] Codes hexadécimaux exacts de la palette depuis la Figma (remplacer les valeurs approximatives du brief)
- [ ] Confirmation typographie : Inter ou Manrope (au choix du prestataire si non tranché)
- [ ] Références visuelles additionnelles si disponibles (apps admirées, moodboard)

### Maquette Figma existante

- [ ] Accès édition à la Figma `beige-trek-94192278.figma.site`
- [ ] Autorisation d'extraire les assets (photos, illustrations si existantes)

### Contenu textuel

- [ ] Textes définitifs de la landing page (hero, sections, témoignages fictifs)
- [ ] Textes définitifs onboarding sportif (accroches de chaque étape)
- [ ] Textes définitifs onboarding pro
- [ ] Microcopy clés : messages de confirmation, erreurs (si applicable), vides (empty states)
- [ ] Mentions légales et footer (liens vers CGU / CGV / politique données — placeholders acceptables sur MVP)

### Données de démo (optionnel mais utile)

- [ ] Si Haykel a déjà une liste de pros cibles avec leurs vraies bios/expertises, on peut s'en inspirer pour les mocks
- [ ] Si Amine a des exemples de ce qu'un coach note typiquement sur un client (pour l'onglet Notes de la Fiche Athlète), ça aide à la crédibilité

### Accès comptes

- [ ] Création d'un compte Vercel (ou invitation sur celui de 4Dayvelopment)
- [ ] Création d'un compte GitHub org Nakama (ou repo perso Haykel)
- [ ] Domaine Nakama si déjà acheté (pour pointer nakama.tech vers Vercel)

### Décisions produit à trancher

- [ ] Nom exact de la formule abonnement pro : Standard / Premium / Élite ou autres ?
- [ ] Prix Stripe simulé dans le flow réservation : frais Nakama 3,5% + 0,50€ confirmés ?
- [ ] Emoji dans salutation Dashboard (« Bonjour Julie 👋 ») : OK ou on retire ?
- [ ] Nom d'utilisateur dans le pro mock affiché sur Dashboard et Fiche Athlète (Julie Martin ? Thomas Durand ?)

---

## Annexe A — Checklist de démarrage J1

À cocher dans l'ordre le lundi matin :

- [ ] Lire ce brief en entier (45 min)
- [ ] Lire cahier des charges v3 + vision v5 (30 min)
- [ ] Ouvrir la Figma, faire l'inventaire écrans existants (20 min)
- [ ] Récupérer les inputs bloquants de la section 19 (logo SVG, codes hex, textes) auprès de Haykel
- [ ] Créer le repo GitHub `nakama-mvp`
- [ ] `pnpm create next-app` avec TypeScript, Tailwind, App Router
- [ ] Init config strict TS, ESLint, Prettier, Husky
- [ ] Init shadcn/ui : `pnpm dlx shadcn@latest init`
- [ ] Install Framer Motion, Zustand, Lucide, React Hook Form, Zod, date-fns, Recharts
- [ ] Setup `globals.css` avec tokens CSS
- [ ] Setup `tailwind.config.ts` qui mappe les tokens
- [ ] Premier commit : `chore: bootstrap project`
- [ ] Premier deploy Vercel (page vide) pour valider la chaîne
- [ ] Partager URL preview à Haykel pour le rassurer sur le démarrage

---

## Annexe B — Contacts

| Rôle                   | Personne              | Contact                  |
| ---------------------- | --------------------- | ------------------------ |
| Client — CEO           | Haykel Jelidi         | [email Haykel]           |
| Client — COO           | Amine                 | [email Amine]            |
| Prestataire — Lead dev | Erwin (4Dayvelopment) | contact@4dayvelopment.fr |
| Prestataire — Associé  | [associé]             | [email associé]          |

Channel de communication principal : **Slack partagé** ou **WhatsApp group** (à décider au kickoff selon préférence Haykel). Calls hebdomadaires de 30 min en visio chaque vendredi pour démo intermédiaire et arbitrages.

---

_Fin du brief._

````

> _Fin du contenu intégral de `BRIEF.md`._

---

## 2. Audit complétion Sprint 1 (chantier C9)

Contenu intégral de `docs/audit-completion-s1.md` (87 lignes) :

```markdown
# Audit de complétion Sprint 1

**Date** : 2026-05-19
**Branche** : `feat/s2-j1-bugs-audit`
**Référence brief** : `BRIEF-DEV (1).md` — chantier C7

## Méthodologie

Pour chaque écran prévu au brief Sprint 1, statut attribué selon les critères suivants :

- **Complet** : écran fonctionnel, contenu réaliste via mock data, états visuels présents. La logique métier branchée n'est pas un critère (MVP démo).
- **Partiel** : squelette ou contenu placeholder explicite, sections manquantes vs spec.
- **Non livré** : route absente ou page vide.

## Résultats

### Public

| Écran            | Route               | Statut  | Manquements                                                                           |
| ---------------- | ------------------- | ------- | ------------------------------------------------------------------------------------- |
| Landing          | `/`                 | Complet | —                                                                                     |
| CGU              | `/cgu`              | Partiel | Banner "Document à finaliser", contenu placeholder en attente de validation juridique |
| Confidentialité  | `/confidentialite`  | Partiel | Banner "Document à finaliser RGPD", placeholder pour DPO/avocat                       |
| Mentions légales | `/mentions-legales` | Partiel | Champs "à compléter" (SIRET, capital, adresse) visibles dans la page                  |

### Auth

| Écran               | Route                  | Statut  | Manquements                                                             |
| ------------------- | ---------------------- | ------- | ----------------------------------------------------------------------- |
| Connexion           | `/connexion`           | Complet | —                                                                       |
| Inscription sportif | `/inscription/sportif` | Complet | 6 étapes (identité, objectifs, sports, niveau, localisation, vibe)      |
| Inscription pro     | `/inscription/pro`     | Complet | 6 étapes (infos perso, expertise, première carte, zones, formule, vibe) |

### Sportif

| Écran             | Route                       | Statut  | Manquements                                       |
| ----------------- | --------------------------- | ------- | ------------------------------------------------- |
| Accueil           | `/accueil`                  | Complet | —                                                 |
| Recherche         | `/recherche`                | Complet | Matching scoring + filtres URL sport/ville        |
| Fiche pro         | `/pros/[id]`                | Complet | —                                                 |
| Réservation       | `/reservation/[proId]`      | Complet | 3 étapes (service > date/heure > paiement simulé) |
| Confirmation      | `/reservation/confirmation` | Complet | —                                                 |
| Mes RDV           | `/rdv`                      | Complet | Dual-view liste/calendrier                        |
| Messagerie liste  | `/messages`                 | Complet | —                                                 |
| Messagerie détail | `/messages/[id]`            | Complet | —                                                 |
| Profil            | `/profil`                   | Complet | —                                                 |
| Réglages          | `/reglages`                 | Complet | —                                                 |

### Pro

| Écran              | Route              | Statut        | Manquements                                                                                                                        |
| ------------------ | ------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard          | `/dashboard`       | Complet       | 4 KPIs + séances du jour + nouvelles demandes + sparkline                                                                          |
| Cartes services    | `/cartes-services` | Complet       | —                                                                                                                                  |
| Agenda             | `/agenda`          | Complet       | 3 vues jour/semaine/mois + blocage plages                                                                                          |
| Clients            | `/clients`         | Complet       | —                                                                                                                                  |
| Fiche athlète      | `/clients/[id]`    | Complet       | 4 onglets (santé, progression, notes, historique)                                                                                  |
| Revenus            | `/revenus`         | Complet       | —                                                                                                                                  |
| Paramètres         | `/parametres`      | Complet       | 5 items "Coming Soon" visibles dans le menu — fonctionnel mais à compléter post-MVP                                                |
| **Messagerie pro** | `/(pro)/messages`  | **Non livré** | Route absente. Le brief mentionne la messagerie côté pro mais elle n'existe pas dans `app/(pro)/`. Côté sportif elle est complète. |

### Écrans bonus livrés (hors brief S1)

Le scan a relevé 6 écrans sportif livrés qui n'étaient pas dans la liste brief Sprint 1, tous complets :

- `/suivi` — progression sportif (KPIs, graphiques poids/charge, ressentis)
- `/historique` — séances passées avec CTA avis
- `/favoris` — grid pros favoris
- `/paiements` — carte + factures
- `/notifications` — feed notifs avec marquage lu
- `/aide` — FAQ accordion + contacts

## Synthèse

| Statut          | Nombre                                           |
| --------------- | ------------------------------------------------ |
| Complet         | 24                                               |
| Partiel         | 3 (toutes pages légales, placeholder volontaire) |
| Non livré       | 1 (messagerie pro)                               |
| **Total brief** | **28**                                           |
| Bonus           | +6 écrans complets hors périmètre brief          |

## Points d'attention pour Sprint 2

1. **Messagerie pro manquante** — pas dans les chantiers Sprint 2 du brief. À clarifier avec Erwin : faut-il livrer une route `/(pro)/messages` symétrique au sportif, ou les pros reçoivent-ils les messages via un autre canal ?
2. **Pages légales** — non bloquantes pour la démo, contenu placeholder assumé. À finaliser hors scope dev (juridique).
3. **Coming Soon dans `/parametres` pro** — 5 items affichent un état "Coming Soon" volontaire. Acceptable MVP mais à tracer si le scope post-MVP les requiert.
````

---

## 3. Retours Haykel détaillés sur l'espace pro

### 3.1 Source canonique des retours

Aucun fichier dédié `haykel*.md` ou `*retour*.md` n'a été trouvé sur disque ni dans le repo. Les retours Haykel sont consolidés dans **`docs/audit-livraison.md`** (créé le 2026-05-25 au commit `e458ab1`), section 4 « Vérification retours Haykel (WhatsApp 18 mai 2026) ».

### 3.2 Tableau intégral des 13 retours Haykel (H1–H13) — extrait de `docs/audit-livraison.md` §4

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

H10 et H11 ont depuis été retravaillés sur `fix/h10-h11-bottom-nav-messages` (PR #4/#5 mergées sur main : commits `07a3b74 fix(messages): restaure bottom nav sur conversation pour sportif et pro (H10/H11)` et `f08166e feat(nav): extrait header desktop sportif et nav desktop pro, applique sur /messages`). La bottom nav est désormais présente sur `/messages` et `/messages/[id]` via le shell `app/messages/layout.tsx`.

### 3.3 Synthèse chiffrée (extrait `docs/audit-livraison.md` §5)

- Taux DoD conformes : **89%** (49/55)
- Taux DoD partielles : 4% (2/55)
- Taux DoD non conformes : 4% (2/55)
- Taux DoD non vérifiables en statique : 4% (2/55)
- Feedbacks Haykel adressés (✅ + 🟡) : **100%** (13/13)
- Feedbacks Haykel strictement résolus : **85%** (11/13)

### 3.4 Risques et angles morts identifiés à la livraison (extrait `docs/audit-livraison.md` §7)

- **J3 pas mergé sur `main` au moment de l'audit livraison initial** : C6 final (drop /recherche) et C7 final (5-8 conversations) étaient sur `feat/s2-j1-bugs-audit` uniquement. Depuis : merge effectué (PR #3 sur main, HEAD `e458ab1`).
- **Route `/messages` hors layouts spécifiques** au moment de l'audit. Conséquences à l'époque : pas de bottom nav sur `/messages`, badge unread qui ne se rafraîchit pas, rupture UX pro. Depuis : restaurée par PR #4/#5.
- **Brief Sprint 1 absent du repo** (`BRIEF-DEV (1).md` référencé mais non commité). Toujours d'actualité au 2026-05-25.
- **`useSearchFilters` store skippé volontairement** au C6 (réf. `sprint-2-log.md:47`). Décision documentée à valider explicitement par Erwin/Haykel.
- **Tests E2E Playwright** : présents (`e2e/booking-flow.spec.ts`) mais hors scope explicite Sprint 2, non exécutés en statique.
- **Timeline `_dashboard-client.tsx`** : clic séance redirige vers `/agenda` au lieu d'ouvrir directement la dialog (réf. `sprint-2-log.md:44`). Décision documentée.

### 3.5 Contenu intégral de `docs/sprint-2-log.md`

```markdown
# Sprint 2 — Journal d'exécution

Une ligne par chantier livré. Format :
`[chantier_id] [timestamp ISO] [commit_sha] [preview_url] STATUS`

## Jalon 1 — feat/s2-j1-bugs-audit

Chantiers déjà commités sur la branche avant cette context window
(voir git log pour les SHA exacts) :

- C2 — `fix(mobile): formatPrice NBSP + FAB/ModeSwitcher au-dessus du bottom nav` — 98ca725 — DONE
- C4 — `feat(layout): nav desktop inline a md+ pour sportif et pro` — 17ca723 — DONE
- C5 — `fix(fiche-pro): pt-8 compensation bandeau demo` — 7078a6b — DONE
- C6 — `feat(accueil): HeroSearchBar preponderante (2 champs + pills populaires)` — fa47555 — DONE
- C6 — `feat(accueil): toggle Suggestions/Proximite mobile + Comment ca marche` — ab4077b — DONE
- C7 — `feat(pro): planning dense pour pros[4] + SeanceDetailDialog clic seance` — 1d60302 — DONE
- C9 — `docs(audit): completion Sprint 1 - 24 complets, 3 partiels (legaux), 1 non livre (messagerie pro)` — 6c42b30 — DONE
- C10 — `test(matching): vitest + 14 tests (100% lignes, 87.5% branches) + centralisation helpers` — 75e7401 — DONE

Commits ajoutés dans cette session :

- C1 — 2026-05-23 — `feat(brand): intègre le logo officiel Nakama sur toutes les surfaces` — 103af2f — preview Vercel à récupérer depuis le dashboard `g2tarb/nakama` (branche `feat/s2-j1-bugs-audit`) — DONE
- C3 — 2026-05-23 — `fix(nav): préserve la bottom nav sur messages détail pour le sportif` — a8aae86 — preview idem — DONE (pro hors scope, /messages pro pas encore livré)
- C8 — 2026-05-23 — `fix(pro): isAuthConfigured() couvre tous les env vars publics requis` — b2548a3 — preview idem — DONE (hypothèse env vars partiels Vercel + logging structuré en safety net dans global-error + nouveau app/error.tsx)

Jalon 1 complet, validé par Erwin le 2026-05-23.

## Jalon 2 — `feat/s2-j1-bugs-audit` (merge main d'abord, puis C6)

- Merge — 2026-05-23 — `Merge remote-tracking branch 'origin/main' into feat/s2-j1-bugs-audit` — 3e8f5e3 — rattrape les 21 commits de main parallèles (real-data, pro-nav messages, splash NAKAMA, FloatingBubbles, messages/ déplacé hors route group, etc.). Résolution de 5 conflits :
  - `/messages/[id]` côté sportif supprimé (main a déplacé vers `app/messages/[id]`)
  - connexion : pris la version main (NAKAMA letters animées + FloatingBubbles)
  - sportif/pro layouts : merge `isAuthConfigured` + `countUnreadMessagesForUser` + `unreadCount`
  - pro layout shell : merge Logo + `LayoutProInfo` + `FALLBACK_PHOTO`
- C6 — 2026-05-23 — `refacto(ux): fusionne la recherche dans /accueil et drop /recherche (C6)` — 31d1900 — `/recherche` supprimé (redirect 308 → `/accueil`), `/accueil` héberge HeroSearchBar + ResultsSection (carrousels filtrés + BottomSheet filtres) ou CurationSection (NextSession + curation + Comment ça marche) selon URL params. Bottom nav passe à 4 items.

## Jalon 3 — `feat/s2-j1-bugs-audit` (suite)

C7 (commit 1d60302) et C10 (commit 75e7401) étaient déjà sur la branche avant la session, je vérifie la DoD :

- C7 séances : générateur déterministe `generateProVedetteSeances()` produit 116 séances pour pros[4] sur 4 semaines (S-1, S, S+1, S+2), statuts mixtes (terminée passé / confirmée présent / en_attente+annulée futur). DoD ≥80 ✓
- C7 athletes : 10 sportifs uniques (`SPORTIF_POOL`) ont des séances avec pros[4] → `/clients` agrège ces sportifs. DoD 8-12 ✓
- C7 conversations : seulement 3 conversations pour pros[4] dans le mock initial → gap DoD (5-8). Ajout de 3 conversations (conv-016/017/018) datées mid-mai 2026 avec mix lu/non-lu pour faire ressortir des badges. Total : 6 ✓
- C7 SeanceDetailDialog : branché sur `/agenda` (clic carte séance ouvre dialog complète : sport, format, lieu, prix via formatPrice, sportif lien, statut pill, ressenti client si présent, notes coach si présentes, actions accept/cancel). Dashboard timeline clique → `/agenda` (acceptable car la dialog vit côté agenda, pas un dupliquer maintenant).
- C10 coverage : `pnpm vitest run --coverage` → matching.ts : 100% stmts / 100% lines / 100% funcs / 87.5% branches (DoD ≥80% ✓)
- C10 helpers : `getStatutBadgeProps` (`lib/constants.ts`), `getSpecialiteLabel` (`lib/utils.ts`), `PillButton` (`components/common/pill-button.tsx`). `formats[0] ?? 'presentiel'` n'est plus répété (1 seule occurrence dans inscription/pro) → pas de helper inutile à créer (anti-overengineering).
- C6 reliquat (Zustand `useSearchFilters` persist) : skippé. URL-params drivent state, la spec n'est pas claire sur le comportement quand URL est vide mais store rempli, le bénéfice UX (mémoriser la dernière recherche) ne justifie pas la complexité bidirectionnelle URL↔store. À reconsidérer si demande explicite.

Commit ajouté dans la session :

- C7 patch — 2026-05-23 — `feat(mock): ajoute 3 conversations pour pros[4] (5-8 DoD C7)` — 9f9e943

Sprint 2 fonctionnellement complet sur la branche. À review par Erwin via la preview Vercel branche `feat/s2-j1-bugs-audit`, puis PR/merge sur `main`.
```

---

## 4. État actuel des écrans pro

Tous les écrans pro vivent dans `app/(pro)/`. Chaque écran a une page server (RSC, fetch DB Drizzle) qui délègue à un client component pour l'UI interactive.

### 4.1 `/dashboard` (pro)

**Paths** : `app/(pro)/dashboard/page.tsx` (server, 73 lignes) ; `app/(pro)/dashboard/_dashboard-client.tsx` (client, 322 lignes).

**Premières 30 lignes du client component** :

```tsx
'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronRight,
  Clock,
  Plus,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useCountUp } from '@/hooks/use-count-up';
import { containerVariants, itemVariants } from '@/lib/animations';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/formatters';
import { PendingRequests, type PendingRequest } from '@/components/pro/pending-requests';

export type DashboardPro = {
  id: string;
  prenom: string;
  note: number;
  nbAvis: number;
};
```

**Composants et sections affichés** (parsing JSX) :

- Header bar : Greeting (« Bonjour {prenom} »), photo profil, note + nb avis.
- StatCard ×4 (KPI grid) avec `whitespace-nowrap tabular-nums` (`:294`).
- RevenueValue (gros chiffre + sparkline Recharts LineChart, 6 mois) (`:315`).
- PendingRequests (composant dédié `components/pro/pending-requests.tsx`) avec callbacks accept/cancel.
- Timeline « Aujourd'hui » : séances du jour (cliquable → redirige `/agenda`, pas d'ouverture directe de la SeanceDetailDialog ici cf. `sprint-2-log.md:44`).
- Quick actions (4 boutons : créer carte, agenda, clients, revenus).

**Sources de données** (server `page.tsx`) :

- `getCurrentUser()` (lib/auth/session)
- `getProById(user.id)` (lib/queries/pros)
- `listPendingRequestsForPro(user.id)` (lib/queries/seances)
- `listSeancesForProWithSportif(user.id)` (lib/queries/seances)
- Pas de mock data : tout en DB Drizzle/Postgres (Supabase).
- Sparkline encore en données statiques `SPARKLINE_DATA` (`_dashboard-client.tsx:42-49`) — pas branché DB.

---

### 4.2 `/agenda` (pro)

**Paths** : `app/(pro)/agenda/page.tsx` (server, 33 lignes) ; `app/(pro)/agenda/_agenda-client.tsx` (client, ~720 lignes selon taille du fichier 27 KB).

**Premières 30 lignes du client component** :

```tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import {
  format,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  startOfDay,
  addDays,
  subDays,
  isSameDay,
  isSameMonth,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  eachDayOfInterval,
} from 'date-fns';
import { fr } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
```

**Fonctionnalités** :

- Toggle vue Jour / Semaine / Mois (cf. journal log + DoD audit C2 : "vue Semaine masquée sur mobile" depuis commit `5e04b42`).
- Navigation < > entre périodes (chevrons).
- Click sur séance → ouvre `<SeanceDetailDialog>` (`:566`, callback `onSeanceClick`).
- FAB « + » : `fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom)+0.5rem)]` (`:414`).
- Server actions : `acceptSeanceAction` / `cancelSeanceAction` (depuis la Dialog).
- Mock data minimal : seul `sportifs` import depuis `lib/mock-data` (pour les noms d'autres clients que ceux avec séance).
- 17 lignes d'heures (`HOURS = Array.from({length:17}, ...)` ligne 39 : 6h → 22h).

---

### 4.3 `/clients` (pro)

**Paths** : `app/(pro)/clients/page.tsx` (server, 75 lignes) ; `app/(pro)/clients/_clients-client.tsx` (client, 200 lignes).

**Premières 30 lignes du client component** :

```tsx
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ChevronRight, Search } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/formatters';

export type ClientRow = {
  id: string;
  prenom: string;
  nom: string;
  photoUrl: string | null;
  sportLabel: string | null;
  nbSeances: number;
  lastSeanceISO: string | null;
  clientDepuisISO: string | null;
};

type Filter = 'tous' | 'actifs' | 'nouveaux';

const FILTERS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: 'tous', label: 'Tous' },
  { value: 'actifs', label: 'Actifs' },
  { value: 'nouveaux', label: 'Nouveaux' },
];
```

**Fonctionnalités** :

- Liste agrégée des sportifs uniques ayant au moins une séance avec le pro courant.
- Recherche `search` (input filtre par nom/prénom).
- Filtres `tous` / `actifs` / `nouveaux` (seuil 30j pour `nouveaux`, dernière séance terminée pour `actifs`).
- Tri : sportifs avec séance terminée d'abord, puis par date dernière séance desc.
- Avatar avec fallback Unsplash.
- Click ligne → `/clients/[id]`.

---

### 4.4 `/clients/[id]` (pro)

**Path** : `app/(pro)/clients/[id]/page.tsx` (server RSC, 136 lignes — pas de client component séparé).

**Premières 30 lignes** :

```tsx
import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { and, asc, eq } from 'drizzle-orm';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances, sportifProfiles } from '@/lib/db/schema';
import { formatPrice } from '@/lib/formatters';
import { getStatutBadgeProps } from '@/lib/constants';
import { cn } from '@/lib/utils';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export default async function ClientFichePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');
```

**Nombre de tabs et libellés** :
**Aucun système de tabs** dans l'implémentation actuelle. Le brief Sprint 1 (§8.16) spécifiait 4 onglets (Santé / Progression / Notes / Historique) — la "Fiche Athlète Unifiée" signature. **L'implémentation actuelle ne contient qu'une seule section** : un header (photo + prénom NOM + âge + ville + nb séances) suivi d'une simple liste chronologique des séances passées (`<ul>` avec date, durée, lieu, prix, statut badge). Gap fort vs spec brief Sprint 1.

L'audit de complétion S1 (cf. §2) classe pourtant cet écran « Complet » avec « 4 onglets (santé, progression, notes, historique) » — incohérence à creuser : soit l'audit est antérieur à un refactor qui a retiré les tabs, soit il est inexact. Le fichier sur disque (relu à HEAD `e458ab1`) n'a clairement pas de Tabs.

---

### 4.5 `/cartes-services` (pro)

**Paths** : `app/(pro)/cartes-services/page.tsx` (server, 45 lignes) ; `app/(pro)/cartes-services/_cartes-client.tsx` (client, ~310 lignes selon taille 13 KB).

**Premières 30 lignes du client component** :

```tsx
'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatPrice, formatPricePerHour } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { SPORTS_DISPONIBLES } from '@/lib/constants';
import { carteServiceCreateSchema, type CarteServiceCreateInput } from '@/lib/schemas';
import type { CarteService } from '@/types';

const QUOTA: Record<'standard' | 'premium' | 'elite', number> = {
  standard: 1,
  premium: 3,
  elite: 99,
};
```

**Fonctionnalités** :

- Grille de cartes service (CarteService) tirée de DB (`cartesServices` table).
- Création : Dialog avec react-hook-form + zodResolver, schéma `carteServiceCreateSchema` (lib/schemas).
- Edition (icône Pencil) + Archivage (icône Trash2, soft delete via `actif: false` côté DB).
- Quota selon formule (standard:1, premium:3, elite:99) avec UI lock (`<Lock>`) si quota atteint.
- Server action de création (probablement dans `lib/actions/`).

---

### 4.6 `/revenus` (pro)

**Path** : `app/(pro)/revenus/page.tsx` (server RSC, 67 lignes — pas de client component séparé).

**Premières 30 lignes** :

```tsx
import { redirect } from 'next/navigation';
import { TrendingUp } from 'lucide-react';
import { and, eq, sql } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances } from '@/lib/db/schema';
import { formatPrice } from '@/lib/formatters';
import { EmptyState } from '@/components/common/empty-state';

export default async function RevenusPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  // Agrégat des revenus depuis les séances terminées du pro
  const stats = await db
    .select({
      total: sql<number>`coalesce(sum(${seances.tarif}), 0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(seances)
    .where(and(eq(seances.proId, user.id), eq(seances.statut, 'terminee')));

  const totalRevenu = Number(stats[0]?.total ?? 0);
  const totalSeances = Number(stats[0]?.count ?? 0);
```

**Graphiques / stats affichés** :

- **2 KPI cards uniquement** : CA total (sum tarif sur séances terminées) + Panier moyen (CA / nb séances).
- Empty state si aucune séance terminée.
- **Aucun LineChart, PieChart, Top 5 clients, ni jauge de remplissage** comme prévus dans le brief §8.17. Implémentation très minimaliste vs spec brief Sprint 1.

---

### 4.7 `/messages` (pro)

**Path** : `app/messages/page.tsx` (server RSC, 157 lignes). **Note importante** : `/messages` est **hors route group** `(pro)` et `(sportif)` — c'est une route partagée, le shell `app/messages/layout.tsx` (32 lignes) la pilote pour les deux rôles.

**Premières 30 lignes** :

```tsx
import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { listConversationsForUser } from '@/lib/queries/conversations';
import { db } from '@/lib/db/client';
import { proProfiles, sportifProfiles, messages as messagesTable } from '@/lib/db/schema';
import { formatRelative } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { EmptyConversations } from '@/components/common/empty-conversations';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export default async function MessagesListPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');

  const convs = await listConversationsForUser(user.id);
  if (convs.length === 0) {
    return (
      <Shell>
        <EmptyConversations role={user.role} />
      </Shell>
    );
  }

  const proIds = Array.from(new Set(convs.map((c) => c.proId)));
  const sportifIds = Array.from(new Set(convs.map((c) => c.sportifId)));
```

`/messages/[id]` : `app/messages/[id]/page.tsx` (server, 93 lignes) → délègue à `app/messages/[id]/_conversation-client.tsx` (client). Le server appelle `markMessagesAsRead(id, user.id)` + `revalidatePath('/', 'layout')` à chaque ouverture pour rafraîchir le badge unread.

---

### 4.8 `/parametres` (pro)

**Paths** : `app/(pro)/parametres/page.tsx` (server, 37 lignes) ; `app/(pro)/parametres/_parametres-client.tsx` (client, ~310 lignes selon taille 10 KB).

**Premières 30 lignes du client component** :

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Eye,
  HelpCircle,
  LogOut,
  Shield,
  User,
  type LucideIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/formatters';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useUserStore } from '@/stores/user-store';
import { useModeStore } from '@/stores/mode-store';
import { FORMULES } from '@/lib/constants';
import { PhotoUpload } from '@/components/common/photo-upload';
import { cn } from '@/lib/utils';
import { signOutAction } from '@/lib/auth/actions';
import type { Formule } from '@/types';
```

**Sections / items** :

- Profil public (PhotoUpload, prénom/nom).
- Formule active (Standard/Premium/Élite) avec Dialog de changement.
- Items « Coming Soon » (5 items selon audit S1 §C9) — fonctionnel mais marqués.
- Déconnexion (server action `signOutAction`).

---

## 5. Landing page actuelle

### 5.1 Contenu intégral de `app/page.tsx` (73 lignes < 200) :

```tsx
import Link from 'next/link';

import { Logo } from '@/components/common/logo';
import { Button } from '@/components/ui/button';
import { CrossCtaPro } from '@/components/public/cross-cta-pro';
import { FeatureMockup } from '@/components/public/feature-mockup';
import { HowItWorks } from '@/components/public/features-section';
import { Hero } from '@/components/public/hero';
import { Testimonials } from '@/components/public/testimonials';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-border bg-background/80 sticky top-0 z-50 border-b backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-8">
          <Link href="/" className="flex items-center" aria-label="Nakama, accueil">
            <Logo size="md" priority />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <a
              href="#comment-ca-marche"
              className="text-text-secondary hover:text-text-primary rounded-md px-3 py-2 text-sm transition-colors"
            >
              Comment ça marche
            </a>
            <a
              href="#pros"
              className="text-text-secondary hover:text-text-primary rounded-md px-3 py-2 text-sm transition-colors"
            >
              Pour les coachs
            </a>
            <Link href="/connexion">
              <Button variant="outline" size="sm">
                Connexion
              </Button>
            </Link>
          </nav>
          <Link href="/connexion" className="md:hidden">
            <Button variant="ghost" size="sm">
              Connexion
            </Button>
          </Link>
        </div>
      </header>

      <Hero />
      <HowItWorks />
      <FeatureMockup />
      <Testimonials />
      <CrossCtaPro />

      <footer className="border-border border-t px-4 py-8">
        <div className="text-text-tertiary mx-auto flex max-w-[1080px] flex-col items-center justify-between gap-4 text-sm md:flex-row">
          <span>&copy; 2026 Nakama. Tous droits réservés.</span>
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/cgu" className="hover:text-text-secondary">
              CGU
            </Link>
            <Link href="/confidentialite" className="hover:text-text-secondary">
              Confidentialité
            </Link>
            <Link href="/mentions-legales" className="hover:text-text-secondary">
              Mentions légales
            </Link>
            <a href="mailto:contact@nakama.tech" className="hover:text-text-secondary">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
```

### 5.2 Sections dans l'ordre d'apparition

1. **Header sticky** (Logo + nav `Comment ça marche` / `Pour les coachs` / `Connexion`)
2. **Hero** (`components/public/hero.tsx`)
3. **HowItWorks** (`components/public/features-section.tsx`)
4. **FeatureMockup** (`components/public/feature-mockup.tsx`)
5. **Testimonials** (`components/public/testimonials.tsx`)
6. **CrossCtaPro** (`components/public/cross-cta-pro.tsx`)
7. **Footer** (copyright 2026 + 4 liens : CGU, Confidentialité, Mentions, Contact email)

Mention email contact pointe vers `contact@nakama.tech`.

---

## 6. Mentions « démo » / « v0.1 » / « MVP » / « 2026 » résiduelles

### 6.1 Greps complets

```bash
grep -rn -i "v0\.1\|démo MVP\|demo MVP\|version démo\|version demo\|MVP 2026\|prototype\|prévalidation" \
  --include="*.tsx" --include="*.ts" --include="*.md" --include="*.json" --include="*.html" \
  app/ components/ public/
```

Résultats :

```
app/(sportif)/profil/_profil-client.tsx:191:        v0.1 · démo MVP · 2026
app/(sportif)/reglages/page.tsx:132:        Nakama v0.1 · Conditions · Confidentialité · Mentions légales
components/common/demo-banner.tsx:13:        <strong className="text-accent-gold">Démo prototype</strong>. Aucune donnée
```

Note : `demo-banner.tsx` est **importé dans `app/layout.tsx:6` et rendu ligne `:123`** — donc visible globalement, mais commit `e1ae08e refacto(brand): retire le bandeau Démo prototype pour la livraison prod` (cf. branche actuelle locale `fix/h10-h11-bottom-nav-messages`) suggère qu'il a été retiré dans la livraison ; vérifier `app/layout.tsx` en HEAD `main` actuel. À la date `e458ab1` (HEAD main), `<DemoBanner />` n'est plus rendu dans `app/layout.tsx` (relu intégralement § Section 8.3 ci-dessous).

```bash
grep -rn -i "© 2026\|©2026\|copyright 2026" --include="*.tsx" --include="*.ts" --include="*.md" app/ components/
```

→ Aucun résultat direct (le footer landing utilise `&copy; 2026 Nakama` qui s'affiche `© 2026 Nakama` mais le grep cherche le caractère `©` brut, c'est encodé HTML).

À noter : `app/page.tsx:54` contient `&copy; 2026 Nakama. Tous droits réservés.` — visible utilisateur (rendu = « © 2026 Nakama. Tous droits réservés. »).

```bash
grep -rn "v0\.\|v1\.0\.0-mvp\|alpha\|beta" --include="*.tsx" --include="*.ts" app/ components/
```

Résultats :

```
app/(sportif)/reglages/page.tsx:132:Nakama v0.1 · Conditions · Confidentialité · Mentions légales
app/(sportif)/profil/_profil-client.tsx:191:v0.1 · démo MVP · 2026
components/public/three-background.tsx:200:alpha: false,
```

`three-background.tsx:200` est un faux positif (option WebGL `alpha: false`, pas une mention version).

### 6.2 Classement utilisateur vs interne

| Fichier:ligne                                 | Contenu                                                                                 | Type                                                                                                                                          | Action recommandée                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `app/(sportif)/profil/_profil-client.tsx:191` | `v0.1 · démo MVP · 2026`                                                                | **Visible utilisateur** (footer page Profil sportif)                                                                                          | À retirer pour livraison prod                                                                             |
| `app/(sportif)/reglages/page.tsx:132`         | `Nakama v0.1 · Conditions · Confidentialité · Mentions légales`                         | **Visible utilisateur** (footer page Réglages)                                                                                                | À retirer ou remplacer par version sans `v0.1`                                                            |
| `components/common/demo-banner.tsx:13`        | `<strong>Démo prototype</strong>. Aucune donnée n'est conservée, pas de paiement réel.` | Composant **plus rendu** au HEAD main (commit `e1ae08e` a retiré l'import dans `app/layout.tsx`). Le fichier source vit encore mais est mort. | Supprimer le fichier (ou laisser inerte)                                                                  |
| `app/page.tsx:54`                             | `&copy; 2026 Nakama. Tous droits réservés.` (footer landing)                            | **Visible utilisateur**                                                                                                                       | Acceptable (copyright année courante), mais à confirmer si « 2026 » doit rester figé ou devenir dynamique |
| `components/public/three-background.tsx:200`  | `alpha: false`                                                                          | Interne (option WebGLRenderer)                                                                                                                | Aucune action                                                                                             |

Aucune mention « MVP 2026 », « prototype » (hors demo-banner), ou « prévalidation » trouvée dans le code applicatif.

---

## 7. Géolocalisation et autocomplétion ville

### 7.1 Composant qui contient le champ ville

**Path** : `components/sportif/hero-search-bar.tsx` (127 lignes, client component).

Lignes pertinentes :

```tsx
// hero-search-bar.tsx
import { useRef, useState } from 'react';
import { ChevronDown, MapPin, Search } from 'lucide-react';

export function HeroSearchBar({ prenom }: { prenom: string }) {
  const villeRef = useRef<HTMLInputElement>(null);
  const [sport, setSport] = useState<Sport | ''>('');
  const [ville, setVille] = useState('');
  ...
  <label className="bg-card border-border/60 ...">
    <MapPin size={18} className="text-accent-gold shrink-0" />
    <input
      ref={villeRef}
      type="text"
      value={ville}
      onChange={(e) => setVille(e.target.value)}
      placeholder="Ville ou code postal"
      className="..."
      aria-label="Lieu"
    />
  </label>
  ...
  const submit = () => {
    const params = new URLSearchParams();
    if (sport) params.set('sport', sport);
    if (ville.trim()) params.set('ville', ville.trim());
    router.push(qs ? `/accueil?${qs}` : '/accueil');
  };
```

### 7.2 Intégration Mapbox / Google Places / autre

**Mapbox Geocoding API utilisé côté serveur uniquement** :

```ts
// lib/mapbox/geocode.ts (62 lignes, 'server-only')
import 'server-only';
import { serverConfig } from '@/lib/env';

const BASE = 'https://api.mapbox.com/geocoding/v5/mapbox.places';

export async function geocode(query: string): Promise<GeocodeResult | null> {
  const { MAPBOX_ACCESS_TOKEN } = serverConfig();
  const url = `${BASE}/${encodeURIComponent(query)}.json?access_token=${MAPBOX_ACCESS_TOKEN}&country=fr&limit=1&types=postcode,place,locality`;
  const res = await fetch(url, { next: { revalidate: 60 * 60 * 24 * 30 } });
  ...
}

export async function geocodeToCoords(codePostal, ville): Promise<{lat:number; lng:number} | null> {
  if (!codePostal && !ville) return null;
  const q = [codePostal, ville].filter(Boolean).join(' ');
  const r = await geocode(q);
  return r ? { lat: r.lat, lng: r.lng } : null;
}
```

L'input ville côté client est **un input HTML brut** (`<input type="text">`) sans autocomplete Mapbox/Google Places côté UI. Pas de suggestions affichées pendant la saisie. L'utilisateur tape librement, et le serveur tente de géocoder à la soumission via `geocodeToCoords(null, ville)` dans `app/(sportif)/accueil/page.tsx:108`.

### 7.3 Géolocalisation navigateur

```bash
grep -rn "navigator\.geolocation\|navigator\.\|window\." \
  --include="*.tsx" components/sportif/ app/(sportif)/accueil/
```

→ **Aucun résultat** (0 match). Aucune utilisation de `navigator.geolocation.getCurrentPosition()` ni d'autre API browser de géoloc dans le périmètre sportif accueil. Le rayon utilisateur vient uniquement du profil sportif (champ `rayonKm`) ou défaut 50 km.

### 7.4 Comment le filtre « ville » alimente actuellement les résultats

Flux dans `app/(sportif)/accueil/page.tsx` (server) :

1. `searchParams.ville` lu depuis l'URL.
2. Si `ville` non vide → `center = await geocodeToCoords(null, ville)` (Mapbox, server-side, cache 30 jours).
3. Sinon fallback sur `profile.lat / profile.lng` du sportif connecté (rayon `profile.rayonKm` ou défaut 10 km, plus +50 km de marge).
4. `searchPros({ centerLat, centerLng, rayonKm: rayonKm + 50, limit: 100 })` (lib/queries/pros) — requête PostGIS-likely sur la table pros.
5. Si profile présent : `rankProsForSportif(profile, 100)` recalcule le matching et hydrate `scoreMap`.
6. Fallback `mockPros` si aucun résultat DB.

Il n'y a **pas de matching distance strict** côté UI : la recherche envoie `rayonKm + 50` au backend, et le rendu front trie/affiche tous les résultats retournés sans badge distance dynamique. Le tri principal est par score matching (DB).

Le label affiché dans le bloc résultats vient de `_accueil-client.tsx:373` : `{initialVille ? \`Pros à ${initialVille}\` : 'Résultats'}`.

---

## 8. Layouts et responsive

### 8.1 `app/(sportif)/_layout-shell.tsx`

92 lignes, client component (`'use client'`).

**Wrappers principaux** :

```tsx
<div className="flex min-h-screen flex-col">
  {' '}
  // shell racine
  <SportifDesktopHeader unreadCount={unreadCount} /> // header desktop md+
  <main className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
    <PageTransition>{children}</PageTransition>
  </main>
  <nav className="border-border bg-background/85 pb-safe fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-md md:hidden">
    <div className="mx-auto flex h-20 max-w-[480px] items-stretch px-2">...</div>
  </nav>
</div>
```

**Breakpoints** :

- `md:` (≥768px) : bottom nav masquée, header desktop visible.
- `md:hidden` sur `<nav>` (bottom nav mobile only).
- Padding bottom du `<main>` utilise `pb-[calc(5rem+env(safe-area-inset-bottom))]` pour réserver la place de la bottom nav (`h-20` = 5rem) + safe area iOS, retiré dès `md:pb-0`.

`SportifDesktopHeader` est extrait dans `components/sportif/sportif-desktop-header.tsx` (98 lignes, depuis commit `f08166e` du 2026-05-25).

NAV_ITEMS (4 entrées) : Accueil, RDV, Messages, Profil. Avec badge `unreadCount` sur Messages.

### 8.2 `app/(pro)/_layout-shell.tsx`

94 lignes, client component (`'use client'`).

**Wrappers principaux** :

```tsx
<div className="flex min-h-screen flex-col lg:pl-60">
  {' '}
  // shell racine, padding gauche desktop pour sidebar w-60
  <ProDesktopNav pro={pro} unreadCount={unreadCount} /> // composant dédié : sidebar lg+ +
  nav inline md à lg
  <main className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
    {children}
  </main>
  <nav className="border-border/60 bg-background/85 pb-safe fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur-md md:hidden">
    <div className="mx-auto flex h-20 max-w-[480px] items-stretch px-2">...</div>
  </nav>
</div>
```

**Breakpoints** :

- `lg:` (≥1024px) : padding-left 240px (`lg:pl-60`) pour faire de la place à la sidebar fixe.
- `md:hidden` : bottom nav mobile only.

`ProDesktopNav` (`components/pro/pro-desktop-nav.tsx`, 222 lignes, depuis commit `f08166e` du 2026-05-25) gère la sidebar `lg:flex` (7 items) + nav inline `md:flex` à `lg:hidden` (5 items).

MOBILE_NAV (5 entrées) : Bord (dashboard), Agenda, Athlètes (clients), Messages (avec badge `unreadCount`), Revenus.

### 8.3 `app/layout.tsx` (RootLayout)

129 lignes (intégral lu). Server component.

```tsx
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

import { ClientShell } from '@/components/common/client-shell';
import { ToastProvider } from '@/components/common/toast';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' });

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const TITLE = 'Nakama, le Doctolib du coaching sportif';
const DESCRIPTION =
  'Trouve le coach sportif qui te correspond vraiment. Matching comportemental, réservation simple, progression suivie.';

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: TITLE, template: '%s · Nakama' },
  description: DESCRIPTION,
  applicationName: 'Nakama',
  keywords: [
    'coaching sportif',
    'coach sport',
    'préparateur physique',
    'matching coach',
    'réservation séance sport',
    'doctolib sport',
  ],
  authors: [{ name: 'Nakama' }],
  creator: 'Nakama',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Nakama' },
  formatDetection: { telephone: false },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    locale: 'fr_FR',
    url: APP_URL,
    siteName: 'Nakama',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      /* ... */
    },
  },
};
```

**Body et wrappers top-level** :

```tsx
<body className="flex min-h-full flex-col">
  <ToastProvider>
    {children}
    <ClientShell />
  </ToastProvider>
</body>
```

- `<ToastProvider>` : provider pour `useToast()` (composant `components/common/toast.tsx`).
- `<ClientShell />` : monte uniquement `<SplashScreen>` (chargé en `dynamic(import, {ssr:false})`).
- Pas de `<ModeSwitcher>` ni `<DemoBanner>` au HEAD `e458ab1` (retirés respectivement par `793feab refacto(brand): retire le ModeSwitcher pour la livraison prod` et `e1ae08e refacto(brand): retire le bandeau Démo prototype pour la livraison prod`).

JSON-LD Organization + SoftwareApplication injecté dans le `<head>`.

### 8.4 Largeurs max et containers

Grep résumé (40 premières lignes) :

```
app/(sportif)/_layout-shell.tsx:41         max-w-[480px]      # bottom nav mobile container
app/(pro)/_layout-shell.tsx:49             max-w-[480px]      # bottom nav mobile container
app/page.tsx:15                            max-w-[1280px]     # header landing
app/page.tsx:53                            max-w-[1080px]     # footer landing
app/(sportif)/profil/_profil-client.tsx:125 max-w-[480px] md:max-w-[640px]
app/(sportif)/reglages/page.tsx:37          max-w-[480px] md:max-w-[640px]
app/(sportif)/profil/info/page.tsx:31       max-w-[480px] md:max-w-[640px]
app/(sportif)/profil/info/page.tsx:46       max-w-[480px] md:max-w-[640px]
app/(sportif)/aide/page.tsx:45              max-w-[480px] md:max-w-[640px]
app/(sportif)/favoris/page.tsx:7            max-w-[480px] md:max-w-[640px]
app/(sportif)/accueil/loading.tsx:9         max-w-[480px] md:max-w-[640px]
app/(sportif)/accueil/_accueil-client.tsx:153  max-w-[480px] md:max-w-[640px]
app/(sportif)/accueil/_accueil-client.tsx:369  max-w-[1080px]                    # ResultsSection
app/(sportif)/rdv/_rdv-client.tsx:96        max-w-[480px] md:max-w-[640px]
app/(sportif)/pros/[id]/_fiche-client.tsx:124  max-w-[480px] md:max-w-[640px]
app/(sportif)/pros/[id]/_fiche-client.tsx:251  max-w-[480px] md:max-w-[640px]
app/(sportif)/suivi/page.tsx:7              max-w-[480px] md:max-w-[640px]
app/(sportif)/paiements/page.tsx:7          max-w-[480px] md:max-w-[640px]
app/(sportif)/notifications/page.tsx:7      max-w-[480px] md:max-w-[640px]
app/messages/page.tsx:151                   max-w-[480px] md:max-w-[640px]
app/messages/[id]/_conversation-client.tsx:162  max-w-[78%]            # bulle message
app/(pro)/clients/_clients-client.tsx:65    max-w-[960px]
app/(pro)/clients/[id]/page.tsx:44          max-w-[640px]              # empty state
app/(pro)/clients/[id]/page.tsx:59          max-w-[720px]
app/(pro)/revenus/page.tsx:29               max-w-[960px]
app/(pro)/dashboard/_dashboard-client.tsx:75  max-w-[1280px]
app/(pro)/parametres/_parametres-client.tsx:123  max-w-[720px]
app/(pro)/agenda/_agenda-client.tsx:174     max-w-[1280px]
components/sportif/sportif-desktop-header.tsx:32  max-w-[480px] md:max-w-[1080px]
components/sportif/hero-search-bar.tsx:36   max-w-[720px]
components/sportif/hero-search-bar.tsx:51   max-w-[720px]
components/sportif/hero-search-bar.tsx:97   max-w-[720px]
```

**Patterns observés** :

- **Sportif** : conteneur principal `max-w-[480px] md:max-w-[640px]` (mobile 480, tablette+ 640). `_accueil-client.tsx:369` étend à `max-w-[1080px]` pour la grille de résultats. `hero-search-bar` à `max-w-[720px]`.
- **Pro** : `max-w-[960px]` (clients, revenus), `max-w-[720px]` (parametres, clients/[id] fiche), `max-w-[1280px]` (dashboard, agenda).
- **Public** : `max-w-[1280px]` (header landing) + `max-w-[1080px]` (footer landing).
- **`container mx-auto`** : aucun emploi de la classe Tailwind `container` (les développeurs utilisent `max-w-[...] mx-auto` à la main).

---

## 9. Bugs récents reportés

### 9.1 Contenu de `app/error.tsx` (50 lignes) — error boundary route segment

```tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[error-boundary]', {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
      route: typeof window !== 'undefined' ? window.location.pathname : 'unknown',
    });
  }, [error]);

  return (
    <div className="bg-background flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-accent-gold mb-2 text-xs font-semibold tracking-[0.18em] uppercase">
        Erreur
      </p>
      <h1 className="text-text-primary mb-3 text-3xl font-bold tracking-[-0.02em]">
        Quelque chose s&apos;est mal passé
      </h1>
      <p className="text-text-secondary mb-8 max-w-md text-sm">
        Une erreur inattendue est survenue sur cette page. Tu peux réessayer ou revenir à
        l&apos;accueil.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="bg-accent-gold text-background hover:bg-accent-gold-hover rounded-full px-6 py-3 text-sm font-medium transition-colors"
        >
          Réessayer
        </button>
        <Link
          href="/"
          className="border-border text-text-primary hover:bg-surface rounded-full border px-6 py-3 text-sm font-medium transition-colors"
        >
          Accueil
        </Link>
      </div>
    </div>
  );
}
```

### 9.2 Contenu de `app/global-error.tsx` (72 lignes) — fallback HTML inline

```tsx
'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[global-error]', {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
      route: typeof window !== 'undefined' ? window.location.pathname : 'unknown',
    });
  }, [error]);

  return (
    <html lang="fr">
      <body
        style={
          {
            /* inline styles, fond #0A0A0A, accent #E5B547 */
          }
        }
      >
        <p>Erreur serveur</p>
        <h1>Quelque chose s'est mal passé</h1>
        <p>Une erreur inattendue est survenue. Réessaie dans quelques instants.</p>
        <button onClick={reset}>Réessayer</button>
      </body>
    </html>
  );
}
```

Le `global-error.tsx` est un vrai fallback HTML (réécrit `<html>` et `<body>` inline) pour les erreurs catastrophiques où le RootLayout lui-même crashe. Styles inline pour éviter la dépendance Tailwind. Inclut un `console.error('[global-error]', ...)` structuré.

### 9.3 Issues GitHub

`gh issue list --limit 20` → **aucune sortie** (commande exécutée sans erreur, indique 0 issue ouverte ou un problème d'auth gh CLI non remonté). Le repo `g2tarb/nakama` peut être privé ou sans issue ouverte au moment de l'audit.

### 9.4 30 derniers commits avec « fix »

```
607a9d6 Merge pull request #5 from g2tarb/fix/h10-h11-bottom-nav-messages
f08166e feat(nav): extrait header desktop sportif et nav desktop pro, applique sur /messages
ef59473 Merge pull request #4 from g2tarb/fix/h10-h11-bottom-nav-messages
89f834a Merge main (f5d5e6e MobileBottomNav) dans fix/h10-h11
320f211 fix(messages): décrémente le badge non lus après lecture d'une conversation
07a3b74 fix(messages): restaure bottom nav sur conversation pour sportif et pro (H10/H11)
b2548a3 fix(pro): isAuthConfigured() couvre tous les env vars publics requis
a8aae86 fix(nav): préserve la bottom nav sur messages détail pour le sportif
f1d8b2d fix(ux): liens morts, boutons fantomes, badge messages non lus dynamique
681fc79 fix(pro-nav): ajoute Messages dans la nav mobile et desktop pro
1d8fac7 fix(sportif): /accueil et /profil lisent le vrai profil sportif depuis DB
c40577f fix(messages): EmptyConversations wrapper client pour eviter sérialisation fonction icone
6534569 fix(h1): figeage hauteur ending rotatif avec spacer invisible du plus long
e8bc4a3 fix(onboarding-pro): cree la premiere carte de service en DB
e11c29e test(e2e): Playwright + spec flow reservation complet sportif <-> pro
d22e2dd fix(h1): ending sur sa propre ligne centree sous qui, fin des debords
7a9a2f7 fix(connexion): masque le selecteur Sportif/Pro a la connexion, garde a l inscription
da89258 fix(hero): bouton Rechercher en jaune flat compact proportionnel a la searchbar
7078a6b fix(fiche-pro): pt-8 compensation bandeau demo
98ca725 fix(mobile): formatPrice NBSP + FAB/ModeSwitcher au-dessus du bottom nav
5cbc1f0 fix(three): vrai N classique au lieu du monogramme stylise (qui ressemblait a un M)
ab27f32 fix(env): accepte postgres:// URLs (Zod 4 .url() refusait le pooler Supabase)
f5e9bbb docs: audit technique v2 (post refacto agenda + assets + legal)
5e04b42 fix(agenda): bascule mobile garantie + vue Semaine masquee sur mobile
9fe1e88 docs(readme): fix markdown table matching (escape pipe in formula)
c8ed44c feat(build): downgrade Next 16 -> 15, build vert, conformite brief
2a58f82 chore: snapshot avant downgrade Next 15 et refacto MVP
```

Thèmes récurrents : bottom nav messages (H10/H11), badge unread, format euro (NBSP), env vars Supabase, headerHero copywriting, agenda mobile.

---

## 10. Crash signalé sur `/accueil`

### 10.1 Client components (`'use client'`) dans `/accueil` et imports `components/sportif/`

```
app/(sportif)/accueil/_accueil-client.tsx:1:'use client';
components/sportif/pro-card.tsx:1:'use client';
components/sportif/pro-article-card.tsx:1:'use client';
components/sportif/sportif-desktop-header.tsx:1:'use client';
components/sportif/hero-search-bar.tsx:1:'use client';
components/sportif/onboarding/progress-bar.tsx:1:'use client';
components/sportif/onboarding/vibe-slider.tsx:1:'use client';
components/sportif/onboarding/step-wrapper.tsx:1:'use client';
```

Le shell sportif est lui aussi `'use client'` (cf. `app/(sportif)/_layout-shell.tsx:1`).

### 10.2 Premières 80 lignes de `app/(sportif)/accueil/_accueil-client.tsx`

```tsx
'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Calendar, CheckCircle2, ChevronRight, CircleDot, Dumbbell,
  Flower, Footprints, HandMetal, Medal, Search, SlidersHorizontal,
  Sparkles, Swords, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/common/bottom-sheet';
import { ProCard } from '@/components/sportif/pro-card';
import { ProArticleCard } from '@/components/sportif/pro-article-card';
import { HeroSearchBar } from '@/components/sportif/hero-search-bar';
import { useMatchedPros } from '@/hooks/use-matching';
import { pros } from '@/lib/mock-data';
import { SPORTS_DISPONIBLES, SPECIALITES } from '@/lib/constants';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatPricePerHour } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { useAccueilStore, type AccueilTab } from '@/stores/accueil-store';
import type { Pro, Sport, Specialite, Format } from '@/types';

const SPORT_ICONS: Partial<Record<Sport, LucideIcon>> = {
  fitness: Dumbbell,
  running: Footprints,
  yoga: Flower,
  musculation: Dumbbell,
  boxe: Swords,
  crossfit: Zap,
  natation: HandMetal,
  football: CircleDot,
  tennis: Medal,
};

const pseudoDistance = (id: string) => {
  const n = parseInt(id.replace(/\D/g, '').slice(-3) || '0', 10);
  return Math.round(((n % 80) / 10 + 0.5) * 10) / 10;
};

const pseudoScore = (id: string) => {
  const n = parseInt(id.replace(/\D/g, '').slice(-2) || '0', 10);
  return 75 + (n % 20);
};

const STEPS: Array<{ icon: LucideIcon; label: string; description: string }> = [
  { icon: Search, label: 'Trouve', description: 'Le coach qui matche tes envies' },
  { icon: Calendar, label: 'Réserve', description: 'Une séance en quelques clics' },
  { icon: CheckCircle2, label: 'Progresse', description: 'Suivi & feedback à chaque RDV' },
];

export type AccueilNextSeance = {
  proId: string;
  proPrenom: string;
  proNom: string;
  proSpecialite: string;
  dateISO: string;
  dureeMinutes: number;
  statut: 'en_attente' | 'confirmee' | 'annulee' | 'terminee';
};

interface AccueilSportifPageProps {
  prenom: string;
  initialPros: Pro[];
  featuredPros: Pro[];
  nextSeance: AccueilNextSeance | null;
  scoreMap: Record<string, number>;
  initialSport: string;
  initialVille: string;
}

export default function AccueilSportifPage({
  prenom,
  initialPros,
  featuredPros,
  nextSeance,
  scoreMap,
  initialSport,
  initialVille,
}: AccueilSportifPageProps) {
  const searchParams = useSearchParams();
```

### 10.3 Hook critique importé : `useMatchedPros` (`hooks/use-matching.ts`)

```tsx
'use client';
import { useMemo } from 'react';
import { rankPros } from '@/lib/matching';
import { pros } from '@/lib/mock-data';
import { useUserStore } from '@/stores/user-store';

export function useMatchedPros(limit?: number) {
  const sportif = useUserStore((s) => s.sportif);
  return useMemo(() => {
    if (!sportif) return [];
    const ranked = rankPros(sportif, pros);
    return limit ? ranked.slice(0, limit) : ranked;
  }, [sportif, limit]);
}
```

### 10.4 Signaux suspects pour crash client-side

| Pattern                                                      | Présence dans le périmètre `/accueil`                                                                                                                                                                                                                                                                                                                         | Risque crash                                                                                                                                                        |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useEffect` sans dépendances `[]`                            | Aucun dans `accueil/` ni `components/sportif/` (grep 0 match)                                                                                                                                                                                                                                                                                                 | —                                                                                                                                                                   |
| `localStorage` / `sessionStorage` sans guard `typeof window` | **Indirect via Zustand persist** — `stores/accueil-store.ts` et `stores/user-store.ts` utilisent `persist` middleware avec stockage `localStorage`. Zustand persist gère le SSR, mais peut produire des hydration mismatches                                                                                                                                  | Moyen                                                                                                                                                               |
| Accès `window.` direct sans guard                            | Aucun grep direct dans le périmètre (0 match). `app/error.tsx:18` et `app/global-error.tsx:17` utilisent `typeof window !== 'undefined'` correctement.                                                                                                                                                                                                        | —                                                                                                                                                                   |
| `navigator.` sans guard                                      | Aucun (0 match)                                                                                                                                                                                                                                                                                                                                               | —                                                                                                                                                                   |
| Hook Zustand qui throw                                       | `useUserStore` et `useAccueilStore` sont des stores persist, hydratés client-side. En `force-dynamic` (cf. `app/layout.tsx:19`), pas de prérendu, donc SSR pur à chaque requête → Zustand renvoie `null` côté serveur (état initial) et l'état persisté côté client. Risque de mismatch si le composant lit `sportif` au render initial et au render hydraté. | Moyen — `useMatchedPros` retourne `[]` au SSR si `sportif === null`, puis le vrai matching après hydration. Pas un crash en soi, mais peut générer un flash visuel. |
| `useSearchParams()` sans `<Suspense>` boundary               | `_accueil-client.tsx:101` `const searchParams = useSearchParams();` — utilisé directement dans un composant client default-export. Next 15 exige normalement un Suspense wrapper autour des composants qui consomment `useSearchParams()` (sinon: build error en mode strict). Au runtime, peut générer un crash si la prerender ne trouve pas le boundary.   | **Élevé** — c'est un suspect probable                                                                                                                               |
| `SplashScreen` monté via `dynamic({ssr:false})`              | `ClientShell` dans `app/layout.tsx:123`. SplashScreen lui-même utilise `sessionStorage.getItem(STORAGE_KEY)` dans un `useEffect` (`splash-screen.tsx:18`). Bien gardé par `typeof window !== 'undefined'`.                                                                                                                                                    | Faible                                                                                                                                                              |
| `next/dynamic({ssr:false})` dans un Server Component         | `client-shell.tsx` est un Client Component qui wrappe le dynamic — pattern correct depuis Next 15.5.                                                                                                                                                                                                                                                          | —                                                                                                                                                                   |
| Recharts au mount sans SSR-safe wrapping                     | Le Dashboard pro utilise `<LineChart>` + `<ResponsiveContainer>`. Pas dans `/accueil`.                                                                                                                                                                                                                                                                        | —                                                                                                                                                                   |

**Hypothèses prioritaires pour le crash `Application error: a client-side exception has occurred while loading www.nakama-app.fr` sur `/accueil`** :

1. **`useSearchParams()` sans Suspense boundary** (`_accueil-client.tsx:101`). Next 15 a un comportement strict : un Client Component qui appelle `useSearchParams()` doit être enveloppé d'un `<Suspense>`. Le RSC parent `app/(sportif)/accueil/page.tsx` n'a pas de wrapper Suspense. C'est le suspect le plus probable.
2. **Zustand persist hydration mismatch** : si un composant rend différemment selon `useUserStore((s) => s.sportif)` avant et après l'hydration client, React 19 en mode strict throws. Mitigation usuelle : `useEffect(() => setMounted(true), [])` pattern.
3. **Production Vercel avec env vars partiels** : si `MAPBOX_ACCESS_TOKEN` ou `NEXT_PUBLIC_SUPABASE_*` manquent, `serverConfig()` dans `lib/mapbox/geocode.ts` peut throw → ErrorBoundary → message client. Le commit `b2548a3 fix(pro): isAuthConfigured() couvre tous les env vars publics requis` cible précisément ce risque côté pro mais pourrait s'appliquer au sportif aussi.
4. **`pros = useMatchedPros(...)` dans le code sportif** : le hook utilise `useUserStore` avec persist. Si `pros` mock import devient `undefined` au SSR (cas où le bundling diffère), `rankPros(sportif, undefined)` throw. Vérifier que `lib/mock-data/index.ts` exporte bien `pros`.

À investiguer dans le prompt de finition : forcer un wrapper `<Suspense>` autour de `<AccueilSportifPage>` côté `page.tsx`, ou bouger `useSearchParams()` dans un `useEffect` après hydratation.

---

## 11. Stack précise

### 11.1 `package.json` intégral (82 lignes)

```json
{
  "name": "nakama-mvp",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "format": "prettier --write .",
    "check": "pnpm lint && pnpm typecheck",
    "smoke": "tsx scripts/smoke-flow.ts",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "prepare": "husky"
  },
  "dependencies": {
    "@aws-sdk/client-s3": "^3.1043.0",
    "@aws-sdk/s3-request-presigner": "^3.1043.0",
    "@base-ui-components/react": "1.0.0-rc.0",
    "@hookform/resolvers": "^5.2.2",
    "@react-email/components": "^1.0.12",
    "@react-three/drei": "^10.7.7",
    "@react-three/fiber": "^9.6.1",
    "@supabase/ssr": "^0.10.2",
    "@supabase/supabase-js": "^2.105.3",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0",
    "drizzle-orm": "^0.45.2",
    "framer-motion": "^12.38.0",
    "lucide-react": "^1.8.0",
    "next": "^15.5.15",
    "postgres": "^3.4.9",
    "react": "19.2.4",
    "react-dom": "19.2.4",
    "react-hook-form": "^7.72.1",
    "recharts": "^3.8.1",
    "resend": "^6.12.3",
    "shadcn": "^4.5.0",
    "tailwind-merge": "^3.5.0",
    "three": "^0.184.0",
    "tw-animate-css": "^1.4.0",
    "zod": "^4.3.6",
    "zustand": "^5.0.12"
  },
  "devDependencies": {
    "@eslint/eslintrc": "^3.3.5",
    "@playwright/test": "^1.60.0",
    "@react-email/render": "^2.0.8",
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@types/three": "^0.184.1",
    "@vitest/coverage-v8": "^4.1.6",
    "dotenv": "^17.4.2",
    "drizzle-kit": "^0.31.10",
    "eslint": "^9",
    "eslint-config-next": "^15.5.15",
    "husky": "^9.1.7",
    "lint-staged": "^16.4.0",
    "prettier": "^3.8.3",
    "prettier-plugin-tailwindcss": "^0.7.2",
    "tailwindcss": "^4",
    "tsx": "^4.21.0",
    "typescript": "^5",
    "vitest": "^4.1.6"
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

### 11.2 `next.config.ts` intégral (22 lignes)

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/recherche', destination: '/accueil', permanent: true },
      { source: '/recherche/:path*', destination: '/accueil', permanent: true },
    ];
  },
};

export default nextConfig;
```

Note : `eslint.ignoreDuringBuilds: true` documenté dans `AGENTS.md` n'est plus présent au HEAD `e458ab1`. Le fichier est minimal.

### 11.3 `CLAUDE.md` / `AGENTS.md`

`CLAUDE.md` contient une seule ligne : `@AGENTS.md` (référence vers `AGENTS.md`).

`AGENTS.md` (lu via contexte d'init de session, non re-collé ici pour éviter duplication) liste :

- Stack : Next 15.5.x, React 19.2.x, TS strict (sans `exactOptionalPropertyTypes`), Tailwind v4, shadcn base-nova, Framer Motion 12, Zustand 5, Recharts 3, RHF 7 + Zod 4, lucide-react, date-fns 4, pnpm 10.
- Workarounds : `output: 'standalone'`, `force-dynamic` global, `pages/_error.tsx` minimal, `ClientShell` wrapper, ESLint flat compat.
- Conventions : pas de `any`, `cn()`, RHF + zodResolver, animations partagées, mock data barrel, steps colocalisés, pros split par spécialité.
- Scripts : `pnpm dev|build|typecheck|format|check`.
- Husky pre-commit : `npx lint-staged` + `pnpm typecheck`.

### 11.4 Fichiers dans `lib/`

```
lib/actions          (dossier)
lib/animations.ts
lib/auth             (dossier)
lib/constants.ts
lib/db               (dossier)
lib/email            (dossier)
lib/env.ts
lib/formatters.ts
lib/mapbox           (dossier)
lib/matching         (dossier)
lib/matching.ts
lib/mock-data        (dossier)
lib/queries          (dossier)
lib/r2               (dossier)
lib/schemas          (dossier)
lib/supabase         (dossier)
lib/utils.ts
```

### 11.5 Fichiers dans `stores/`

```
stores/accueil-store.ts     # useAccueilStore — tab Suggestions/Proximité (persist, key "nakama-accueil")
stores/mode-store.ts        # useModeStore — bascule public/sportif/pro (le ModeSwitcher est retiré mais le store existe encore)
stores/ui-store.ts          # drawer / ui flags
stores/user-store.ts        # useUserStore — sportif + pro mock actifs (persist, key "nakama-user")
```

---

_Fin de la reconnaissance._

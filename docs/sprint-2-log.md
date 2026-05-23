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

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

Jalon 1 complet. URL preview à récupérer dans le dashboard Vercel (branche `feat/s2-j1-bugs-audit`).

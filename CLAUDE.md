# Programme 12 semaines

PWA perso (Vite, React, TypeScript) qui guide un programme sportif de 12 semaines. Le brief complet est dans `docs/brief.md`.

## Commandes
- `npm run dev`, `npm run build`, `npm test` (Vitest), `npm run lint` (oxlint), `npm run format` (Prettier).

## Règles du projet
- `src/data/program.json` fait foi : ne le modifier que sur demande explicite. Doses adaptées à une vraie débutante le 2026-11-23, semaine sur 7 jours sans élastique depuis le 2026-12-13 (voir `docs/decisions/`). Signaler les incohérences.
- Jamais de poids, IMC, mensurations, calories ni photos (voir `meta.never_show`).
- Pas de backend pour la progression : tout passe par `src/lib/storage.ts` (une clé localStorage versionnée). Seuls les rappels d'eau et les dates de règles passent par Supabase (`supabase/`, voir `docs/decisions/`).
- Interface en français, tutoiement ; code, noms et commits en anglais.
- Dates : toujours des `DayKey` (`AAAA-MM-JJ`) et les fonctions de `schedule.ts`, jamais de calcul en millisecondes (changement d'heure).
- Minuteurs : basés sur des horodatages (`Date.now()`), jamais sur un compteur incrémenté.
- Myrtille `--accent` (#4f3bd9) réservée à l'action principale, une seule par écran ; tout le reste à l'encre `--ink`. Pas de couleur par type de séance. Tokens et briques : `docs/design.md`.

## Pièges
- `package.json` force `glob` 14 et `minimatch` 11.0.10 sous `workbox-build` (failles signalées par `npm audit`) : à retirer quand vite-plugin-pwa embarquera un workbox à jour. `minimatch` 11.0.10 avait moins de deux semaines le 2026-12-07, gardé car il corrige une faille et ne sert qu'au build.
- Les vidéos YouTube ne se lisent pas en `file://` : tester avec `npm run dev` ou `npm run preview`.
- Base Vite relative (`./`) : la même build marche sous `/programme-12-semaines/` sur GitHub Pages et à la racine en local (dev : http://localhost:5173/ ; le contrôle navigateur sert `dist/` à la racine).
- L'état sauvegardé est en version 2 : un état version 1 (ancienne semaine A/B) repart de zéro en gardant réglages et cycle (`parseState`).
- Service worker en mode `prompt` sans interface : une nouvelle version s'active quand l'app est complètement fermée. Ne pas passer en `autoUpdate` (rechargement pendant un minuteur).

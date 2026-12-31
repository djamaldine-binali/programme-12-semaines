# Amélia

Application web (PWA) qui guide un programme sportif de 12 semaines à la maison : une séance par jour (trois renfos, deux courses, deux marches), routines de posture et d'étirements, conseils, repas de la semaine et liste de courses. La progression reste sur le téléphone, sans compte. Seuls les rappels d'eau et les dates de règles passent par un petit serveur Supabase.

Le contenu du programme est dans `src/data/program.json` et fait foi. Le brief complet est dans `docs/brief.md`.

## Installation

Node 20.19 ou plus récent (testé avec Node 24).

```bash
npm install
```

## Lancement

```bash
npm run dev
```

L'app est servie sur http://localhost:5173/

Les vidéos intégrées ne marchent qu'en http(s), pas en ouvrant le fichier directement (`file://`).

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm test` | Tests Vitest (planning, minuteur, dosages, suivi, cohérence du JSON) |
| `npm run build` | Typecheck puis build de production dans `dist/`, avec le service worker |
| `npm run preview` | Sert `dist/` en local pour tester l'installation et le hors ligne |
| `npm run lint` | oxlint |
| `npm run format` | Prettier |

Aucune variable d'environnement.

## Déploiement (GitHub Pages)

Le workflow `.github/workflows/deploy.yml` lance les tests, construit l'app et la publie à chaque push sur `main`.

Une seule fois, activer Pages avec GitHub Actions comme source :

```bash
gh api -X POST repos/<compte>/programme-12-semaines/pages -f build_type=workflow
```

(ou dans le dépôt : Settings, Pages, Source : GitHub Actions). L'app est ensuite en ligne sur `https://<compte>.github.io/programme-12-semaines/`.

Les chemins de la build sont relatifs (`base: './'`) : elle marche aussi sous un autre nom de dépôt ou à la racine d'un autre hébergeur.

## Structure

```
src/
  data/         program.json et ses types
  lib/          logique sans interface : planning, minuteur, sons, stockage, dosages, suivi
  state/        état de l'app (contexte React) relié au stockage local
  components/   briques d'interface : schéma, vidéo, minuteurs, barre d'onglets…
  screens/      un écran par route, sous quatre onglets : Aujourd'hui, Séances, Cuisine, Moi ; les séances en plein écran
docs/           brief et fiches de décision
reference/      version web et PDF d'origine du programme
```

## Données

La progression (date de début, séances faites, ressenti, réglages) est enregistrée dans le `localStorage` du navigateur, sous une seule clé versionnée (`p12`). Elle s'exporte et s'importe en JSON depuis les réglages.

## Rappels d'eau (Supabase)

Les rappels passent par un projet Supabase (`supabase/`). Sans les variables `VITE_PUSH_FUNCTIONS_URL` et `VITE_VAPID_PUBLIC_KEY` (voir `.env.example`), l'app marche sans rappels. Mise en place : `docs/decisions/2026-11-24-rappels-eau.md`.

## Dates de règles (Apple Santé)

Un raccourci iOS lit les jours de règles dans Apple Santé et les envoie au même projet Supabase (fonction `cycle-save`), l'app les relit (fonction `cycle-days`). Les deux demandent le code `CYCLE_TOKEN`, secret des fonctions, que l'on colle aussi dans Moi, Mon cycle. Mise en place et raccourci : `docs/decisions/2026-12-07-cycle-sante.md`.

## Admin de l'appli de révision

Le même projet Supabase sert à l'appli `revisions-s5`. Sa page `admin.html` lit et écrit directement les tables `revision_messages`, `revision_rewards`, `revision_devices`, `reward_uses` et `reward_alerts`, réservées au compte dont `app_metadata` contient `{ "role": "admin" }`. `revision-device` donne à un appareil accepté ses messages et ses récompenses ; `reward-used` envoie une notification quand un ticket est utilisé.

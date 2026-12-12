# Compteur d'eau et rappels

## Contexte
Demande : des rappels pour boire de l'eau au fil de la journée, et un compteur qui sait où elle en est selon ses réponses aux rappels (« je bois maintenant » ou « déjà bu »). L'app n'a pas de serveur : une app web ne peut afficher une notification que si un serveur la pousse (Web Push), même quand elle est fermée.

## Options
- Rappels seulement app ouverte : aucun serveur, mais pas de rappel app fermée.
- Web Push avec un petit serveur Supabase (UE) : vrais rappels, sur iPhone seulement si l'app est installée sur l'écran d'accueil (iOS 16.4 et plus).
- Web Push avec Cloudflare Workers : tâches planifiées sans mise en pause, mais hors de la stack habituelle.

## Choix
- Supabase, région West EU (Paris), offre gratuite : l'utilisateur l'utilisera aussi pour ses sites. Une table `push_subscriptions` (RLS activée, aucun accès public), quatre fonctions (`subscribe`, `unsubscribe`, `water-status`, `send-reminders`), un job `pg_cron` toutes les 15 minutes.
- Révision du 2026-12-07 (rappels adaptatifs) : le serveur connaît l'abonnement du téléphone, son fuseau, et pour le jour en cours seulement la quantité bue, l'objectif et l'heure du dernier verre. Le téléphone les envoie à `water-status` après chaque changement (ajout, annulation, objectif, réponse à une notification) ; chaque envoi écrase le précédent, rien n'est historisé. Le détail des verres reste sur le téléphone, et c'est toujours le service worker qui rédige le rappel à partir d'IndexedDB.
- Rythme : entre 9 h et 21 h dans son fuseau, aucun rappel une fois l'objectif du jour atteint ; sinon, à chaque passage du job, l'écart visé vaut le temps restant jusqu'à 21 h divisé par le nombre de verres de 25 cl restants, borné entre 45 min et 2 h 30. Le rappel part si cet écart s'est écoulé depuis le dernier verre (ou depuis 9 h sans verre ce jour-là) et, à 2 min près pour le retard du job, depuis le dernier rappel. Un téléphone qui n'a jamais envoyé son état (ancienne version de l'app) est rappelé toutes les 2 h 30. Une heure de verre plus de 5 min dans le futur est refusée. Calcul dans `supabase/functions/_shared/reminder.ts`, testé par Vitest. Avant cette révision : heures fixes, de 10 h à 20 h toutes les 2 h, sans rien savoir de ce qu'elle buvait.
- L'eau est stockée en IndexedDB et non dans l'état localStorage, parce que le service worker doit la lire et l'écrire. Elle n'est donc pas dans l'export de la progression.
- Objectif par défaut 2 L par jour (référence EFSA pour une femme, eau des aliments comprise), réglable à 1,5 ou 2,5 L. Le rythme attendu, celui de « vise 1 L à cette heure », va de 8 h à 21 h, alors que les rappels ne partent qu'entre 9 h et 21 h.
- Sur iPhone, les notifications n'ont pas de boutons : toucher le rappel ouvre un écran « Je bois maintenant / C'est déjà fait / Plus tard ». Sur Android, les boutons sont dans la notification.
- Mise en pause des projets gratuits après une semaine sans activité : le job interroge la base, et un workflow GitHub fait une vraie requête chaque jour en plus.

## Mise en place
1. `node scripts/generate-push-secrets.mjs <identifiant du projet>` : écrit les clés VAPID et le secret du job dans `supabase/functions/.env` et `supabase/vault-setup.local` (ignorés par Git), et les deux valeurs publiques dans `.env.local`.
2. Coller le contenu de `supabase/vault-setup.local` dans l'éditeur SQL du tableau de bord.
3. `supabase link <identifiant>`, `supabase secrets set --env-file supabase/functions/.env`, `supabase db push`, puis `supabase functions deploy subscribe unsubscribe water-status send-reminders --no-verify-jwt`.
4. Variables du dépôt GitHub `VITE_PUSH_FUNCTIONS_URL` et `VITE_VAPID_PUBLIC_KEY` (valeurs publiques) pour le build.

## Sources (consultées les 2026-11-23, 2026-11-24 et 2026-12-07)
- Planifier une fonction : https://supabase.com/docs/guides/functions/schedule-functions
- Changer le rythme d'un job existant (`cron.alter_job`) : https://supabase.com/docs/guides/cron/quickstart
- pg_net : https://supabase.com/docs/guides/database/extensions/pg_net
- Secrets des fonctions : https://supabase.com/docs/guides/functions/secrets
- Mise en pause des projets gratuits : https://supabase.com/docs/guides/platform/free-plan-pausing
- Web Push sur iOS : https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- Bibliothèque d'envoi : https://jsr.io/@negrel/webpush (0.5.0)
- EFSA, eau : https://www.efsa.europa.eu/es/press/news/nda100326
- À vérifier au déploiement : la commande `create extension pg_cron` n'apparaît pas dans la doc lue.

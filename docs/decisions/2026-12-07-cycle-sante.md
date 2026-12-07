# Dates de règles depuis Apple Santé

## Contexte

Le cycle doit guider la refonte (repas et séances adaptés selon la phase). Les dates sont notées dans Flo, qui n'a pas d'API publique ; ses conditions interdisent la rétro-ingénierie de l'app. Flo se synchronise avec Apple Santé, mais une app web ne peut pas lire Santé. Un raccourci iOS, lui, peut lire Santé.

## Options

- Bouton « Mes règles ont commencé » seulement : rien ne quitte le téléphone, mais tout est manuel.
- Raccourci qui ouvre l'app avec la date dans le lien : impossible, l'app installée sur l'écran d'accueil a un stockage séparé de Safari et un raccourci ouvre Safari (bug WebKit 181849).
- Raccourci qui copie la date dans le presse-papiers, puis bouton « Importer » dans l'app : rien ne quitte le téléphone, deux gestes par mois.
- Raccourci qui envoie les dates au serveur Supabase déjà en place, l'app les lit à l'ouverture : automatique, mais des données de santé sont stockées sur le serveur.

## Choix

- Le serveur, avec l'accord explicite de l'utilisatrice. On ne stocke que des dates (jours de règles), sans intensité ni symptôme, dans la table `cycle_days` (région UE, RLS, aucun accès public).
- Conservation : 180 jours, la fenêtre de recherche du raccourci. Les jours plus anciens sont supprimés à chaque envoi.
- Deux fonctions protégées par un même code secret `CYCLE_TOKEN` : `cycle-save` (appelée par le raccourci, remplace les jours de sa fenêtre de recherche) et `cycle-days` (appelée par l'app, renvoie aussi l'heure du dernier envoi).
- Le code est collé une fois dans l'app (Réglages, Cycle). Il est gardé hors de l'état sauvegardé pour ne jamais partir dans l'export JSON.
- L'app relit les dates à l'ouverture et au retour au premier plan, au plus une fois par heure. Réglages affiche l'heure du dernier envoi du raccourci : si elle n'avance plus, l'automatisation est en panne.
- L'export JSON de la progression ne contient pas les dates venues de Santé, seulement les débuts notés à la main.
- Le bouton manuel reste, en secours.

## Mise en place

1. Générer le code et l'ajouter aux secrets des fonctions :
   `node -e "console.log('CYCLE_TOKEN=' + require('crypto').randomBytes(32).toString('base64url'))" >> supabase/functions/.env`
2. `supabase secrets set --env-file supabase/functions/.env`, `supabase db push`, puis `supabase functions deploy send-reminders cycle-save cycle-days --no-verify-jwt`.
3. Dans l'app : Réglages, Cycle, coller le code.
4. Sur l'iPhone, créer le raccourci ci-dessous.

## Raccourci sur l'iPhone

Prérequis : dans Flo, la synchronisation avec Apple Santé est activée, et les règles saisies dans Flo apparaissent dans Santé, Suivi du cycle.

Dans l'app Raccourcis, nouveau raccourci « Cycle vers Amélia » :

1. **Rechercher des échantillons de santé** : type Menstruations (le nom peut varier selon la version d'iOS), filtre « Date de début est dans les 180 derniers jours ».
2. **Répéter avec chaque élément** des échantillons, et dedans : **Formater la date** de la date de début de l'élément répété, format personnalisé `yyyy-MM-dd`.
3. **Combiner le texte** des résultats répétés, avec une virgule.
4. **Obtenir le contenu de l'URL** : `https://<identifiant du projet>.supabase.co/functions/v1/cycle-save`, méthode POST, corps de requête JSON avec deux champs texte : `token` (le code) et `days` (le texte combiné).

Le lancer une fois à la main pour autoriser l'accès à Santé, puis vérifier dans l'app (Réglages, Cycle) que la date des dernières règles et l'heure du dernier envoi apparaissent. Pour voir la réponse du serveur pendant ce test, ajouter temporairement l'action **Afficher le résultat**.

Le raccourci contient le code : ne jamais le partager.

Automatisation : onglet Automatisation, « Heure de la journée », chaque jour (par exemple à 21 h), lancer le raccourci, et choisir de l'exécuter sans demander si iOS le propose.

## Sources (consultées le 2026-12-07)

- Conditions de Flo (article 7.2.2) : https://flo.health/terms-of-use
- Flo et Apple Santé (fiche App Store) : https://apps.apple.com/us/app/flo-cycle-period-tracker/id1038369065
- Stockage séparé de l'app installée : https://bugs.webkit.org/show_bug.cgi?id=181849
- Action « Rechercher des échantillons de santé » : https://matthewcassinelli.com/actions/find-health-samples/
- À vérifier sur son téléphone : que Flo écrit bien les jours de règles dans Santé, le nom exact du type dans l'action, l'exécution sans confirmation de l'automatisation et téléphone verrouillé (iOS protège les données Santé quand le téléphone est verrouillé), et si des jours au flux « Aucun » remontent (il faudrait alors un filtre sur le flux dans l'action).

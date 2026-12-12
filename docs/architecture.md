# Refonte Cocon : plan par lots

Maquettes validées : toile « Amélia, maquettes du nouveau design », page « Cocon, refonte ». Chaque lot a sa branche et sa PR, et part en production seul.

## Lot 1 : identité et navigation (`refonte-cocon`)

Aucune nouvelle fonctionnalité : on réorganise et on restyle l'existant.

1. [x] Système Cocon : fond lilas #F3F0F7 (30 %), feuilles blanches #FFFFFF (60 %), myrtille #4F3BD9 réservée à l'action principale de chaque écran (10 %), encre #221B33, texte secondaire #6E6680 ; Fraunces pour les titres, Instrument Sans pour le texte ; mode sombre conservé.
2. [x] Briques natives : feuille qui monte du bas, liste à filets bord à bord, bouton principal, contrôle segmenté, barre d'onglets pleine, transitions d'écran (poussée à droite, feuille vers le haut), retour au toucher, `prefers-reduced-motion` respecté.
3. [x] Navigation à 4 onglets, une seule place par contenu : Aujourd'hui, Séances, Cuisine, Moi. L'onglet Conseils disparaît : chaque conseil va dans l'écran où il sert.
4. [x] Aujourd'hui : séance du jour (un seul bouton), eau, repas du jour, une ligne sur le cycle quand une phase est connue. Plus de liste de la semaine ni d'« autre séance ».
5. [x] Séances : la semaine (toucher un jour ouvre sa séance), le chemin des 12 semaines, la bibliothèque d'exercices.
6. [x] Écrans de séance (renfo, course, fractionné, marche, routines) au style Cocon : schéma en haut, feuille en bas avec l'action, repos en anneau.
7. [x] Cuisine : repas de la semaine, recettes, courses et placard actuels, au style Cocon.
8. [x] Moi : cycle, bilan de la semaine, suivi des séances, rappels d'eau, réglages.

## Lot 2 : eau animée et rappels adaptatifs (`eau-adaptative`)

1. [x] Verres qui se touchent : toucher un verre vide note un verre de 25 cl (le suivant se remplit) ; un verre plein ne fait rien, on annule avec « Annuler le dernier ». Les boutons verre et gourde restent.
2. [x] Animation à chaque ajout : l'eau monte dans le verre avec un léger rebond et « +25 cl » (ou « +50 cl ») s'élève puis s'efface. Sans animation si `prefers-reduced-motion`.
3. [x] Le téléphone envoie au serveur, après chaque changement (ajout, annulation, objectif, y compris depuis une notification), la quantité bue du jour, le jour, l'objectif et l'heure du dernier verre, pour son abonnement aux rappels. Nouvelle fonction `water-status`, validation Zod, seulement pour un abonnement existant. Colonnes ajoutées à `push_subscriptions`, écrasées chaque jour.
4. [x] `send-reminders` appelé toutes les 15 minutes. Pour chaque abonnement, dans son fuseau, entre 9 h et 21 h : rien si l'objectif du jour est atteint ; sinon, à l'instant du calcul, l'écart visé vaut le temps restant jusqu'à 21 h divisé par le nombre de verres de 25 cl restants, borné entre 45 min et 2 h 30 ; rappel si cet écart s'est écoulé depuis le dernier verre (ou depuis 9 h sans verre ce jour-là) et, à 2 min près, depuis le dernier rappel. Un téléphone qui n'a jamais envoyé son état est rappelé toutes les 2 h 30. Le texte reste rédigé par le téléphone.
5. [x] Moi, ligne Eau, et l'écran Eau : « Rappels selon ce que tu bois, de 9 h à 21 h ». Fiche de décision des rappels mise à jour (le serveur connaît désormais la quantité du jour).

## Lot 3 : programme sur 7 jours sans élastique (`programme-7-jours`)

1. Semaine de 7 jours actifs : renfo bas du corps, course, renfo haut du corps et dos, marche et mobilité, circuit corps entier, course facile, marche longue et étirements.
2. Exercices du dos sans élastique : rowing avec sac à dos lesté, Y-T-W et superman au sol, en plus des pompes inclinées et dips sur chaise.
3. Schéma et vidéo vérifiée pour chaque nouvel exercice. Doses de débutante.

## Lot 4 : cuisine en deux modes (`cuisine-panier`)

1. Propositions matin, midi, soir ; choix par jour ou pour la semaine, ou à partir des aliments qu'elle a.
2. Panier chiffré avec les prix du Leclerc Drive choisi (relevés à la main, datés), total en direct.
3. Liste pour le drive : un lien de recherche par produit, case « ajouté ».
4. Une vidéo par recette, lue dans l'app.
5. Portions calculées en coulisse selon le type de jour (séance ou jour léger) et une collation de plus dans les 10 jours avant les règles. Aucun chiffre affiché, et les cibles ne sont pas versionnées.

## Lot 5 : le cycle dans le programme (`cycle-phases`)

1. Phase estimée à partir des débuts de règles.
2. Ajustements : collation en phase lutéale (avec le lot 4), séance plus douce proposée pendant les règles si elle le souhaite.

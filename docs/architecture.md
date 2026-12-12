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

Demandé le 2026-12-13 pour repartir de zéro le lundi 14 décembre. Doses de débutante : on part des doses actuelles des séances A et B. Les semaines 4 et 8 restent allégées (2 séries ou 2 tours, course identique à la semaine d'avant).

1. [x] Semaine type dans `program.json` :
   - lundi `renfo_bas` : Renfo bas du corps (fessiers et cuisses, 25 à 35 min)
   - mardi `course` : la progression actuelle (`tuesday_runs`)
   - mercredi `renfo_haut` : Renfo haut du corps et dos (dos, bras, gainage, 20 à 30 min)
   - jeudi `marche_mobilite` : Marche et mobilité (marche rapide puis routine posture de 10 min, comme l'actuel `marche_posture`)
   - vendredi `circuit` : Circuit corps entier (20 à 30 min)
   - samedi `course_facile` : Course facile, l'étape de course de la semaine précédente (semaine 1 : celle de la semaine 1), sans proposition de refaire ou reculer une étape
   - dimanche `marche_longue` : Marche longue de 30 min puis étirements
   Le fractionné disparaît (activité, `saturday_intervals`, écran, textes). Plus de `renfo_A_ou_B` ni de remplacement du samedi en semaine allégée.
2. [x] Séances (doses mois 1 / 2 / 3) :
   - `bas` : squat_chaise 2×10, 3×12, puis squat 3×12 ; pont 2×12, 3×15, puis pont_chaise 3×12 ; fentes 2×8, 3×10, 3×12 / jambe ; abduction 2×12, 3×15, 3×20 / côté ; kickback 2×12, 3×15, 3×20 / côté ; chaise_mur 2×20–30 s, 3×30–40 s, 3×45–60 s.
   - `haut` : pompes_chaise 2×6–10, 3×10–12, puis pompes_genoux 3×5–8 ; rowing_sac 2×10, 3×12, 3×15 ; dips 2×5–8, 3×8, 3×10 ; ytw 2×5, 3×6, 3×8 (chaque lettre) ; superman 2×8, 3×10, 3×12 ; planche 2×15–20 s, 3×20–30 s, 3×30–45 s.
   - `circuit` (une série de chaque exercice à la suite, puis repos, et on recommence ; 2 tours au mois 1, 3 ensuite) : squat_chaise 10, 12, puis squat 12 ; pompes_chaise 8, 10, puis pompes_genoux 6 ; pont 12, 15, puis pont_chaise 12 ; rowing_sac 10, 12, 15 ; dead_bug 8, 10, 12 / côté ; gainage_lat 10–20 s genoux au sol, 20–30 s, 30–40 s / côté.
3. [x] Trois exercices nouveaux, sans élastique, avec schéma SVG dans le style des autres et vidéo YouTube vérifiée (titre et chaîne lus, le mouvement montré est bien celui-là) :
   - `rowing_sac`, « Rowing avec sac à dos » : sac à dos chargé (livres, bouteilles), tenu par les bretelles ; buste penché, dos plat, genoux fléchis ; on tire le sac vers le ventre en serrant les omoplates.
   - `ytw`, « Y-T-W au sol » : sur le ventre, front posé ; bras en Y, puis en T, puis en W, on décolle les bras en serrant les omoplates.
   - `superman`, « Superman » : sur le ventre, bras devant ; on décolle bras et jambes 2 s, regard vers le sol.
   Ajouter « un sac à dos (avec des livres ou des bouteilles d'eau) » au matériel.
4. [x] Code : types de séance (`renfo_bas`, `renfo_haut`, `circuit`, `course`, `course_facile`, `marche_longue`, `posture`, `etirements`), planning, écran de séance pour toute séance de `program.sessions` (routes `/seance/bas`, `/seance/haut`, `/seance/circuit`), mode circuit (tour par tour, compteur « Tour 1 sur 2 »), course facile (`/course/facile`), semaine complète = 3 renfos et 2 courses, écrans Aujourd'hui et Séances, bibliothèque.
5. [x] Repartir de zéro : état version 2. Un état version 1 (téléphone ou fichier importé) garde réglages et cycle, et repart sans date de début, séances, bilans ni décalage de course ; l'eau (IndexedDB) et le code du raccourci Santé ne bougent pas. L'app montre alors l'écran de départ, qui propose le lundi qui vient.
6. [x] Fiche `docs/decisions/2026-12-13-programme-7-jours.md` ; brief et CLAUDE.md mis à jour là où ils décrivent l'ancienne semaine.

## Lot 4 : cuisine en deux modes (`cuisine-panier`)

1. Propositions matin, midi, soir ; choix par jour ou pour la semaine, ou à partir des aliments qu'elle a.
2. Panier chiffré avec les prix du Leclerc Drive de Cabriès, Plan de Campagne (relevés à la main, datés), total en direct.
3. Liste pour le drive : un lien de recherche par produit, case « ajouté ».
4. Une vidéo par recette, lue dans l'app.
5. Portions calculées en coulisse selon le type de jour (séance ou jour léger) et une collation de plus dans les 10 jours avant les règles. Aucun chiffre affiché, et les cibles ne sont pas versionnées.

## Lot 5 : le cycle dans le programme (`cycle-phases`)

1. Phase estimée à partir des débuts de règles.
2. Ajustements : collation en phase lutéale (avec le lot 4), séance plus douce proposée pendant les règles si elle le souhaite.

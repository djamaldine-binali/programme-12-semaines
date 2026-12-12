# Design Cocon : lot 1 (`refonte-cocon`)

Maquette de référence pour restyler et réorganiser tous les écrans existants. Aucune nouvelle fonctionnalité : chaque écran garde ses données et ses actions, seuls la mise en page, la navigation et le style changent.

Principe : une app native, pas une page. Un fond lilas (30 %) porte le titre de l'écran en grand ; une feuille blanche (60 %) monte du bas et porte le contenu, en listes à filets bord à bord, sans cartes bordées empilées. La myrtille (10 %) n'habille qu'une chose par écran : l'action principale. Tout le reste est à l'encre.

## Révision 1 (après la première livraison du lot 1)

Retour de l'utilisatrice : « la police et les endroits où on clique sur du texte font cheap, ça doit ressembler à une vraie app ». Cette section remplace les règles concernées plus bas (polices, échelle des titres, bouton texte, lien d'en-tête de section, Précédent / Passer, pause du repos) ; en cas de conflit, elle fait foi.

### R1. Police de la plateforme

- Plus de police téléchargée : `@fontsource-variable/fraunces` et `@fontsource-variable/instrument-sans` sont retirées, avec leurs imports et leur précache. L'app prend SF Pro sur iPhone et Mac, Segoe UI sur Windows, Roboto sur Android.
- `--font-text: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`.
- `--font-title: var(--font-text)` : titres dans la même famille, graisse 700, `letter-spacing: -0.02em`.
- `--font-numbers: ui-rounded, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` avec `font-variant-numeric: tabular-nums` pour les gros chiffres : minuteur du guidage, anneau, quantité d'eau d'Aujourd'hui, total des courses, pastilles des étapes de recette.
- Échelle des titres, qui remplace la colonne Fraunces du tableau 1 :

| Rôle                                     | Taille / interligne                               | Graisse |
| ---------------------------------------- | ------------------------------------------------- | ------- |
| Grand titre d'onglet (`h1`)              | 2.125rem (34 px) / 1.1                            | 700     |
| Titre d'écran enfant et de séance (`h1`) | 1.75rem / 1.15                                    | 700     |
| Titre de la séance du jour (`h2`)        | 1.75rem / 1.15                                    | 700     |
| Titre de section (`h2`)                  | 1.25rem / 1.25                                    | 700     |
| Sous-titre (`h3`)                        | 1.0625rem / 1.3                                   | 700     |
| Chiffres du minuteur (panneau)           | `clamp(5.5rem, 30vw, 9rem)` / 1, `--font-numbers` | 700     |
| Chiffres de l'anneau                     | 2.875rem / 1.1, `--font-numbers`                  | 700     |

### R2. Plus aucun texte nu cliquable

Le bouton texte (`.textButton`) et le lien texte d'en-tête de section disparaissent. Tout ce qui se touche a une forme :

| Ce que fait l'élément        | Forme                                                                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Ouvre un autre écran         | Ligne de liste avec chevron (2.4)                                                                                                   |
| Action secondaire            | Bouton tonal : fond `--fill`, texte `--ink`, sans contour ; en pleine largeur (52 px) ou en capsule de 36 px minimum avec une icône |
| Action destructive           | Bouton tonal, texte `--danger` (« Oublier le code », « Tout remettre à zéro »)                                                      |
| Pause du repos               | Bouton rond tonal de 52 px, icône `Pause` / `Play`, `aria-label` « Mettre en pause » / « Reprendre »                                |
| Précédent / Passer (séances) | Deux capsules tonales côte à côte, icône `ChevronLeft` / `ChevronRight`                                                             |
| Action d'en-tête de section  | Capsule tonale avec chevron (« Toute la semaine › »)                                                                                |

- Capsule : `min-height: 36px; padding: 0 14px; gap: 4px; border-radius: var(--radius-pill)`, 0.9375rem 600, icône 18 px ; sa zone de toucher est portée à 44 px par une marge invisible quand elle est seule sur sa ligne. Sur le lilas, le fond tonal devient `--surface`.
- Concernés : `StepLayout` (Précédent, Passer), `RestTimer` (pause), `WaterTracker` (« Annuler le dernier » en capsule avec `Undo2`), `WaterReminder` (« Plus tard » en bouton tonal pleine largeur), `VideoFacade` (« Voir sur YouTube » en capsule avec `ExternalLink`), `CycleSettings` (« Annuler : … » en tonal, « Oublier le code du raccourci » en tonal danger), `Settings` (« Tester le signal » en capsule avec `Volume2`), en-tête « Au menu » d'Aujourd'hui.
- Les liens dans un paragraphe restent possibles mais l'app n'en a plus.

### R3. Aujourd'hui sans « Objectif et rappels »

Le lien vers `/eau` sous le compteur d'eau disparaît : il fait doublon avec la ligne Eau de Moi.

## 1. Tokens (`src/index.css`)

Remplacent le bloc `:root` actuel. Les noms existants sont gardés quand le rôle est le même. Les anciens `--coral*`, `--sun*`, `--blue*`, `--violet`, `--sand`, `--water*` disparaissent : `--coral-strong` sur une action principale devient `--accent`, partout ailleurs `--ink` ; les aplats de couleur (`--coral-soft`, `--sand`, `--blue-soft`, `--sun-soft`) deviennent `--fill` ; `--water` (anneau de focus) devient `--focus`.

```css
:root {
  color-scheme: light dark;

  /* Surfaces : fond lilas, feuilles blanches */
  --bg: light-dark(#f3f0f7, #16111f);
  --surface: light-dark(#ffffff, #221a2e);
  /* Aplat posé sur une feuille : bouton secondaire, piste du contrôle segmenté, vignettes, bloc de note. */
  --fill: light-dark(#f3f0f7, #2e2540);
  /* Les schémas ont des traits sombres : fond clair dans les deux thèmes. */
  --pic: #faf8fc;

  --ink: light-dark(#221b33, #f3f0f7);
  --ink-soft: light-dark(#4c445c, #d4cedd);
  --mute: light-dark(#6e6680, #ada5ba);

  /* Décoratifs : un texte dit toujours la même chose à côté. */
  --line: light-dark(#eeeaf3, #382f47);
  --track: light-dark(#dcd6e5, #3f3650);
  /* Bord des champs, cercle des radios, interrupteur éteint : 3:1 minimum. */
  --control: #8e86a0;

  /* L'action principale, une par écran. */
  --accent: light-dark(#4f3bd9, #a397ff);
  --accent-hover: light-dark(#3f2db8, #b5abff);
  --on-accent: light-dark(#ffffff, #16111f);
  --focus: var(--accent);

  --danger: light-dark(#b42318, #ff9c8f);
  --on-danger: light-dark(#ffffff, #16111f);

  --otter: #6b6461;
  --otter-bib: #f7f3ee;
  --muzzle: #cbb59e;
  --muzzle-dark: #a8876d;

  --font-title: 'Fraunces Variable', Georgia, serif;
  --font-text: 'Instrument Sans Variable', system-ui, sans-serif;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --gutter: 20px;
  --content-max: 36rem;
  --tabbar-height: 56px;
  --target: 44px;

  --radius-small: 14px;
  --radius: 20px;
  --radius-sheet: 30px;
  --radius-pill: 999px;

  --shadow-dialog: 0 -8px 40px rgb(34 27 51 / 18%);

  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --duration-press: 120ms;
  --duration-fade: 200ms;
  --duration-push: 320ms;
  --duration-sheet: 400ms;
}

@media (width < 360px) {
  :root {
    --gutter: 16px;
  }
}
```

En sombre, la myrtille #4F3BD9 passe en #A397FF avec un texte foncé : la myrtille d'origine sur fond quasi noir fait un trou lourd et sa variante claire reste reconnaissable. `data-theme` continue de forcer le thème comme aujourd'hui.

Le manifeste PWA (`background_color`, `theme_color` dans `vite.config.ts`) et les balises `theme-color` d'`index.html` passent à `#f3f0f7` (clair) et `#16111f` (sombre).

### Contrastes

Calculés avec `node ~/.claude/outils/contrastes.ts` (texte / fond). Texte ≥ 4,5:1, interface ≥ 3:1.

| Paire                                                    | Clair             | Sombre            |
| -------------------------------------------------------- | ----------------- | ----------------- |
| `--ink` / `--bg`                                         | 14,63:1           | 16,41:1           |
| `--ink` / `--surface`                                    | 16,50:1           | 14,83:1           |
| `--ink` / `--fill`                                       | 14,63:1           | 12,79:1           |
| `--ink-soft` / `--surface`                               | 9,17:1            | 10,89:1           |
| `--ink-soft` / `--bg`                                    | 8,13:1            | 12,05:1           |
| `--mute` / `--surface`                                   | 5,41:1            | 7,06:1            |
| `--mute` / `--bg` et `--fill`                            | 4,80:1            | 7,81:1 et 6,09:1  |
| `--mute` / `--line` (texte sur ligne pressée)            | 4,56:1            | non utilisé       |
| `--on-accent` / `--accent`                               | 7,09:1            | 7,43:1            |
| `--on-accent` / `--accent-hover`                         | 9,21:1            | 9,02:1            |
| `--accent` (focus) / `--surface`                         | 7,09:1            | 6,71:1            |
| `--accent` (focus) / `--bg`                              | 6,28:1            | 7,43:1            |
| `--surface` / `--ink` (segment choisi, panneau d'effort) | 16,50:1           | 14,83:1           |
| `--danger` / `--surface`                                 | 6,57:1            | 8,28:1            |
| `--danger` / `--fill`                                    | 5,82:1            | 7,15:1            |
| `--on-danger` / `--danger`                               | 6,57:1            | 9,17:1            |
| `--control` / `--surface` (interface)                    | 3,46:1            | 4,83:1            |
| `--control` / `--bg` (interface)                         | 3,06:1            | 5,35:1            |
| `--ink` / `--pic` (schémas)                              | 15,63:1           | 15,63:1           |
| `--pic` / `--surface` (cadre du schéma)                  | sans objet        | 15,85:1           |
| `--track` / `--surface`                                  | 1,41:1, décoratif | 1,47:1, décoratif |

`--track` et `--line` ne portent jamais seuls une information : la barre des 12 semaines, les séries et les verres ont toujours leur texte (« Semaine 2 sur 12 », « Série 1 sur 3 », « 0,75 L sur 2 L »).

### Polices

- Fraunces (titres) et Instrument Sans (texte), licence SIL OFL 1.1, auto-hébergées par npm : `@fontsource-variable/fraunces@5.3.0` et `@fontsource-variable/instrument-sans@5.3.0` (publiées le 19/07/2026, OFL-1.1 vérifié sur npm). Retirer `@fontsource-variable/archivo` et `@fontsource-variable/inter`.
- `main.tsx` : `import '@fontsource-variable/fraunces/opsz.css'` (axes graisse et taille optique : les grands titres s'affinent seuls, 67 Ko en latin) et `import '@fontsource-variable/instrument-sans'`.
- Le précache du service worker prend déjà `assets/*-latin-*.woff2` (`vite.config.ts`) : les fichiers `latin` de Fraunces (opsz) et d'Instrument Sans y entrent sans changement.

Échelle (rem sur 16 px). Jamais de capitales ni d'italique ; Fraunces toujours en 600 ; `font-variant-numeric: tabular-nums` pour les durées, prix et litres.

| Rôle                                     | Police          | Taille / interligne                        | Graisse         | Couleur                  |
| ---------------------------------------- | --------------- | ------------------------------------------ | --------------- | ------------------------ |
| Grand titre d'onglet (`h1`)              | Fraunces        | 2.25rem / 1.05, `letter-spacing: -0.015em` | 600             | `--ink`                  |
| Titre d'écran enfant et de séance (`h1`) | Fraunces        | 1.875rem / 1.1, `-0.01em`                  | 600             | `--ink`                  |
| Titre de la séance du jour (`h2`)        | Fraunces        | 1.875rem / 1.1                             | 600             | `--ink`                  |
| Titre de section (`h2`)                  | Fraunces        | 1.375rem / 1.2                             | 600             | `--ink`                  |
| Sous-titre (`h3`)                        | Fraunces        | 1.125rem / 1.25                            | 600             | `--ink`                  |
| Texte                                    | Instrument Sans | 1rem / 1.45                                | 400             | `--ink` ou `--ink-soft`  |
| Ligne de liste                           | Instrument Sans | 1rem / 1.3                                 | 600             | `--ink`                  |
| Étiquette (« Ta séance du jour »)        | Instrument Sans | 0.9375rem / 1.3                            | 600             | `--mute`                 |
| Aide, détail de ligne                    | Instrument Sans | 0.875rem / 1.4                             | 400             | `--mute`                 |
| Petite étiquette (créneau de repas)      | Instrument Sans | 0.8125rem / 1.3                            | 600             | `--mute`                 |
| Bouton                                   | Instrument Sans | 1.0625rem / 1                              | 600             | selon le bouton          |
| Onglet                                   | Instrument Sans | 0.75rem / 1                                | 600 (700 actif) | `--mute` (`--ink` actif) |
| Chiffres du minuteur (panneau)           | Fraunces        | `clamp(5.5rem, 30vw, 9rem)` / 1            | 600             | selon le panneau         |
| Chiffres de l'anneau                     | Fraunces        | 2.875rem / 1.1                             | 600             | `--ink`                  |

### Espacements et points de rupture

- Marge latérale `--gutter` : 20 px, 16 px sous 360 px. Entre deux sections d'une feuille : un filet avec 24 px au-dessus et en dessous. Entre un titre de section et sa liste : 8 px.
- Mobile d'abord, testé de 320 px à grand écran. À partir de 600 px : le contenu (en-tête et feuille) tient dans une colonne de `--content-max` (36rem) centrée, le lilas remplit le reste ; la barre d'onglets garde toute la largeur avec ses 4 onglets centrés sur 36rem. Pas d'autre point de rupture : c'est une app de téléphone.
- Cibles : 44 px minimum dans les deux sens (`--target`), y compris les jours de la semaine dans Cuisine (voir 2.6).

## 2. Briques communes

Un seul module partagé, par exemple `src/components/cocon.module.css`, plus les composants `ScreenHeader` et `TabBar`. Les classes globales `.card` et les variantes `buttons.renfo|course|recup` disparaissent.

### 2.1 Écran à onglet : en-tête + feuille

```
┌──────────────────────────────┐  fond --bg (lilas)
│ Lundi 7 décembre             │  étiquette
│ Bonjour Amélia        (loutre)│  h1 grand titre
│ Semaine 2 sur 12              │  texte --mute
│╭────────────────────────────╮│  feuille --surface, coins 30 px en haut
││ contenu                    ││
││ ────────────────────────── ││  filet --line
││ contenu                    ││
│╰ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─╯│  la feuille descend jusqu'en bas, même si le contenu est court
├──────────────────────────────┤
│ Aujourd'hui Séances Cuisine Moi │  barre d'onglets
└──────────────────────────────┘
```

- `main` : `min-height: 100dvh; display: flex; flex-direction: column`. Plus de `BrandBar` (la loutre vit dans l'en-tête d'Aujourd'hui, les réglages dans Moi).
- En-tête : `padding: calc(env(safe-area-inset-top) + 20px) var(--gutter) 24px`. Pas de barre fixe en haut : le grand titre défile avec le contenu, comme sur iOS.
- Feuille : `flex: 1; background: var(--surface); border-radius: var(--radius-sheet) var(--radius-sheet) 0 0; padding: 24px var(--gutter) calc(var(--tabbar-height) + env(safe-area-inset-bottom) + 32px)`. Pas de bordure ni d'ombre : le contraste lilas / blanc suffit. À partir de 600 px, en-tête et feuille prennent `max-width: var(--content-max); margin-inline: auto; width: 100%`.
- Section de feuille : `h2` puis contenu, séparée de la suivante par un filet `border-top: 1px solid var(--line); margin-top: 24px; padding-top: 24px`. Une ligne d'en-tête de section peut porter un lien texte à droite (`display: flex; justify-content: space-between; align-items: baseline`).

### 2.2 Écran enfant (poussé depuis un onglet)

Même structure ; l'en-tête commence par un bouton retour rond.

- Bouton retour : lien `href` vers le parent (comme aujourd'hui), 44 × 44, `border-radius: 50%`, fond `--surface` sur le lilas, icône `ChevronLeft` 22 px `--ink`, `margin-left: -8px`, `aria-label="Retour à Séances"` (nom du parent). 16 px sous le bouton, puis le titre `h1` d'écran enfant (1.875rem).
- La barre d'onglets reste visible et l'onglet parent reste actif.

### 2.3 Écran de séance (plein écran, sans onglets)

```
┌──────────────────────────────┐ fond --bg
│(✕) Renfo bas du corps 2 sur 6│ barre de séance
│ ▬▬ ▬▬ ▬▬ ▬▬ ▬▬ ▬▬            │ segments, un par exercice
│                              │
│       ┌────────────────┐     │ schéma sur --pic, coins 20
│       │    schéma      │     │
│       └────────────────┘     │
│╭────────────────────────────╮│ feuille
││ Squat sur chaise           ││ h1
││ 2 × 10                     ││ dose
││ consigne…                  ││
││ [ vidéo 16:9 ]             ││
│├────────────────────────────┤│ barre d'action collante, filet au-dessus
││ Série 1 sur 2      ▬▬ ▬▬   ││
││ (      Série faite       ) ││ bouton principal
││ ‹ Précédent      Passer ›  ││ boutons texte
│╰────────────────────────────╯│
└──────────────────────────────┘
```

- Barre de séance : `padding: calc(env(safe-area-inset-top) + 8px) 8px 8px` ; grille trois colonnes `44px 1fr auto`. Quitter : 44 × 44 rond, fond `--surface`, icône `X` 22 px. Titre centré 1rem 600. Progression à droite, 0.9375rem `--mute`, `padding-right: 12px`.
- Segments (renfo et routines) : grille `repeat(n, 1fr)`, `gap: 5px`, `padding: 4px var(--gutter) 0`, hauteur 5 px, rayon 3 px ; faits et en cours `--ink`, à venir `--track`. `aria-hidden` : la progression écrite reste dans la barre.
- Zone du schéma : `flex: 1; min-height: 180px; display: grid; place-items: center; padding: 16px var(--gutter)`. Cadre `--pic`, rayon `--radius`, hauteur `clamp(160px, 28vh, 240px)`.
- Feuille de séance : mêmes coins que 2.1, `padding: 24px var(--gutter) 0`.
- Barre d'action collante : `position: sticky; bottom: 0; margin-inline: calc(var(--gutter) * -1); padding: 12px var(--gutter) calc(env(safe-area-inset-bottom) + 12px); background: var(--surface); border-top: 1px solid var(--line)`. Le bouton principal y est toujours sous le pouce, même quand la vidéo allonge la feuille.

### 2.4 Liste à filets

La brique de base pour tout ce qui était une pile de cartes.

- `ul` sans puces ni marge. Lignes séparées par `li + li { border-top: 1px solid var(--line) }`, rien avant la première ni après la dernière. Les filets vont d'un bord à l'autre du contenu de la feuille (largeur de la feuille moins la marge).
- Ligne non cliquable : `padding: 12px 0`, texte 1rem.
- Ligne cliquable : le `<a>` (ou `<button>`) occupe toute la ligne. `display: flex; align-items: center; gap: 14px; min-height: 56px; padding: 10px 12px; margin-inline: -12px; border-radius: 16px; color: inherit; text-decoration: none`. Contenu : vignette éventuelle, bloc texte (`flex: 1`, titre 1rem 600 `--ink`, détail 0.875rem `--mute` en dessous), valeur à droite éventuelle (0.9375rem `--ink-soft`, `tabular-nums`, `white-space: nowrap`), chevron `ChevronRight` 18 px `--control` `aria-hidden`.
- Vignette : 48 × 48 (56 × 56 pour les repas d'Aujourd'hui), rayon 16, fond `--fill`, contenu centré (durée en 0.8125rem 600 `--ink-soft`, ou schéma miniature sur `--pic`).
- Ligne mise en avant (le jour d'aujourd'hui dans la semaine) : fond `--fill` au repos.
- États : survol (seulement `@media (hover: hover)`) et appui `:active` → fond `--fill` (ou `--line` si la ligne est déjà sur `--fill`) ; focus → anneau de 2.10 ; « fait » → icône `Check` 20 px `--ink` + « Fait » 0.875rem 600 `--ink` à la place du chevron.

### 2.5 Boutons

| Bouton       | Forme                                                                                           | Couleurs                                                                                  | Usage                                                            |
| ------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Principal    | hauteur 56, `border-radius: var(--radius-pill)`, pleine largeur dans une feuille, 1.0625rem 600 | fond `--accent`, texte `--on-accent` ; survol `--accent-hover`                            | Une seule fois par écran (liste en 4)                            |
| Secondaire   | hauteur 52, pilule, `padding: 0 24px`, 1rem 600                                                 | fond `--fill` sur feuille, `--surface` sur lilas ; texte `--ink` ; survol : fond `--line` | Tout autre bouton d'action                                       |
| Texte        | `min-height: 44px`, sans fond, 0.9375rem 600                                                    | `--ink-soft` ; souligné au survol                                                         | « Passer », « Précédent », « Annuler le dernier », « Plus tard » |
| Danger       | comme le secondaire                                                                             | fond `--danger`, texte `--on-danger`                                                      | Seulement le bouton de confirmation d'un dialogue destructif     |
| Danger léger | comme le secondaire                                                                             | fond `--fill`, texte `--danger`                                                           | « Tout remettre à zéro » (ouvre le dialogue)                     |

- Appui : `transform: scale(0.97)` en `--duration-press`, seulement sous `prefers-reduced-motion: no-preference` ; sinon `opacity: 0.85`.
- Désactivé : fond `--fill`, texte `--mute`, `cursor: not-allowed`, pas d'effet d'appui. Le bouton principal désactivé garde sa place (pas de saut de mise en page).
- Icône dans un bouton : 20 px, `gap: 8px`.
- Liens dans un texte : `--ink`, soulignés, `text-underline-offset: 3px`, 600. Plus aucun lien coloré.

### 2.6 Contrôle segmenté

Pour tout choix exclusif court : portions, mois, thème, durée de repos, objectif d'eau, ressenti, jour de la semaine dans Cuisine.

- Piste : `display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); padding: 4px; border-radius: var(--radius-pill)` ; fond `--fill` sur une feuille, `--surface` sur le lilas.
- Segment : hauteur 44, pilule, 0.9375rem 600, `--ink`, centré. Choisi : fond `--ink`, texte `--surface`. Le choix se voit par un aplat plein (16,5:1), pas par une ombre légère.
- Sémantique : `ChoiceGroup` reste un `fieldset` de radios. Les `input` passent en `.visually-hidden`, le `label` devient le segment ; le focus se dessine sur le label avec `label:has(:focus-visible)`. La `legend` reste visible, en étiquette (0.9375rem 600 `--mute`, 8 px dessous). Les ressentis de fin de séance gardent leurs `button aria-pressed`, avec le même style.
- Jours de la semaine (Cuisine) : même piste, 7 segments de hauteur 52 ; la piste déborde de la marge (`margin-inline: calc(var(--gutter) * -1 + 2px)`) pour que chaque jour fasse au moins 44 px de large dès 320 px. Le jour d'aujourd'hui porte un point de 5 px `currentColor` sous l'abréviation (le texte « aujourd'hui » reste en `visually-hidden`).
- Variante empilée (questions du bilan, réponses longues) : liste à filets de radios. Ligne `min-height: 52px`, cercle 22 px à gauche (`appearance: none; border: 2px solid var(--control); border-radius: 50%`), coché : bord `--ink` et point intérieur 10 px `--ink` ; libellé 1rem. Toute la ligne est le `label`.

### 2.7 Champs et interrupteurs

- Champ (date, code du raccourci) : hauteur 52, `padding: 0 16px`, rayon `--radius-small`, fond `--surface`, `border: 1.5px solid var(--control)`. Label au-dessus en 0.9375rem 600 `--ink`, aide en dessous en 0.875rem `--mute`.
- Erreur : `aria-invalid="true"` → bord `--danger` ; message en dessous, 0.875rem 600 `--danger`, préfixé d'une icône `CircleAlert` 16 px. Les erreurs de formulaire ou de serveur gardent `role="alert"`.
- Interrupteur (Sons, Vibrations) : la case reste un `input type="checkbox"` avec `role="switch"`, `appearance: none`, 52 × 32, pilule. Éteint : fond `--control`, pastille blanche 26 px à gauche. Allumé : fond `--ink`, pastille `--surface` à droite. Le libellé à gauche, toute la ligne (56 px) est le `label`, en liste à filets. Glissement de la pastille en `transform` 200 ms, seulement sans réduction de mouvement.

### 2.8 Barre d'onglets

- `nav aria-label="Navigation principale"`, `position: fixed; inset: auto 0 0; z-index: 10; background: var(--surface); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom)`. Pleine largeur, pas flottante, pas d'ombre.
- Grille `repeat(4, minmax(0, 1fr))`, `max-width: var(--content-max); margin-inline: auto`.
- Onglet : lien plein (`min-height: var(--tabbar-height)`), icône 24 px au-dessus du libellé (`gap: 2px`), 0.75rem 600, `--mute`, `stroke-width: 1.8`. Actif (`aria-current="page"`) : `--ink`, libellé 700, `stroke-width: 2.4`. Pas d'encoche ni de couleur : l'onglet actif se lit par l'encre et l'épaisseur.
- Icônes `lucide-react` (déjà installé, toutes présentes en 1.69.0) : `Sun`, `CalendarDays`, `CookingPot`, `CircleUserRound`.

### 2.9 Dialogue de confirmation (`ConfirmDialog`)

Feuille qui monte du bas, comme sur un téléphone.

- `<dialog>` ouvert avec `showModal()` (déjà le cas), sans `role` ni piège à focus ajouté. `dialog:modal { margin: auto 0 0; width: 100%; max-width: 100%; border: 0; border-radius: var(--radius-sheet) var(--radius-sheet) 0 0; padding: 24px var(--gutter) calc(env(safe-area-inset-bottom) + 20px); background: var(--surface); color: var(--ink); box-shadow: var(--shadow-dialog); overscroll-behavior: contain }`.
- `::backdrop { background: rgb(22 17 31 / 45%); overflow: hidden; overscroll-behavior: contain }`.
- À partir de 600 px : `margin: auto; max-width: 26rem; border-radius: var(--radius-sheet)`.
- Contenu : titre `h2` Fraunces 1.375rem, message `--ink-soft`, puis deux boutons pleine largeur l'un sous l'autre (`gap: 8px`) : confirmation en **danger** (« Effacer », « Remplacer », « Quitter »), puis annulation en secondaire, qui garde `autoFocus`.
- Entrée : animation `sheet-up` (2.11) sur `dialog[open]`.

### 2.10 Focus

`:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px }`, avec le rayon de l'élément. Sur un bouton principal, l'anneau myrtille est séparé du bouton par les 2 px de fond. Les titres qui reçoivent le focus au changement d'écran (`tabIndex=-1`) n'affichent pas d'anneau : `h1:focus:not(:focus-visible) { outline: none }`.

### 2.11 Mouvements et transitions

Uniquement `transform` et `opacity`. Tout le mouvement s'active dans `@media (prefers-reduced-motion: no-preference)` ; sans cette préférence, les écrans changent sans animation et l'appui ne fait que baisser l'opacité. Supprimer la règle globale `animation-duration: 0.01ms` actuelle.

```css
@keyframes screen-fade {
  from {
    opacity: 0;
  }
}
@keyframes screen-push {
  from {
    opacity: 0;
    transform: translateX(48px);
  }
}
@keyframes screen-back {
  from {
    opacity: 0;
    transform: translateX(-48px);
  }
}
@keyframes sheet-up {
  from {
    transform: translateY(48px);
  }
}
```

| Passage                                                                   | Animation                                                                             |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| D'un onglet à un autre                                                    | `screen-fade` `--duration-fade` `ease-out` sur l'écran                                |
| D'un onglet vers un écran enfant, d'un enfant vers son enfant             | `screen-push` `--duration-push` `--ease-out`                                          |
| Retour vers un écran moins profond (bouton retour ou geste du navigateur) | `screen-back` `--duration-push` `--ease-out`                                          |
| Vers une séance ou le rappel d'eau                                        | `sheet-up` `--duration-sheet` `--ease-out` sur la feuille, `screen-fade` sur le reste |
| Sortie de séance                                                          | `screen-fade`                                                                         |
| Feuille d'un écran à onglet, au premier affichage de l'onglet             | `sheet-up` `--duration-sheet`                                                         |

Le sens se déduit de la profondeur des routes, comparée dans `App` avec la route précédente (le `useRef` `shownRoute` existe déjà) : profondeur 0 pour `/`, `/programme`, `/repas`, `/moi` ; 1 pour `/bibliotheque`, `/repas/courses`, `/repas/placard`, `/repas/recette/…`, `/suivi`, `/bilan`, `/eau`, `/reglages` ; 2 pour `/bibliotheque/…`. On pose `data-enter="fade|push|back|sheet"` sur un conteneur qui a `key={route}`, pour relancer l'animation. Rien au premier chargement. Pas d'API View Transitions : une animation CSS au montage suffit ici et n'interfère pas avec la barre collante ni les minuteurs.

Pas d'autre animation dans le lot 1 (le remplissage animé des verres est le lot 2). Aucun clignotement.

## 3. Navigation à 4 onglets

Les chemins existants ne changent pas (rappels d'eau et favoris continuent de marcher), sauf l'ajout de `/moi` et le retrait de `/conseils`.

| Onglet      | Icône             | Cible                                        | Routes rattachées (onglet actif)                                   |
| ----------- | ----------------- | -------------------------------------------- | ------------------------------------------------------------------ |
| Aujourd'hui | `Sun`             | `/`                                          | `/` seul                                                           |
| Séances     | `CalendarDays`    | `/programme`                                 | `/programme`, `/bibliotheque`, `/bibliotheque/:id`                 |
| Cuisine     | `CookingPot`      | `/repas`                                     | `/repas`, `/repas/courses`, `/repas/placard`, `/repas/recette/:id` |
| Moi         | `CircleUserRound` | `/moi` (nouvel écran, composé de l'existant) | `/moi`, `/suivi`, `/bilan`, `/eau`, `/reglages`                    |

Sans barre d'onglets : `/seance/bas`, `/seance/haut`, `/seance/circuit` (toute séance de `program.sessions`), `/course`, `/course/facile`, `/marche`, `/routine/posture`, `/routine/etirements`, et désormais `/eau/rappel/:ml` (écran d'une seule action, ouvert depuis une notification).

`/conseils` disparaît : son `case` est retiré de `screenFor`, la route tombe sur Aujourd'hui par défaut.

### Où va chaque contenu de Conseils

| Contenu de Conseils                                                        | Nouvelle place                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Lien « Repas de la semaine »                                               | L'onglet Cuisine lui-même                                            |
| Objectifs « Affiner » et « Muscler » (`meta.goals`)                        | Séances, section « Ce que vise le programme », à la fin              |
| « Écouter son corps » (`rules.listen_to_body`)                             | Fin de séance (`FinishPanel`, déjà là). Pas de deuxième copie        |
| Au quotidien (`daily_life` : sommeil, bouger, souffler, écouter son corps) | Moi, section « Au quotidien »                                        |
| Pas par jour, par mois                                                     | Séances, ligne du mois (« 8 000 pas par jour », déjà là)             |
| Bien manger, simplement (`nutrition`)                                      | Cuisine, section « Bien manger, simplement », sous les repas du jour |
| En course (`pace_note`, `running_pain_rule`)                               | Écran Course, déjà présent dans son intro. Pas de deuxième copie     |

### Ce qui disparaît (doublons)

- Sur Aujourd'hui : la barre des 12 semaines (elle vit dans l'en-tête de Séances), « Ta semaine » (`WeekList`, dans Séances), « Faire une autre séance » (`OtherSessions`, on touche le jour dans Séances), la ligne des pas (dans Séances), la note « Écoute ton corps » (fin de séance), les conseils du bilan (dans Moi).
- `BrandBar` et son engrenage : la loutre passe dans l'en-tête d'Aujourd'hui, les réglages dans Moi.
- Sur Programme : la grille de mois en boutons (remplacée par la barre des 12 semaines et un contrôle segmenté), « La semaine type » (doublon de « Cette semaine », dont les lignes disent déjà « Marche rapide + routine posture » et la séance A ou B du vendredi), les liens Routine posture et Fiches en carte (lignes de liste).
- Sur Eau : le compteur d'eau (`WaterTracker`, il reste seulement sur Aujourd'hui).
- Dans Réglages : la section Cycle (dans Moi).
- `OtherSessions` n'est plus utilisé qu'après la semaine 12 (écran « Programme terminé »), où il n'y a plus de semaine à toucher.
- Les couleurs par type de séance (corail, bleu, violet) : une séance se reconnaît à son nom, pas à sa couleur.

## 4. Écrans

Myrtille = **bouton principal**. Une seule par écran ; certains écrans de consultation n'en ont pas.

### Aujourd'hui (`/`)

**`TodayPlan`**

```
Lundi 7 décembre                       étiquette, 1re lettre en capitale
Bonjour Amélia                 (loutre) h1 ; loutre 120 px, en bas à droite,
Semaine 2 sur 12, mois 1                 qui déborde de 14 px sur la feuille
[ligne cycle, seulement si les règles ont commencé il y a peu]
╭───────────────────────────────────╮
 Ta séance du jour                    étiquette
 Renfo bas du corps                   h2 1.875rem
 Fessiers et cuisses, 25 à 35 min     summary, --ink-soft
 Semaine allégée : …                  seulement si deload, 0.875rem --mute
 (          Commencer             )   PRINCIPAL
 ─────────────────────────────────
 Eau                   0,75 L sur 2 L h2 + quantité (valeur en 600 --ink)
 ▯▯▯▮▮▮▮▮                             un verre par 25 cl de l'objectif, aria-hidden
 À cette heure, vise 1 L…             statut, aria-live, 0.9375rem --ink-soft
 ( + Un verre 25 cl )( + Une gourde 50 cl )   deux secondaires côte à côte
 Annuler le dernier (25 cl)    Objectif et rappels ›   boutons texte
 ─────────────────────────────────
 Au menu                Toute la semaine ›   lien vers /repas
 [5 min] Petit-déjeuner                vignette 56 px avec la durée de la recette
         Porridge banane cannelle   ›
 [15 min] Déjeuner …                ›
 ─────────────────────────────────    seulement ven.-dim. si le bilan n'est pas fait :
 Bilan de la semaine 2              ›  ligne vers /bilan
 Une minute pour faire le point
╰───────────────────────────────────╯
```

- Séance faite : le bouton principal est remplacé, à la même place, par une pilule de 56 px fond `--fill`, `Check` 20 px + « C'est fait pour aujourd'hui, bravo. » 600 `--ink`.
- Verres : contour 1.6 px `--ink`, rempli `--ink`, vide `--surface` ; 26 × 30 px ; grille `repeat(n, 1fr)`. Le `role="progressbar"` et son `aria-valuetext` passent sur la rangée de verres.
- Ligne cycle : affichée seulement si `periodJustStarted(cycle, today)`, 0.9375rem `--ink-soft`, `max-width: 240px` (pour la loutre) : « Tes règles ont commencé. Une séance plus douce compte aussi. » Le calcul des phases arrive au lot 5.
- Le `h1` est la salutation ; le titre de la séance passe en `h2`.

**`StartDatePicker`** : en-tête avec la loutre, h1 « Ton programme de 12 semaines », le paragraphe d'intro en `--ink-soft`. Feuille : champ date (2.7), section « Ce qu'il te faut » en liste à filets, puis le **Commencer le programme** dans une barre collante au-dessus des onglets (désactivé si la date est invalide).

**`WaitingScreen`** : étiquette « Bientôt », h1 « Encore 3 jours » (ou « Demain, on commence »), texte « Ton programme démarre le … avec la séance A. ». Feuille : « À préparer » en liste à filets, puis **Voir le programme** (vers `/programme`).

**`FinishedScreen`** : étiquette « Après la semaine 12 », h1 « Programme terminé », bilan des séances en texte. Feuille : section « Ta course continue » (si besoin) avec **Faire la course** ; section « Et maintenant » en texte ; section « Refaire une séance » : les liens de `OtherSessions` en liste à filets ouverte (plus de `details`). Sans course à finir, pas de bouton principal.

### Séances (`/programme`, écran `Program` réorganisé)

```
Séances                                  h1
Semaine 2 sur 12, mois 1                 --mute (+ « , semaine allégée »)
▬▬ ▬▬ ▬ ▬ ▬ ▬ ▬ ▬ ▬ ▬ ▬ ▬                12 segments de 6 px, gap 4 : faites et en cours --ink,
                                         à venir --track, semaines 4 et 8 en tirets
╭───────────────────────────────────╮
 Cette semaine                        h2
 Touche un jour pour faire sa séance…  aide 0.875rem --mute
 Lun  Renfo bas du corps         ✓ Fait     WeekList, lignes cliquables vers la séance
      Fessiers et cuisses, 25 à 35 min      titre + summary de activityInfo
 Mar  Course                        ›       ligne d'aujourd'hui : fond --fill,
 …                                          jour en 700 --ink (sinon 500 --mute)
 ─────────────────────────────────
 En plus                              h2
 Étirements                 5 à 8 min ›
 Les 37 fiches d'exercices          ›    vers /bibliotheque
 ─────────────────────────────────
 Le programme                          h2
 [ Mois 1 | Mois 2 | Mois 3 ]          segmenté, mois en cours par défaut
 Semaines 1 à 4 · 8 000 pas par jour   --mute
 Renfo bas du corps                   h3 + focus en --mute
   Squat sur chaise          2 × 10 ›  lignes vers la fiche ; « Nouvelle version » en
   …                                   étiquette 0.8125rem 600 --ink-soft sous le nom ;
 Renfo haut du corps et dos, Circuit … ancienne dose en --mute sous la nouvelle
 Course du mardi                      h3, liste non cliquable : Semaine n / description
 Course facile du samedi              h3, texte
 Marche longue du dimanche            h3, texte
 ─────────────────────────────────
 Les règles                           h2, liste à filets de 4 textes
 ─────────────────────────────────
 Ce que vise le programme             h2 ; Affiner, Muscler : h3 + texte
╰───────────────────────────────────╯
```

- Pas de bouton principal : on lance une séance en touchant son jour (et depuis Aujourd'hui).
- Sans date de début : pas de barre de semaines ni de « Cette semaine » ; à la place, une ligne « Choisir ma date de début › » vers `/`. Après la semaine 12 : « Cette semaine » est masquée.
- Légende des semaines allégées : sous la barre, 0.875rem `--mute` : « Semaines 4 et 8 allégées. »

**`Library` (`/bibliotheque`)** : retour vers Séances, h1 « Les fiches », aide « En gris la position de départ, en noir l'arrivée. ». Feuille : une section par groupe (`h2`), chaque exercice en ligne cliquable avec une vignette 56 px (schéma sur `--pic`, rayon 14), nom en 600, apparitions en `--mute`. Plus de grille de cartes. Pas de bouton principal.

**`ExerciseSheet` (`/bibliotheque/:id`)** : en haut, sur le lilas, le bouton retour puis le schéma grand format dans son cadre `--pic` (2.3). Feuille : h1 nom, consigne `--ink-soft`, vidéo (`VideoFacade`, 16:9, rayon `--radius`, bouton « Voir la vidéo » en pilule `--surface` à 90 % centrée sur l'image, lien « Ouvrir sur YouTube » en bouton texte), section « Dans le programme » en liste à filets (lieu et mois en 600, doses en `--mute`). Fiche introuvable : h1 « Fiche introuvable » + secondaire « Voir toutes les fiches ». Pas de bouton principal.

### Écrans de séance (sans onglets, entrée `sheet-up`)

**`Workout` (`/seance/bas`, `/seance/haut`), étape `ExerciseStep`** : schéma 2.3. Feuille : h1 nom, dose 1.0625rem 600 `--ink-soft` (+ « · semaine allégée » en `--mute`), consigne, vidéo. Barre collante : `SetCounter` (« Série 1 sur 2 » 600 à gauche, barres 28 × 8 rayon 4 à droite, faites `--ink`, à faire `--track`), objectif (« 10 répétitions par jambe ») en `--ink-soft`, puis **Série faite** / **Lancer la série** (tenue) / **Exercice suivant** / **Terminer la séance**, puis la rangée « ‹ Précédent » et « Passer › » en boutons texte (Précédent désactivé au premier exercice, en `--mute` à 50 % d'opacité).

**`CircuitWorkout` (`/seance/circuit`, toute séance avec `circuit: true`)** : même étape (`StepLayout`), une série de chaque exercice à la suite. Dose : « Tour 1 sur 2 » (+ « · semaine allégée » en `--mute`), note de la dose en `--mute` (« genoux au sol »). Barre collante : objectif du tour en `--ink-soft`, puis **Exercice suivant** / **Fin du tour** / **Terminer la séance**, ou **Lancer la série** pour une tenue, puis Précédent (dans le tour seulement) et Passer. Pas de repos entre les exercices ; `RestTimer` entre les tours (« Ensuite : tour 2 sur 2, Squat sur chaise »), sauté si tout le tour a été passé.

**Repos (`RestTimer`)** : la feuille remplace l'étape. Anneau centré de 200 px : piste `--line` 10 px, progression `--ink` 10 px `stroke-linecap: round`, qui part de midi ; au centre « Repos » 0.9375rem `--mute` et le temps en chiffres de l'anneau. La progression suit le temps restant à chaque tic du minuteur, sans transition CSS. Sous l'anneau : « Ensuite : **série 2 sur 3, Squat sur chaise** ». Barre collante : **Passer le repos**, puis le bouton texte « Pause » / « Reprendre ».

**Tenue chronométrée (`HoldTimer`)** : même anneau ; au centre le libellé de la phase (« Tiens », « Change de côté ») et le temps. Message « Tu as fait le minimum… » en `--ink-soft`, `aria-live`. Barre collante : deux secondaires côte à côte, « Pause » et « Passer » / « Terminer ». Pas de bouton principal pendant la tenue.

**`Run` (`/course`, `/course/facile`), `LongWalk` : intro (`GuidedSession`)** : barre de séance sans segments. Zone lilas : h1 (« Course de la semaine 2 », « Course facile », « Marche longue »), plan en 1.0625rem 600 `--ink-soft` (« 6 × 1 min de course, 1 min 30 de marche »). Feuille : durée totale et allure en texte ; « Trop dur ou douloureux » dans un bloc de note (fond `--fill`, rayon `--radius`, `padding: 16px`, titre 600 `--ink` puis texte `--ink-soft`). Barre collante : **Démarrer**.

**Pendant la séance guidée (`GuidedRunner`)** : grand panneau qui prend la hauteur libre (`flex: 1`, rayon `--radius-sheet`, `margin: 8px var(--gutter)`, contenu centré). Phase d'effort (`tone: course`) : fond `--ink`, texte `--surface`. Phase de marche ou de récup : fond `--surface`, texte `--ink`. Dans le panneau : la phase en Fraunces 2rem 600, les chiffres en grand, le détail (« 2 sur 6 ») 1.25rem 600, « Ensuite : marche » en 1.0625rem à 75 % d'opacité. Le contraste fort d'un panneau à l'autre se lit à bout de bras en courant. Sous le panneau : « Fin dans 18 min environ » ou le message d'objectif en `--ink-soft`. Barre collante : deux secondaires « Pause » et « Phase suivante » / « Terminer ».

**`Routine` (`/routine/posture`, `/routine/etirements`)** : intro comme la séance guidée : h1 « Posture », « 10 min, le soir. » en `--mute`, note de tenue en texte, exercices en liste à filets (nom 600, dose à droite en `--ink-soft`), **Démarrer** en barre collante. Étape (`RoutineStep`) comme `ExerciseStep`, avec **Fait, suivant** / **Fait, terminer** ou **Lancer le minuteur**, puis Précédent et Passer.

**Fin de séance (`FinishPanel`)** : zone lilas avec la loutre de 150 px centrée, à la place de la grande coche. Feuille : h1 « Séance terminée » (« Course terminée », « Marche terminée »…), « C'est noté dans ton suivi. » en `--ink-soft`. Ressenti : légende « Comment tu l'as vécue ? » + segmenté Facile / Ok / Dur. Puis les ajouts éventuels (`RunAdjustment`), puis « Écoute ton corps » en bloc de note. Barre collante : avec étirements, texte `stretch_after` puis **Enchaîner les étirements** et un secondaire « Retour à l'accueil » ; sans étirements, **Retour à l'accueil**.

**`RunAdjustment`** : deux blocs séparés par un filet : la question en texte, puis un secondaire (« Refaire cette étape », « Revenir à l'étape d'avant »). Après le choix : la confirmation dans un bloc de note.

**`SessionHeader`, dialogue « Quitter la séance ? »** : feuille de 2.9, « Quitter » en danger, « Continuer » en secondaire avec le focus.

### Cuisine (`/repas`, écran `Meals`)

```
Cuisine                                h1
Des plats que tu aimes…                lead --ink-soft
╭───────────────────────────────────╮
 Quantités pour                       légende
 [ 1 personne | 2 personnes ]         segmenté
 [Lun|Mar|Mer|Jeu|Ven|Sam|Dim]        jours (2.6), point sous aujourd'hui
 ─────────────────────────────────
 Lundi                                h2 (« aujourd'hui » en étiquette 0.875rem --mute à côté)
 Jour de renfo : des protéines…       mealDay.why en --mute
 [5 min]  Petit-déjeuner            ›  lignes vers la recette ; note du repas
          Porridge banane cannelle     en --mute sous le titre
 …
 [—]      À préparer aussi           ›  si mealDay.prep
 ─────────────────────────────────
 Courses                              h2
 Environ 38,40 € la semaine,          texte --ink-soft, montants en 600 tabular-nums
 21,10 € de placard une seule fois.
 (     Voir la liste de courses   )   PRINCIPAL, vers /repas/courses
 Le placard                       ›   ligne, vers /repas/placard
 Prix relevés le … : un ordre d'idée.  0.875rem --mute
 ─────────────────────────────────
 Bien manger, simplement              h2 ; liste à filets : titre 600 + texte --ink-soft
╰───────────────────────────────────╯
```

Le lien « Conseils » en haut disparaît (Cuisine est un onglet). Les jours ne sont plus colorés par type de séance.

**`Recipe` (`/repas/recette/:id`)** : retour (`goBack('/repas')`, comme aujourd'hui). En-tête : « 25 min, airfryer » en étiquette, h1 titre. Feuille : segmenté des portions ; rendement (`yield`) en `--ink-soft` ; « Ingrédients » (h2) en liste à filets non cliquable ; « Étapes » (h2) en liste numérotée : pastille ronde 30 px fond `--fill`, chiffre Fraunces 600, texte à droite avec `padding-top: 3px`, 16 px entre les étapes ; note de la recette en bloc de note. Pas de bouton principal (l'ajout aux repas et la vidéo sont au lot 4). Recette introuvable : h1 + secondaire « Voir les repas de la semaine ».

**`Shopping` (`/repas/courses`)** : retour vers Cuisine, h1 « Courses de la semaine ». Feuille : segmenté des portions, puis une section par rayon (h2) en liste à filets : produit 600, conditionnement et « × 2 » en `--mute` sous le produit, prix à droite en `tabular-nums`. Puis « Pour que tout tienne la semaine » et « Ce qui te restera… » en listes à filets, la note sur le placard et la source en `--mute`. Total dans une barre collante au-dessus des onglets (`bottom: calc(var(--tabbar-height) + env(safe-area-inset-bottom))`, fond `--surface`, filet au-dessus) : « Total » à gauche, montant en Fraunces 1.375rem 600 à droite. Pas de bouton principal.

**`Pantry` (`/repas/placard`)** : même gabarit, h1 « Le placard », lead, une seule liste, même barre de total, source.

### Moi (`/moi`, nouvel écran composé de l'existant)

```
Moi                                    h1
Ton cycle, ton bilan, tes rappels      --mute
╭───────────────────────────────────╮
 Mon cycle                            h2  (CycleSettings, restylé)
 Dernières règles : <date>             ou « Aucune date pour l'instant. » en --mute
 (Mes règles ont commencé aujourd'hui) PRINCIPAL ; désactivé si periodJustStarted ;
                                       une fois noté : bouton texte « Annuler : … »
 Raccourci Santé                      h3 ; code (champ 2.7 + secondaire « Enregistrer le code »)
                                       ou dernier envoi en --mute + secondaire « Mettre à jour
                                       maintenant » + bouton texte « Oublier le code »
 ─────────────────────────────────
 Bilan de la semaine 2                h2 (titre de CheckInCard)
 Énergie, faim, sommeil…              ou les conseils en liste à filets
 ( Faire mon bilan )                  secondaire (« Modifier mon bilan » s'il existe)
 ─────────────────────────────────
 Suivi des séances                  ›  détail : « 2 semaines complètes sur 12 »
 Eau                                ›  détail : « 2 L par jour, rappels de 9 h à 21 h »
 Réglages                           ›  détail : « Repos, sons, thème, sauvegarde »
 ─────────────────────────────────
 Au quotidien                         h2 ; daily_life en liste à filets : titre 600 + texte
╰───────────────────────────────────╯
```

**`History` (`/suivi`)** : retour vers Moi, h1 « Suivi des séances », sous-titre « 2 semaines complètes sur 12 ». Feuille : l'explication en `--mute` ; « Semaine par semaine » (h2) en liste à filets : « Semaine 3 » 600 à gauche, statut à droite (« ✓ complète » 600 `--ink` ou « 3 sur 5 » `--mute`), en dessous 7 pastilles de 28 px (lettre du jour 0.75rem 600 ; jour avec séance : fond `--ink`, lettre `--surface` ; sinon fond `--fill`, lettre `--mute`), le texte caché reste ; « Séances faites » (h2) en liste à filets : nom 600, date et ressenti en `--mute`. La carte du bilan n'est plus ici (elle est dans Moi). État vide : loutre 96 px centrée, « Rien pour l'instant. Chaque séance terminée apparaîtra ici, avec ton ressenti. », puis **Voir la séance du jour**.

**`CheckIn` (`/bilan`)** : retour vers Moi, h1 « Bilan de la semaine 2 », texte d'intro `--ink-soft`. Feuille : les 5 questions en variante empilée (2.6), la légende de chaque question en Fraunces 1.125rem 600, 24 px entre deux questions. Barre collante au-dessus des onglets : **Enregistrer mon bilan**, désactivé tant qu'une réponse manque. Après l'enregistrement : retour vers `/moi` au lieu de `/suivi`.

**`Water` (`/eau`)** : retour vers Moi, h1 « Eau ». Feuille : « Objectif du jour » (h2) + segmenté 1,5 L / 2 L / 2,5 L + repère européen en `--mute` ; « Rappels » (h2) : texte des heures, messages d'installation ou de navigateur en `--ink-soft`, puis **Activer les rappels** (`BellRing`) ou, rappels actifs, le secondaire « Couper les rappels » (`BellOff`) ; erreur en `--danger` (2.7). Plus de compteur ici.

**`WaterReminder` (`/eau/rappel/:ml`, sans onglets)** : zone lilas avec la loutre de 112 px centrée. Feuille : h1 « Bois 25 cl d'eau », « Tu es à 0,75 L sur 2 L aujourd'hui. » en `--ink-soft`, puis **Je bois maintenant** (`GlassWater`), le secondaire « C'est déjà fait » et le bouton texte « Plus tard ».

**`Settings` (`/reglages`)** : retour vers Moi (plus vers Aujourd'hui), h1 « Réglages ». Feuille, une section par filet :

- « Début du programme » : champ date, secondaire « Enregistrer la date ».
- « Pendant les séances » : segmenté « Repos entre les séries » 60 s / 75 s / 90 s ; interrupteurs Sons et Vibrations (2.7) ; note iPhone en `--mute` ; bouton texte « Tester le signal ».
- « Affichage » : segmenté Thème Auto / Clair / Sombre.
- « Course » (si décalage) : texte + secondaire « Remettre la course au calendrier ».
- « Ta progression » : texte `--mute`, secondaires « Exporter (fichier .json) » et « Importer un fichier » côte à côte (empilés sous 360 px), erreur d'import (2.7), puis le danger léger « Tout remettre à zéro ».
- Dialogues « Remplacer ta progression ? » et « Tout remettre à zéro ? » selon 2.9.
- Pas de bouton principal : chaque réglage s'applique tout de suite.

## 5. États (résumé)

| État                            | Rendu                                                                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Survol (pointeur fin seulement) | Bouton principal `--accent-hover` ; secondaire fond `--line` ; ligne fond `--fill` ; lien texte souligné                             |
| Appui                           | `scale(0.97)` sur les boutons (sans réduction de mouvement), sinon opacité 0,85 ; lignes : fond `--fill`                             |
| Focus                           | Anneau 3 px `--focus`, décalé de 2 px (2.10)                                                                                         |
| Choisi                          | Segment fond `--ink`, texte `--surface` ; radio point `--ink` ; interrupteur `--ink`                                                 |
| Désactivé                       | Fond `--fill`, texte `--mute`, sans effet d'appui                                                                                    |
| Fait                            | `Check` + « Fait » en `--ink` ; jamais de vert                                                                                       |
| Erreur                          | Bord `--danger` sur le champ, message 0.875rem 600 `--danger` avec icône, `role="alert"`                                             |
| Vide                            | Loutre, une phrase qui dit ce qui apparaîtra, un bouton vers l'action utile (Suivi : **Voir la séance du jour**)                     |
| Chargement                      | Aucun indicateur ajouté ; les boutons gardent leur libellé d'attente actuel (« Vérification… », « Mise à jour… ») et sont désactivés |

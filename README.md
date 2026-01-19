# PartyFowl v3

Cette base rassemble la version statique la plus récente de *Party Fowl* : des pages HTML prêtes à servir, des fragments partagés (partials), une collection d’assets (polices, images, scripts) et quelques utilitaires de maintenance. Le site est conçu pour tourner sur Netlify (ou tout serveur static) ; `src/pages/*.html` contient la vue finale, `src/partials/` alimente les sections dynamiques, et `src/scripts/` orchestre l’interactivité/les animations.

## Architecture et arborescence

### À la racine (`/`)
- `/index.html` et `/visit.html` : deux entrées légères qui pointent vers `home`/`locations` via les balises `<link rel="alternate">` et utilisent `layout.js` pour charger les en-têtes/pieds de page.
- `/menu.html`, `/menu copy.html`, `/news.html`, `/locations.html`, `/ordersnow.html`, `/rewards.html`, `/about.html`, `/catering.html`, `/location-details.html`, `/events-deals.html` : les pages finales avec leurs propres styles, scripts inline et sections de contenu (voir section “Pages en détail”).
- `/favicon/` : le jeu d’icônes distribué avec ces pages (SVG, PNG, ICO).
- `/assets/` : le dossier public réellement servi ; les `src/pages` y pointent via `../assets` pour charger polices, images et logos. Il contient une extraction minimale de `img/placeholders`, `logo/logopf.png`, et les favicons. En cas d’ajout (nouvel asset, logo, image), prévoyez une mise à jour simultanée de `src/assets/` (pour les partials) et `assets/` (pour la version déployée).
- `/scripts/sync_dont_wait_slide.py` : utilitaire Python qui aligne automatiquement tous les CTA “Don’t Wait — Celebrate” avec le canon de `src/partials/shared/slide-06-dont-wait-celebrate.html`. À relancer après n’importe quelle modification de ce slide.
- `/site.webmanifest` et `/sitemap.xml` : métadonnées déployées (PWA, SEO). Les chemins listés doivent suivre les routes de `_redirects`.
- `/_redirects` : règles Netlify (200/301) qui résolvent `/menu`, `/about`, `/locations`, etc. vers leurs pages statiques (`/src/pages/*.html`). Maintenez ce fichier en synchronisation avec les URLs que vous déployez.

### Arborescence `src/`

#### `src/pages/`
Chaque fichier HTML fonctionne indépendamment ; ils :
1. Définissent les polices (`@font-face`), variables CSS et styles spécifiques (ex : `nonhome-global.css` pour les pages hors home).
2. Contiennent le squelette statique (`main`, sections, carrousels) qui sera enrichi par `layout.js`.
3. Incluent les scripts qui animent la page : `layout.js` (header/footer + CTA), `title-system.js`/`nonhome-title-split.js`, `../assets/js/slide-06-dont-wait-celebrate.js`, et parfois du code inline (ex : `locations.html` ou `news.html`).

Pages majeures :
| Fichier | Rôle |
| --- | --- |
| `src/pages/home.html` | Slider full-screen : les sections sont chargées dynamiquement via `src/scripts/slides.js` depuis `src/partials/home/`. `layout.js` injecte l’en-tête/pied et la CTA canonique. |
| `src/pages/menu.html` (+ `menu copy`) | Présente le menu complet. `nonhome-*` CSS stylise les cards, `layout.js` ajoute la navigation, `title-system.js` anime les titres. `menu copy` est une version parallèle (legacy ou test). |
| `src/pages/locations.html` | Carte interactive Leaflet + liste de restaurants. Script inline (près de la ligne 600) gère recherche, filtres, géolocalisation, tooltips et synchronisation map/cards. |
| `src/pages/news.html` | Timeline d’actus : filtrage par catégorie, focus automatique, animation via IntersectionObserver, `layout.js` et `title system`. |
| `src/pages/about.html`, `src/pages/catering.html`, `src/pages/rewards.html`, `src/pages/ordersnow.html` | Pages marketing “non-home” qui réutilisent `nonhome-global.css`, icons partagées, CTA commune. |
| `src/pages/location-details.html` | Template de détails d’un restaurant (utilisé par `/locations/location-details` via `_redirects`). |

#### `src/partials/`
- `layout/` (headerdesktop/footerdesktop + variants mobile) : `layout.js` les télécharge selon la largeur (`matchMedia`) et les monte dans `[data-role="site-header"]` / `[data-role="site-footer"]`, en réécrivant les URLs pour pointer vers `assets/`.
- `home/` : sections `home-01` à `home-08`, chaque version desktop/mobile livrée dans `*.html`. `slides.js` injecte chaque partial dans un `<iframe>` du slider, gère le skeleton, la taille des frames, les vidéos (autoplay, preload) et la synchronisation des `iframe`.
- `shared/` : `cta-dont-wait.html` (inclus via `layout.js` dans n’importe quelle page) et `slide-06-dont-wait-celebrate.html`. Ce dernier est la source de vérité ; le script Python `scripts/sync_dont_wait_slide.py` copie son contenu dans les autres fichiers cibles (`src/pages/menu.html`, `src/partials/shared/cta-dont-wait.html`, etc.).
- Autres dossiers (`about/`, `careers/`, `events-deals/`, `locations/`, `menu/`, `catering/`, `rewards/`, `location-detail/`, `order-now/`) rassemblent des fragments spécifiques quand le slider ou une page en a besoin. Certains peuvent être vides mais préservent la structure.

#### `src/assets/`
- `fonts/` : les fontes personnalisées (`Adrenaline`, `Ashwood`, `Newslab`, `Buttergone`, etc.) déclarées dans les pages via `@font-face`.
- `img/` : les visuels sont classés par page (`home`, `locations`, `menu`, `news`, `catering`, `rewards`, `placeholders`, etc.). Ces chemins (ex: `/src/assets/img/home/background.png`) sont transformés pour pointer vers `../assets/img/…` à la volée par `layout.js`.
- `css/` : `shared/buttons.css`, `shared/titles.css`, `slide-06-dont-wait-celebrate.css` pour les styles spécifiques. Ces fichiers sont chargés dans les pages et sont relus par `layout.js` pour être injectés proprement dans `<head>`.
- `js/` : `slide-06-dont-wait-celebrate.js` : hydrate l’image et la vidéo du CTA quand la section est visible, assure que les sources différées sont activées et que l’autoplay respecte `prefers-reduced-motion`.

#### `src/scripts/`
- `layout.js` : point d’entrée global. Il :
  * charge les partials desktop/mobile, injecte `<style>`/`<script>` et recalcule les URLs d’assets.
  * gère la hauteur du header (CSS variable `--pf-header-height` + événement `pfHeaderHeightChange`).
  * active les CTA, les liens de navigation (actifs + `aria-current`), et réécrit les liens en mode “src/pages” pour faciliter le développement local.
  * surveille la slide contact (“home-08”) et injecte les listeners du formulaire hébergé dans un `iframe`.
- `slides.js` (uniquement utilisé par `src/pages/home.html`) : crée la logique du slider (squelette, `IntersectionObserver`, préchargement, resizing des `iframe`, contrôle des vidéos, fallback pour `prefers-reduced-motion`).
- `locations.js` : script indépendant (non inclus par défaut). Il reprend la logique du slider de la page `locations` (filtrage, pins…), mais la page actuelle embarque une variante inline ; `src/scripts/locations.js` peut servir de base pour un refactoring.
- `title-system.js` (`home` + pages “non-home”) et `nonhome-title-split.js` (pages hors home uniquement) : scindent les titres lettre par lettre et animent leur transformation au survol (désactivés si `prefers-reduced-motion`).
- `debug-scroll.js` : outil d’observation (overflow, pointer capture, `preventDefault`) qui se déclenche uniquement quand `window.__DEBUG_SCROLL__` est actif.

#### `src/styles/`
- `tokens.css` : définitions centrales (couleurs, espacements, typographie, breakpoints, variables de layout) partagées par toutes les pages.
- `nonhome-global.css` et `non-home-pages.css` : socle commun pour les pages hors home (layout, boutons, grids, `pf-title`).
- `about.css` : overrides pour la page “About”.
- `title-system.css` : styles pour les titres animés (utilisés par `title-system.js` et `nonhome-title-split.js`).

#### `src/app/`
Contient des wrappers Next/TSX (`page.tsx`) qui importent `@/components/*` et `@/content/*.mock.ts`. Ces fichiers ne peuvent pas être compilés tant que les dossiers `components/` et `content/` ne sont pas ajoutés ; en l’état, c’est un squelette pour un futur passage en Next.js. Le site livré repose uniquement sur `src/pages/` et ses partials.

## Pages en détail

- **`home` (`src/pages/home.html`)** : slider multi-sections (01→08). `slides.js` monte chaque `iframe` à partir de `src/partials/home/*`. La CTA finale exploite `src/partials/shared/slide-06...`, reformatée par `src/assets/js/slide-06-dont-wait-celebrate.js`. Le layout se charge par `src/scripts/layout.js`.
- **`menu` (`src/pages/menu.html` et `menu copy.html`)** : page fixe présentant les catégories, images et CTA. Charge `nonhome-global.css`, `non-home-pages.css`, `shared` tokens (`title`, `buttons`), puis `layout.js` et `title-system.js`.
- **`locations` (`src/pages/locations.html`)** : section `plan-hero` avec inputs de recherche + bouton “Use My Location”, `Leaflet` pour la carte, `location-directory` listant les restaurants. Le script inline (voir `<!-- script début ligne ~620 -->`) initie les marqueurs, trie par distance, gère les tooltips et les interactions clavier. Le bouton “Reset view” et la notification géo y figurent.
- **`news` (`src/pages/news.html`)** : filtre par catégorie, recherche, scroll smooth vers les cartes, animation `IntersectionObserver`. `layout.js` et `nonhome/title` alimentent la navigation et les interactions.
- **Pages secondaires** (`about`, `catering`, `rewards`, `ordersnow`, `events-deals`) : consistent sections statiques `hero`, `features`, `CTA`. Elles partagent `nonhome-*` CSS et utilisent `layout.js` + `slide-06` script pour garder le CTA synchronisé. Certains contenus (ex : `events-deals.html`) redirigent vers `/news`.
- **`location-details.html`** : template de détail accessible via `/location-details` ou `/locations/location-details`. Le contenu est statique (carte, heures, contact) mais peut être dupliqué/ajusté en fonction des données query string.

## Animations et interactions

- **Header/pied dynamiques** (`src/scripts/layout.js`) : le script détecte `matchMedia`, recharge les versions desktop/mobile de l’en-tête et du pied, suit l’`aria-current`, redirige les liens pour le mode dev (`/src/pages/…`), expose l’événement `pfHeaderHeightChange` et relance les parasites (CTA, contact form, header height).
- **Slider Home** (`src/scripts/slides.js`) : gère la prélecture des slides, le skeleton spinner, l’injection des `iframe`, le recalcul automatique de hauteur (`sizeFrame`), la lecture/pause des vidéos, le comportement `prefers-reduced-motion`, et l’observation `IntersectionObserver` pour activer/désactiver les frames proches/loin.
- **CTA canonical** (`src/partials/shared/slide-06...` + `src/assets/js/slide-06-dont-wait-celebrate.js`) : hydrate les images/vidéos du CTA, déclenche les sources différées et joue/pause selon la préférence motion. L’utilitaire Python `scripts/sync_dont_wait_slide.py` garantit une copie identique dans toutes les pages.
- **Titre interactif** (`src/scripts/title-system.js` et `src/scripts/nonhome-title-split.js`) : sépare chaque mot en spans, suit la position du pointeur pour appliquer `scale`, `translate` et `rotate` avec smoothing, désactivé si `prefers-reduced-motion` ou pointeur non fin.
- **Palette loca** (`src/pages/locations.html` inline) : géolocalisation (via `navigator.geolocation`), filtres par ville/tag, tri par distance, tooltips synchronisés sur carte, `Leaflet` map, toucher/keyboard friendly, notifications AMPLE (`geoFeedback`).
- **Filtrage news** (`src/pages/news.html` inline) : recherche `/hash`, catégories, IntersectionObserver pour révéler les cartes, `prefers-reduced-motion` fallback, et scroll smooth ajustant `--pf-header-height`.
- **Debug scroll** (`src/scripts/debug-scroll.js`) : instrumente `Event.preventDefault` et `pointerCapture`, observe `overflow:hidden`, affiche logs quand `window.__DEBUG_SCROLL__` est vrai.

## Flux de travail et commandes clés

1. **Prévisualisation locale** : dans la racine du repo,
   ```bash
   python3 -m http.server 4173
   ```
   puis ouvrez `http://localhost:4173/src/pages/home.html` (ou toute autre page). `layout.js` réécrit les URLs de `/src/assets`, donc un serveur statique simple suffit (`npx serve`, `npm install --global http-server`, etc. fonctionne aussi).
2. **Modifier une section Home** : vous travaillez dans `src/partials/home/`. Chaque slide a une version desktop/mobile (`home-01...-desktop.html`, `-mobile.html`). Après modification, vérifiez que les assets référencés (`src/assets/img`) sont copiés dans `assets/img` ou que `layout.js` les rewrite correctement.
3. **Mettre à jour le CTA “Don’t Wait — Celebrate”** :
   - Mettez à jour `src/partials/shared/slide-06-dont-wait-celebrate.html`.
   - Lancez `python scripts/sync_dont_wait_slide.py` pour propager le slide dans les autres fichiers (pages, partials).
4. **Ajouter/mettre à jour un asset** : ajoutez l’image/police/vidéo dans `src/assets/...` (pour le développement) puis copiez-la dans `assets/...` si c’est utilisé par les pages finales (elles pointent vers `../assets`). Pensez aussi à ajuster les références dans les CSS ou `layout.js`.
5. **Navigation & routes** : quand vous ajoutez une nouvelle page `src/pages/nouvelle.html`, ajoutez la règle correspondante dans `_redirects`, mettez à jour `sitemap.xml` et vérifiez `site.webmanifest` si nécessaire.

## Déploiement & métadonnées

- `_redirects` : 200 pour les pages marketing, 301 pour `/events-deals` → `/news` et `/visit` → `/locations`.
- `site.webmanifest` : décrit l’application PWA (nom court, icônes, orientation). Mettez à jour les liens si vous changez de domaine ou d’icône.
- `sitemap.xml` : liste toutes les pages publiques et les partials home/layout. Regénérez manuellement si vous ajoutez ou retirez des pages.
- `assets/favicon` + `/favicon` : fournissez les formats requis (ICO, SVG, PNG). Les pages peuvent référencer `favicon/favicon.ico` directement.

## Remarques

- Le dossier `src/app/` est une base Next/TSX incomplète (pas de `components/` ni `content/`). Il peut servir de référence pour une future refonte, mais n’est pas exécuté dans la version actuelle (aucun `package.json`, `node_modules` ou build step n’est fourni).
- Certains scripts (`src/scripts/locations.js`) sont présents mais non chargés. Ils reflètent la logique plutôt que la version exécutée (la page `locations.html` embarque sa propre implémentation inline). Conservez-les si vous envisagez un déport ou une refactorisation.
- Les styles `src/styles/nonhome-global.css` et `non-home-pages.css` forment le noyau “non-home”. Ajoutez vos règles spécifiques dans `src/pages/*.html` ou dans des CSS additionnels si un composant demande un override.

Pour toute mise à jour, gardez en tête la séparation entre **sources de développement (`src/`)** et **version finale (`assets/`, HTML racine)** : modifiez toujours les fichiers sous `src/` et répliquez ou adaptez les assets de sortie si nécessaire.

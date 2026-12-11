# Changelog — Fusion Navbar Card

🇫🇷 [Français](#français) · 🇬🇧 [English](#english)

## Français

### 1.7.2
- Correctif : la flèche retour des sous-vues ouvertes depuis la barre revient à la vue d'origine (et non plus à la première vue du tableau de bord). La carte marque désormais ses navigations comme le fait Home Assistant.

### 1.7.1
- Correctif : sur une vue juste un peu plus haute que l'écran, le défilement remontait tout seul en haut (la marge réservée aux barres disparaissait un instant à chaque mise à jour).

### 1.7.0
- Nouvelle option `label_position` (`below` / `right`) : libellé sous l'icône ou à sa droite ; à droite, la bulle englobe icône + libellé (#1).

### 1.6.1
- Correctif `auto_views` : une vue dont le chemin est vide (`path: ""`) renvoyait vers la vue principale ; l'onglet utilise maintenant l'index de la vue.

### 1.6.0
- Nouvelle option `hide_sidebar` (`never`, `always`, `mobile`, `desktop`) : masque la sidebar native de HA, comme kiosk-mode. Elle revient en mode édition ; le bouton Menu de la barre l'affiche à la demande ; le bouton menu natif et le glissement de l'application sont bloqués.

### 1.5.1
- Une tuile reliée à une entité, sans icône définie, prend l'icône par défaut de l'entité (domaine, classe, état).
- README : section détaillée sur les sous-menus, avec 8 exemples, et explication des options YAML uniquement.

### 1.5.0
- **Éditeur visuel : gestion des sous-menus.** Cadre « Sous-menu » dans chaque onglet, avec boutons *Tuile entité*, *Tuile lien* et *Dossier* (sous-niveau, jusqu'à 3 niveaux), et compteur « Sous-menu · n » sur les onglets.
- **Couleurs personnalisées** : pipette 🎨 à côté de chaque sélecteur de couleur (accent, onglet, couleur si active, pastille, neumorphisme), et bouton ✕ pour effacer.
- **Interface traduite en anglais** (éditeur et textes de la barre) ; la langue suit le profil HA.
- Correctif : l'éditeur ne gardait que la dernière modification d'un formulaire, et modifier un onglet pouvait effacer son sous-menu.
- README en anglais (`README.en.md`) et changelog dans ce fichier.

### 1.4.0
- Nouvelle portée `dashboard_main` : « Toutes les vues sauf les sous-vues ». Elle s'applique aussi à une barre reprise avec `from`.

### 1.3.1
- Correctif kiosk-mode : un lien contenant `disable_km` recharge la page, sinon kiosk-mode gardait le header masqué en édition.
- `glass_tone: auto` détecte un thème sombre d'après ses couleurs (ex. un thème sombre choisi alors que HA est en mode clair).
- Une couleur « aucune » (`none`) choisie dans l'éditeur est ignorée.

### 1.3.0
- Option `bubble_width` / `bubble_width_px`.
- Style « Verre poli » : meilleur contraste de l'onglet sélectionné en teinte sombre et claire ; icônes des tuiles actives contrastées automatiquement.
- La bulle s'affiche aussi avec `animation: none`, sans transition.

### 1.2.1
- Correctif : en barre latérale repliée, les icônes étaient coupées avec `shape: pill` ou les styles neumorphisme.
- La barre latérale reprend les effets de chaque style (verre, neumorphisme, plein, contour, minimal) ; la bulle suit la largeur pendant le repli.

### 1.2.0
- Style `glass` refait d'après le code de holm-navbar-card (`glass_tone`).
- Nouvelle position `sidebar_left` / `sidebar_right` façon sidebar HA.
- Animations de translation (`animation`).
- `kind: edit` ouvre l'édition sur la vue courante, avec `disable_kiosk_mode`.
- Correctif : un lien avec des paramètres `?…` n'est plus sélectionné sur la page d'accueil.

### 1.1.0
- 5 nouveaux styles : neumorphisme (relief), neumorphisme (creusé), plein, contour, minimal. Options `neu_color` et `neu_depth`.

### 1.0.0
- Première version.

## English

### 1.7.2
- Fix: the back arrow of subviews opened from the bar returns to the view you came from (instead of the dashboard's first view). The card now tags its navigations the way Home Assistant does.

### 1.7.1
- Fix: on a view only slightly taller than the screen, scrolling jumped back to the top (the space reserved for the bars briefly disappeared on every update).

### 1.7.0
- New `label_position` option (`below` / `right`): label under the icon or to its right; on the right, the bubble wraps icon + label (#1).

### 1.6.1
- `auto_views` fix: a view with an empty path (`path: ""`) led to the main view; the tab now uses the view index.

### 1.6.0
- New `hide_sidebar` option (`never`, `always`, `mobile`, `desktop`): hides the native HA sidebar, like kiosk-mode. It comes back in edit mode; the bar's Menu button shows it on demand; the native menu button and the app swipe are blocked.

### 1.5.1
- A tile linked to an entity with no icon set uses the entity's default icon (domain, class, state).
- README: detailed sub-menu section with 8 examples, and explanation of YAML-only options.

### 1.5.0
- **Visual editor: sub-menu management.** A “Sub-menu” frame in each tab, with *Entity tile*, *Link tile* and *Folder* buttons (sub-level, up to 3 levels), and a “Sub-menu · n” counter on tabs.
- **Custom colors**: a 🎨 color picker next to every color selector (accent, tab, active color, badge, neumorphism), plus a ✕ button to clear.
- **English interface** (editor and bar texts); the language follows the HA profile.
- Fix: the editor only kept the last change made in a form, and editing a tab could erase its sub-menu.
- English README (`README.en.md`) and changelog in this file.

### 1.4.0
- New scope `dashboard_main`: “All views except subviews”. It also applies to a bar reused with `from`.

### 1.3.1
- kiosk-mode fix: a link containing `disable_km` reloads the page; otherwise kiosk-mode kept the header hidden in edit mode.
- `glass_tone: auto` detects a dark theme from its actual colors (e.g. a dark theme selected while HA is in light mode).
- A “none” color picked in the editor is ignored.

### 1.3.0
- `bubble_width` / `bubble_width_px` option.
- “Polished glass” style: better contrast of the selected tab in dark and light tints; active tile icons get automatic contrast.
- The bubble is also shown with `animation: none`, without transition.

### 1.2.1
- Fix: in a collapsed sidebar, icons were clipped with `shape: pill` or the neumorphism styles.
- The sidebar uses the effects of each style (glass, neumorphism, solid, outline, minimal); the bubble follows the width while collapsing.

### 1.2.0
- `glass` style rebuilt from the holm-navbar-card code (`glass_tone`).
- New `sidebar_left` / `sidebar_right` position, HA sidebar style.
- Sliding animations (`animation`).
- `kind: edit` opens edit mode on the current view, with `disable_kiosk_mode`.
- Fix: a link with `?…` parameters is no longer selected on the home view.

### 1.1.0
- 5 new styles: neumorphism (raised), neumorphism (inset), solid, outline, minimal. `neu_color` and `neu_depth` options.

### 1.0.0
- First release.

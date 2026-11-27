# 🧭 Fusion Navbar Card — v1.4.0

Barre de navigation pour Home Assistant qui **remplace le header** : onglets, sous-menus, pastilles, états d'entités, barre latérale, animations. Une seule carte par tableau de bord.

Inspirée de [holm-navbar-card](https://github.com/kaaribou/holm-navbar-card) (kaaribou) et [navbar-card](https://github.com/joseluis9595/lovelace-navbar-card) (joseluis9595).

Barre de navigation qui remplace le header de Home Assistant. Elle reprend le meilleur de **holm-navbar-card** et de **navbar-card** et corrige leurs défauts.

| Problème d'origine | Solution dans Fusion |
|---|---|
| holm : il faut copier la carte dans **chaque vue**, et `navbar_id` est fragile | **Une seule carte** par tableau de bord : elle s'affiche sur toutes les vues, même si la page est rechargée directement sur une autre vue |
| holm : la barre disparaît quand on change de tableau de bord (issue #7) | La barre est remontée à chaque changement d'URL, dans le tableau de bord courant |
| holm : la barre est centrée sur l'écran et pas sur la zone de contenu (issue #11), sans réglage de largeur | Centrage sur la **zone de contenu** (la sidebar est prise en compte), largeur `auto` / `full` / `fixed`, alignement réglable |
| holm : couleurs de verre imposées | **Thème HA** par défaut (fond, bordure, rayon et ombre de carte du thème, y compris le thème propre à une vue). Verre dépoli en option |
| navbar-card : il faut card-mod pour masquer le header, et `top: 64px` est codé en dur pour une 2ᵉ barre | `hide_header` est intégré. Les barres s'empilent automatiquement sous le header ou sous une autre barre |
| navbar-card : templates JS lourds `[[[ ]]]` pour changer d'icône selon un état | Déclaratif : `entity` + `active_icon` / `active_color`. Templates **Jinja natifs** HA si besoin |
| navbar-card : éditeur cassé par les changements du frontend HA (ha-combo-box) | L'éditeur n'utilise que `ha-form` et des sélecteurs standards |
| Header masqué : on ne peut plus sortir du mode édition | Le header **revient automatiquement en mode édition** et la barre se masque |
| Header masqué : plus de bouton retour sur les sous-vues | Un bouton Retour est ajouté automatiquement sur les sous-vues |
| Header masqué alors que la barre est cachée par une condition | Le header n'est masqué **que si la barre est réellement affichée** |

## Fonctions
- Onglets : vue (URL absolue ou relative, ex. `lumieres`), lien externe, action, entité.
- Onglets générés automatiquement depuis les vues (`auto_views`), ou mélangés avec des onglets manuels.
- Boutons système qui remplacent le header : menu latéral, recherche, Assist, modifier le tableau de bord, retour.
- Sous-menus de tuiles à l'appui long (jusqu'à 3 niveaux, avec fil d'Ariane, Échap et retour). Tuiles reliées à une entité avec leur état, cartes Lovelace possibles dans un sous-menu (`popup_cards`).
- Pastilles : nombre d'entités actives, valeur numérique, point si l'entité est active, ou template Jinja.
- Icône et couleur selon l'état d'une entité.
- Visibilité standard HA (onglet Visibilité de l'éditeur) appliquée à la barre. `admin_only`, `users` et `visibility` par onglet.
- Disposition standard HA (onglet Disposition). En dehors du mode édition, la carte est invisible dans la grille.
- Barre secondaire propre à une vue (`scope: view`), empilée sous la barre principale.
- Reprise de la barre d'un autre tableau de bord (`from: dashboard-home`).
- Mobile : en bas ou en haut, flottante ou ancrée, masquée au défilement. Ordinateur : en haut, en bas, à gauche, à droite ou masquée.
- Marge automatique du contenu (la barre ne cache rien).
- Retour haptique dans l'application mobile. CSS libre (`styles`).

## Installation

### HACS (dépôt personnalisé)
1. HACS → ⋮ → **Dépôts personnalisés** → URL `https://github.com/freddye83/fusion-navbar-card`, catégorie **Tableau de bord**.
2. Recherche **Fusion Navbar Card** → **Télécharger**, puis Ctrl + F5.

### Manuelle
1. Copie `fusion-navbar-card.js` dans `/config/www/fusion-navbar-card/` (via Samba, File editor ou Studio Code Server). Crée le dossier s'il n'existe pas.
2. **Paramètres → Tableaux de bord → ⋮ → Ressources → Ajouter une ressource**
   - URL : `/local/fusion-navbar-card/fusion-navbar-card.js?v=1.4.0`
   - Type : **Module JavaScript**
3. Recharge la page avec Ctrl + F5. Dans l'application mobile : Paramètres de l'appli → Débogage → Vider le cache du frontend.
4. À chaque mise à jour : remplace le fichier et incrémente `?v=` dans l'URL de la ressource.

> Si une autre barre (holm-navbar-card, navbar-card…) reste active sur le même tableau de bord, deux barres s'afficheront. Supprime toutes ses copies.

## Options de la carte
| Clé | Valeurs | Défaut |
|---|---|---|
| `scope` | `dashboard` (toutes les vues), `dashboard_main` (toutes les vues sauf les sous-vues : sur une sous-vue, la barre disparaît et le header natif revient, avec sa flèche retour), `view` (cette vue) | `dashboard` |
| `hide_header` | `never`, `always`, `mobile`, `desktop` | `never` |
| `auto_views` | génère les onglets depuis les vues | `false` |
| `subview_back` | bouton Retour sur les sous-vues | `true` |
| `auto_padding` | marge automatique du contenu | `true` |
| `hide_in_edit` | masque la barre en mode édition | `true` |
| `from` / `from_id` | reprend la barre d'un autre tableau de bord (et son `id`) | — |
| `id` | identifiant de cette barre, pour `from_id` | — |
| `order` | ordre d'empilement | `0` |
| `style` | `theme`, `glass`, `neumorphism`, `neumorphism_flat`, `solid`, `outline`, `minimal` | `theme` |
| `neu_color` / `neu_depth` | couleur de base et profondeur du relief (neumorphisme) | fond du thème / 6 px |
| `shape` | `rounded`, `pill`, `square` | `rounded` |
| `size` | `small`, `normal`, `large`, `xlarge` | `normal` |
| `labels` / `desktop_labels` | `active`, `all`, `none` | `active` |
| `accent` | couleur (nom HA, #hex, `var(--…)`) | `--primary-color` |
| `width` / `width_px` / `align` | `auto` `full` `fixed` / px / `center` `start` `end` | `auto` / 640 / `center` |
| `mobile_position` / `mobile_style` | `bottom` `top` / `floating` `docked` | `bottom` / `floating` |
| `desktop_position` | `bottom`, `top`, `left`, `right`, `sidebar_left`, `sidebar_right`, `hidden` | `bottom` |
| `sidebar_title` / `sidebar_width` / `sidebar_collapsed` | barre latérale : titre (défaut : nom du tableau de bord), largeur, réduite par défaut | — / 256 / `false` |
| `glass_tone` | teinte du verre : `auto` (d'après les couleurs réelles du thème actif, y compris un thème de vue), `dark`, `light` | `auto` |
| `animation` | `spring` (ressort), `smooth`, `none` | `spring` |
| `bubble_width` / `bubble_width_px` | largeur de la bulle de sélection : `auto` (autour de l'icône), `item` (onglet entier, libellé compris), `custom` (largeur en px, centrée sur l'icône ; en barre latérale, depuis le bord ; en `minimal`, longueur du trait) | `auto` / 64 |
| `breakpoint` | seuil mobile / ordinateur, en px | `768` |
| `auto_hide`, `haptic` | booléens | `false`, `true` |
| `panel_width`, `cards_columns`, `cards_position` | sous-menus | `normal`, 1, `top` |
| `styles` | CSS injecté dans la barre | — |
| `visibility` | conditions standard HA | — |

### Onglet (`routes[]`) et tuile (`popup[]`)
`kind` (`link` par défaut, `menu`, `search`, `assist`, `edit`, `back`), `disable_kiosk_mode` (pour `kind: edit`), `label`, `icon`, `image`, `url`, `color`, `entity`, `active_icon`, `active_color`, `active_state`, `badge` { `entities` | `entity` | `template`, `color`, `count`, `active_state` }, `tap_action`, `hold_action`, `double_tap_action`, `popup`, `popup_cards`, `admin_only`, `users`, `visibility`, `hidden` (template), `selected` (template), `search_mode`, `show_state` (tuiles).

`label`, `icon`, `color`, `url`, `hidden`, `selected` et `badge.template` acceptent un template Jinja (`{{ … }}`).

Comportement : un appui suit `tap_action`, sinon `url`, sinon ouvre le sous-menu, sinon la fiche de l'entité. Un appui long ouvre le sous-menu s'il existe, sinon `hold_action`.

## Exemples

### Barre principale qui remplace le header
À placer **une seule fois**, dans n'importe quelle vue du tableau de bord.

```yaml
type: custom:fusion-navbar-card
scope: dashboard_main
hide_header: always
style: glass
accent: "#26c6da"
desktop_position: top
mobile_style: docked
routes:
  - label: Accueil
    icon: mdi:home
    url: /mon-dashboard
  - label: Lumières
    icon: mdi:lightbulb-group
    url: lumieres          # relatif au tableau de bord courant
    badge:
      entities:
        - light.salon
        - light.cuisine
    popup:
      - label: Salon
        entity: light.salon
      - label: Cuisine
        entity: light.cuisine
  - label: Caméras
    icon: mdi:cctv
    url: cameras
  - kind: menu
    icon: mdi:menu
    label: Menu
  - kind: edit
    icon: mdi:pencil
    label: Modifier
    admin_only: true
```

### Onglets générés depuis les vues
```yaml
type: custom:fusion-navbar-card
auto_views: true
hide_header: always
```

### Barre latérale façon HA (ordinateur)
```yaml
type: custom:fusion-navbar-card
hide_header: desktop
auto_views: true
desktop_position: sidebar_left
```

### Barre secondaire propre à une vue, avec icône selon l'état
```yaml
type: custom:fusion-navbar-card
scope: view
desktop_position: left
shape: pill
labels: all
routes:
  - label: Portail
    icon: mdi:gate
    active_icon: mdi:gate-open
    entity: binary_sensor.portail
    active_color: var(--primary-color)
    tap_action:
      action: toggle
      entity: switch.portail
```

### Reprendre la barre d'un autre tableau de bord
```yaml
type: custom:fusion-navbar-card
from: mon-dashboard
```

## Limites connues (v1.0.0)
- Les boutons **Recherche** et **Assist** passent par des événements internes du frontend HA. Ils marchent sur les versions actuelles, mais une évolution du frontend peut les casser.
- Les cartes dans un sous-menu (`popup_cards`) se configurent en YAML uniquement.
- Pas de mini-lecteur Music Assistant (fonction propre à HOLM Music Card).

## Styles
| `style` | Rendu |
|---|---|
| `theme` | Carte du thème HA (fond, bordure, rayon, ombre) |
| `glass` | Verre poli : teinte sombre ou claire (`glass_tone`), reflet, bulle lumineuse. L'onglet sélectionné reste contrasté (icône éclaircie ou assombrie, libellé ombré) |
| `neumorphism` | Barre en relief, onglet actif enfoncé. Tuiles des sous-menus en relief |
| `neumorphism_flat` | Barre creusée, onglet actif en relief |
| `solid` | Fond couleur d'accent, icônes en couleur de texte primaire |
| `outline` | Transparent avec bordure, onglet actif cerclé |
| `minimal` | Sans fond ni bordure, onglet actif souligné |

Le neumorphisme utilise `--primary-background-color` du thème : la barre se confond avec le fond et le relief est calculé automatiquement, en clair comme en sombre. Si ton fond est une image ou un dégradé, fixe `neu_color` (ex. `"#e0e5ec"`). Pour un réglage fin, tu peux surcharger `--fnb-neu-light`, `--fnb-neu-dark` et `--fnb-neu-blur` dans `styles` (`:host { … }`).

## Bouton d'édition
`kind: edit` ouvre le mode édition **sur la vue courante** et n'est jamais affiché comme sélectionné. Avec `disable_kiosk_mode: true`, il ouvre `?disable_km&edit=1` en **rechargeant la page** : kiosk-mode ne lit `disable_km` qu'au chargement, et laisse alors le header visible pour enregistrer. Tout lien contenant `disable_km` recharge aussi la page. Sans cette option, il active directement le mode édition de HA.

Plus généralement, un lien avec des paramètres (`?…`) n'est actif que si ces paramètres sont aussi dans l'URL courante.

## Barre latérale (`sidebar_left` / `sidebar_right`)
Sur ordinateur, la barre prend la place d'une sidebar façon HA : pleine hauteur, collée au bord de la zone de contenu, avec un en-tête (bouton réduire / déployer et titre) et des lignes icône + libellé. Les pastilles sont à droite. Les boutons système (menu, recherche, Assist, modifier) sont regroupés en bas. Réduite, elle fait 56 px de large ; ce choix est mémorisé sur l'appareil. Avec `style: theme`, elle prend les couleurs de sidebar du thème (`--sidebar-background-color`, `--sidebar-selected-icon-color`…). Avec les autres styles, elle reprend leurs effets sur toute la ligne : bulle lumineuse et icônes qui brillent en `glass`, ligne enfoncée en `neumorphism`, surlignage en `solid`, contour en `outline`, trait vertical en `minimal`. La bulle glisse d'une ligne à l'autre et suit la largeur pendant le repli. Sur mobile, elle redevient une barre en bas ou en haut.

## Animations (`animation`)
- La bulle de sélection **glisse** d'un onglet à l'autre (ressort façon holm, ou fluide), pour tous les styles. En `minimal`, c'est le soulignement qui glisse.
- L'icône du nouvel onglet rebondit et son libellé apparaît en glissant.
- La barre entre en glissant depuis son bord, et se cache ou réapparaît au défilement si `auto_hide` est activé.
- Le sous-menu s'ouvre en ressort depuis l'onglet, les tuiles arrivent en cascade, et les niveaux glissent à gauche ou à droite.
- La barre latérale s'élargit ou se réduit en douceur.
- Les états d'un sous-menu ouvert se mettent à jour sans rejouer les animations.

## Historique
- **1.4.0** — Nouvelle portée `dashboard_main` : « Toutes les vues sauf les sous-vues ». Elle s'applique aussi à une barre reprise avec `from`.
- **1.3.1** — Correctif kiosk-mode : un lien contenant `disable_km` recharge la page, sinon kiosk-mode gardait le header masqué en édition. `glass_tone: auto` détecte un thème sombre d'après ses couleurs (ex. un thème sombre choisi alors que HA est en mode clair). Une couleur « aucune » (`none`) choisie dans l'éditeur est ignorée.
- **1.3.0** — Option `bubble_width` / `bubble_width_px`. Style « Verre poli » : meilleur contraste de l'onglet sélectionné en teinte sombre et claire, icônes des tuiles actives contrastées automatiquement. La bulle s'affiche aussi avec `animation: none`, sans transition.
- **1.2.1** — Correctif : en barre latérale repliée, les icônes étaient coupées avec `shape: pill` ou les styles neumorphisme. La barre latérale reprend maintenant les effets de chaque style (verre, neumorphisme, plein, contour, minimal), et la bulle suit la largeur pendant le repli.
- **1.2.0** — Style `glass` refait d'après le code de holm-navbar-card (`glass_tone`). Nouvelle position `sidebar_left` / `sidebar_right` façon sidebar HA. Animations de translation (`animation`). `kind: edit` ouvre l'édition sur la vue courante, avec `disable_kiosk_mode`. Correctif : un lien avec des paramètres `?…` n'est plus sélectionné sur la page d'accueil.
- **1.1.0** — 5 nouveaux styles : neumorphisme (relief), neumorphisme (creusé), plein, contour, minimal. Options `neu_color` et `neu_depth`.
- **1.0.0** — Première version.

## Licence
MIT

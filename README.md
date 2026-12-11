# 🧭 Fusion Navbar Card — v1.7.2

🇫🇷 Français · [🇬🇧 English](README.en.md) · [Changelog](CHANGELOG.md)

Barre de navigation pour Home Assistant qui **remplace le header** : onglets, sous-menus, pastilles, états d'entités, barre latérale, animations. Une seule carte par tableau de bord.

![Fusion Navbar Card](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/glass-dark.png)

Inspirée de [holm-navbar-card](https://github.com/kaaribou/holm-navbar-card) (kaaribou) et [navbar-card](https://github.com/joseluis9595/lovelace-navbar-card) (joseluis9595).

Barre de navigation qui remplace le header de Home Assistant. Elle reprend le meilleur de **holm-navbar-card** et de **navbar-card** et corrige leurs défauts.

| Problème d'origine | Solution dans Fusion |
|---|---|
| holm : il faut copier la carte dans **chaque vue**, et `navbar_id` est fragile | **Une seule carte** par tableau de bord : elle s'affiche sur toutes les vues, même si la page est rechargée directement sur une autre vue |
| holm : la barre disparaît quand on change de tableau de bord (issue #7) | La barre est remontée à chaque changement d'URL, dans le tableau de bord courant |
| holm : la barre est centrée sur l'écran et pas sur la zone de contenu (issue #11), sans réglage de largeur | Centrage sur la **zone de contenu** (la sidebar est prise en compte), largeur `auto` / `full` / `fixed`, alignement réglable |
| holm : couleurs de verre imposées | **Thème HA** par défaut (fond, bordure, rayon et ombre de carte du thème, y compris le thème propre à une vue). Verre poli en option |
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
   - URL : `/local/fusion-navbar-card/fusion-navbar-card.js?v=1.7.2`
   - Type : **Module JavaScript**
3. Recharge la page avec Ctrl + F5. Dans l'application mobile : Paramètres de l'appli → Débogage → Vider le cache du frontend.
4. À chaque mise à jour : remplace le fichier et incrémente `?v=` dans l'URL de la ressource.

> Si une autre barre (holm-navbar-card, navbar-card…) reste active sur le même tableau de bord, deux barres s'afficheront. Supprime toutes ses copies.

## Options de la carte
| Clé | Valeurs | Défaut |
|---|---|---|
| `scope` | `dashboard` (toutes les vues), `dashboard_main` (toutes les vues sauf les sous-vues : sur une sous-vue, la barre disparaît et le header natif revient, avec sa flèche retour), `view` (cette vue) | `dashboard` |
| `hide_header` | `never`, `always`, `mobile`, `desktop` | `never` |
| `hide_sidebar` | masque la sidebar native de HA : `never`, `always`, `mobile`, `desktop` | `never` |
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
| `label_position` | `below` (sous l'icône), `right` (à droite de l'icône ; la bulle englobe alors icône + libellé) | `below` |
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

Dans un sous-menu, une tuile avec une `url` navigue ; une tuile avec une `entity` l'allume / l'éteint (lumière, interrupteur, volet…), lance un script / une scène ou appuie sur un bouton, sinon ouvre sa fiche ; un appui long ouvre toujours la fiche ; une tuile avec son propre `popup` ouvre un sous-niveau.

## Sous-menus (`popup`) en détail

![Sous-menu](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/submenu.png)

Un sous-menu est une **liste de tuiles attachée à un onglet**, sous la clé `popup`. Il s'affiche dans un panneau au-dessus de la barre (ou à côté d'une barre latérale), avec un fil d'Ariane, un bouton retour et un bouton fermer. Échap ou un clic à côté ferme le panneau.

### Ouvrir le sous-menu
| L'onglet a… | Appui court | Appui long (½ s) |
|---|---|---|
| une `url` et un `popup` | navigue vers la vue | ouvre le sous-menu |
| un `popup` sans `url` ni `tap_action` | ouvre le sous-menu | ouvre le sous-menu |
| un `tap_action` et un `popup` | exécute l'action | ouvre le sous-menu |

### Ce que fait une tuile
| La tuile a… | Appui court | Appui long |
|---|---|---|
| `tap_action` | exécute l'action (le panneau se ferme seulement pour `navigate` / `url`) | `hold_action`, sinon fiche de l'entité |
| `url` | navigue et ferme le panneau | fiche de l'entité si `entity`, sinon ouvre son `popup` |
| son propre `popup` (dossier) | ouvre le sous-niveau (flèche › sur la tuile) | idem |
| `entity` seule | `light`, `switch`, `fan`, `cover`, `input_boolean`, `automation`, `siren`, `humidifier`, `valve`, `group` : bascule · `script`, `scene` : lance · `button`, `input_button` : appuie · autres : fiche | fiche de l'entité |

Sans icône définie, une tuile reliée à une entité prend l'icône par défaut de cette entité (selon son domaine et son état). Une tuile reliée à une entité affiche son **état formaté** (« Allumé », « 21,5 °C »…) et se colore quand l'entité est active. Les états se mettent à jour en direct, panneau ouvert.

### Clés d'une tuile
`label`, `icon`, `entity`, `url`, `color`, `active_icon`, `active_color`, `active_state`, `show_state` (`false` pour masquer l'état), `tap_action`, `hold_action`, `popup` (sous-niveau), `popup_cards`, `admin_only`, `users`, `visibility`. Sans `label`, la tuile prend le nom de l'entité ; sans `icon`, l'icône de l'entité.

### Exemple 1 — Lumières : appui court = la vue, appui long = les interrupteurs
```yaml
routes:
  - label: Lumières
    icon: mdi:lightbulb-group
    url: lumieres
    badge:
      entities: [light.salon, light.cuisine, light.terrasse]
    popup:
      - entity: light.salon
      - entity: light.cuisine
      - label: Terrasse
        entity: light.terrasse
        color: amber
```

### Exemple 2 — Onglet « Maison » sans lien : un appui ouvre directement le sous-menu
```yaml
  - label: Maison
    icon: mdi:home-variant
    popup:
      - label: Volets
        icon: mdi:window-shutter
        url: volets
      - label: Chauffage
        icon: mdi:radiator
        url: chauffage
      - label: Alarme
        entity: alarm_control_panel.maison
```

### Exemple 3 — Dossiers sur 3 niveaux
Le fil d'Ariane affiche « Lumières › Intérieur › Étage ».
```yaml
  - label: Lumières
    icon: mdi:lightbulb-group
    popup:
      - label: Intérieur
        icon: mdi:sofa
        popup:
          - entity: light.salon
          - entity: light.cuisine
          - label: Étage
            icon: mdi:stairs-up
            popup:
              - entity: light.chambre
              - entity: light.bureau
      - label: Extérieur
        icon: mdi:tree
        popup:
          - entity: light.porche
          - entity: light.jardin
```

### Exemple 4 — Scènes, scripts et actions
Une scène ou un script se lance d'un appui. Avec `tap_action`, le panneau reste ouvert, sauf pour `navigate` et `url`.
```yaml
  - label: Ambiances
    icon: mdi:palette
    popup:
      - entity: scene.soiree_film
        icon: mdi:movie-open
      - entity: script.tout_eteindre
        icon: mdi:power
        color: red
      - label: Salon 30 %
        icon: mdi:brightness-4
        tap_action:
          action: perform-action
          perform_action: light.turn_on
          target:
            entity_id: light.salon
          data:
            brightness_pct: 30
      - label: Réglages lumières
        icon: mdi:cog
        tap_action:
          action: navigate
          navigation_path: /config/entities?search=light
```

### Exemple 5 — Icône et couleur selon l'état
```yaml
  - label: Ouvrants
    icon: mdi:door
    popup:
      - label: Portail
        entity: binary_sensor.portail
        icon: mdi:gate
        active_icon: mdi:gate-open
        active_color: orange
        tap_action:
          action: toggle
          entity: switch.portail_commande
      - label: Garage
        entity: cover.garage
        active_state: [open, opening]
        active_color: red
      - label: Pompe piscine
        entity: switch.pompe
        show_state: false
```

### Exemple 6 — Cartes Lovelace dans un sous-menu (`popup_cards`)
Toute carte Lovelace, y compris une carte personnalisée, peut s'afficher dans le panneau, au-dessus ou au-dessous des tuiles. Sans tuile, le panneau n'affiche que les cartes. Les cartes reçoivent les états en direct ; elles sont détachées à la fermeture, ce qui arrête par exemple le flux d'une caméra.
```yaml
  - label: Caméras
    icon: mdi:cctv
    url: cameras
    popup_cards:
      - type: picture-entity
        entity: camera.portail
      - type: picture-entity
        entity: camera.jardin
```
Réglages du panneau, au niveau de la carte :
```yaml
panel_width: large      # narrow, normal, large, xlarge, full
cards_columns: 2        # 1 à 3
cards_position: bottom  # top (défaut) ou bottom, par rapport aux tuiles
```

### Exemple 7 — Tuiles et cartes mélangées
```yaml
  - label: Piscine
    icon: mdi:pool
    popup:
      - entity: switch.pompe
      - entity: light.piscine
      - entity: sensor.temperature_eau
    popup_cards:
      - type: thermostat
        entity: climate.pac_piscine
```

### Exemple 8 — Tuiles réservées
```yaml
    popup:
      - label: Redémarrer HA
        icon: mdi:restart
        admin_only: true
        tap_action:
          action: perform-action
          perform_action: homeassistant.restart
          confirmation:
            text: Redémarrer Home Assistant ?
      - label: Mode nuit
        entity: input_boolean.mode_nuit
        users: [Eric]          # nom ou id d'utilisateur
      - label: Arrosage
        entity: switch.arrosage
        visibility:
          - condition: state
            entity: binary_sensor.pluie
            state: "off"
```

### Dans l'éditeur visuel
Déplie un onglet ; le cadre **Sous-menu** se trouve sous ses réglages. **Tuile entité**, **Tuile lien** et **Dossier** ajoutent une tuile ; chaque tuile se déplie et se règle comme un onglet (libellé, icône, entité, lien, couleurs, actions…). Se saisissent en YAML (éditeur de code de la carte) : `popup_cards`, `cards_columns`, `cards_position`, et pour les tuiles `users`, `visibility` et `active_state`.

### Pourquoi certaines options sont en YAML
L'éditeur visuel n'utilise que les composants publics et stables de Home Assistant (`ha-form`, sélecteurs). Éditer une carte Lovelace complète dans une autre carte demande les éditeurs internes de HA (`hui-card-element-editor`, sélecteur de cartes), qui changent souvent d'une version à l'autre : c'est ce genre de dépendance qui a cassé l'éditeur de navbar-card en 2026.1. Les conditions de visibilité par tuile ont le même problème : HA ne fournit pas leur éditeur comme sélecteur réutilisable.

## Éditeur visuel
- **Général**, **Apparence**, **Position & comportement** : toutes les options de la barre.
- **Couleurs** : chaque couleur (accent, couleur d'onglet, couleur si active, pastille, base du neumorphisme) se choisit dans les couleurs du thème **ou** avec la pipette 🎨 pour une couleur personnalisée ; ✕ efface.
- **Onglets** : ajout (onglet, menu, recherche, Assist, modifier), déplacement ↑↓, duplication, suppression. Une pastille « Sous-menu · n » indique les onglets qui ont des tuiles.
- **Sous-menus** : dans un onglet déplié, le cadre **Sous-menu** liste ses tuiles. Boutons **Tuile entité** (allume / éteint d'un appui), **Tuile lien** (ouvre une vue) et **Dossier** (ouvre un sous-niveau, jusqu'à 3 niveaux). Chaque tuile se déplie et se règle comme un onglet.
- Interface en français ou en anglais selon la langue de ton profil HA.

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

## Limites connues
- Les boutons **Recherche** et **Assist** passent par des événements internes du frontend HA. Ils marchent sur les versions actuelles, mais une évolution du frontend peut les casser.
- Les cartes Lovelace dans un sous-menu (`popup_cards`) se configurent en YAML uniquement (les tuiles se gèrent dans l'éditeur visuel).
- Pas de mini-lecteur Music Assistant (fonction propre à HOLM Music Card).

## Styles
![Styles](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/styles.png)

| `style` | Rendu |
|---|---|
| `theme` | Carte du thème HA (fond, bordure, rayon, ombre) |
| `glass` | Verre poli : teinte sombre ou claire (`glass_tone`), reflet, bulle lumineuse. L'onglet sélectionné reste contrasté (icône éclaircie ou assombrie, libellé ombré) |
| `neumorphism` | Barre en relief, onglet actif enfoncé. Tuiles des sous-menus en relief |
| `neumorphism_flat` | Barre creusée, onglet actif en relief |
| `solid` | Fond couleur d'accent, icônes en couleur de texte primaire |
| `outline` | Transparent avec bordure, onglet actif cerclé |
| `minimal` | Sans fond ni bordure, onglet actif souligné |

Libellés à droite (`label_position: right`), avec `labels: active` ou `labels: all` :

![Libellés à droite](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/labels-right.png)

Le neumorphisme utilise `--primary-background-color` du thème : la barre se confond avec le fond et le relief est calculé automatiquement, en clair comme en sombre. Si ton fond est une image ou un dégradé, fixe `neu_color` (ex. `"#e0e5ec"`). Pour un réglage fin, tu peux surcharger `--fnb-neu-light`, `--fnb-neu-dark` et `--fnb-neu-blur` dans `styles` (`:host { … }`).

## Remplacer kiosk-mode (`hide_header` + `hide_sidebar`)
La carte peut masquer le **header** et la **sidebar native** de HA, sans kiosk-mode ni card-mod :
```yaml
type: custom:fusion-navbar-card
hide_header: always
hide_sidebar: always
routes:
  # …
  - kind: menu        # affiche la sidebar à la demande
    icon: mdi:menu
    label: Menu
  - kind: edit        # mode édition, header et sidebar reviennent
    icon: mdi:pencil
    label: Modifier
    admin_only: true
```
- Le masquage ne s'applique que sur les tableaux de bord qui ont la barre, et **seulement quand la barre est affichée** (une condition de visibilité fausse rend header et sidebar).
- En **mode édition**, le header et la sidebar reviennent automatiquement, sans rechargement ni `?disable_km`.
- Le bouton **Menu** de la barre (`kind: menu`) affiche la sidebar ; un 2ᵉ appui ou un changement de page la masque à nouveau. Le bouton menu natif et le glissement depuis le bord de l'application mobile sont bloqués.
- Sur la page Paramètres ou tout autre panneau sans barre, la sidebar est visible normalement.

Si tu utilisais kiosk-mode seulement pour ça, retire sa configuration (`kiosk_mode:` du tableau de bord) ou sa ressource, puis recharge la page.

## Bouton d'édition
`kind: edit` ouvre le mode édition **sur la vue courante** et n'est jamais affiché comme sélectionné. Avec `disable_kiosk_mode: true`, il ouvre `?disable_km&edit=1` en **rechargeant la page** : kiosk-mode ne lit `disable_km` qu'au chargement, et laisse alors le header visible pour enregistrer. Tout lien contenant `disable_km` recharge aussi la page. Sans cette option, il active directement le mode édition de HA.

Plus généralement, un lien avec des paramètres (`?…`) n'est actif que si ces paramètres sont aussi dans l'URL courante.

## Barre latérale (`sidebar_left` / `sidebar_right`)
![Barre latérale](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/sidebar.png)

Sur ordinateur, la barre prend la place d'une sidebar façon HA : pleine hauteur, collée au bord de la zone de contenu, avec un en-tête (bouton réduire / déployer et titre) et des lignes icône + libellé. Les pastilles sont à droite. Les boutons système (menu, recherche, Assist, modifier) sont regroupés en bas. Réduite, elle fait 56 px de large ; ce choix est mémorisé sur l'appareil. Avec `style: theme`, elle prend les couleurs de sidebar du thème (`--sidebar-background-color`, `--sidebar-selected-icon-color`…). Avec les autres styles, elle reprend leurs effets sur toute la ligne : bulle lumineuse et icônes qui brillent en `glass`, ligne enfoncée en `neumorphism`, surlignage en `solid`, contour en `outline`, trait vertical en `minimal`. La bulle glisse d'une ligne à l'autre et suit la largeur pendant le repli. Sur mobile, elle redevient une barre en bas ou en haut.

## Animations (`animation`)
- La bulle de sélection **glisse** d'un onglet à l'autre (ressort façon holm, ou fluide), pour tous les styles. En `minimal`, c'est le soulignement qui glisse.
- L'icône du nouvel onglet rebondit et son libellé apparaît en glissant.
- La barre entre en glissant depuis son bord, et se cache ou réapparaît au défilement si `auto_hide` est activé.
- Le sous-menu s'ouvre en ressort depuis l'onglet, les tuiles arrivent en cascade, et les niveaux glissent à gauche ou à droite.
- La barre latérale s'élargit ou se réduit en douceur.
- Les états d'un sous-menu ouvert se mettent à jour sans rejouer les animations.

## Licence
MIT

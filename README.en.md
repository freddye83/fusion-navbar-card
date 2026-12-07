# 🧭 Fusion Navbar Card — v1.7.0

[🇫🇷 Français](README.md) · 🇬🇧 English · [Changelog](CHANGELOG.md)

Navigation bar for Home Assistant that **replaces the header**: tabs, sub-menus, badges, entity states, sidebar, animations. One card per dashboard.

![Fusion Navbar Card](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/glass-dark.png)

Inspired by [holm-navbar-card](https://github.com/kaaribou/holm-navbar-card) (kaaribou) and [navbar-card](https://github.com/joseluis9595/lovelace-navbar-card) (joseluis9595). It takes the best of both and fixes their shortcomings.

| Original problem | Fusion solution |
|---|---|
| holm: the card must be copied into **every view**, and `navbar_id` is fragile | **One card** per dashboard: it shows on every view, even when the page is reloaded directly on another view |
| holm: the bar disappears when switching dashboards (issue #7) | The bar is remounted on every URL change, in the current dashboard |
| holm: the bar is centered on the screen, not on the content area (issue #11), with no width setting | Centered on the **content area** (the HA sidebar is taken into account), `auto` / `full` / `fixed` width, adjustable alignment |
| holm: forced glass colors | **HA theme** by default (card background, border, radius and shadow from the theme, including a per-view theme). Polished glass as an option |
| navbar-card: card-mod is needed to hide the header, and `top: 64px` is hard-coded for a 2nd bar | `hide_header` is built in. Bars stack automatically under the header or under another bar |
| navbar-card: heavy JS templates `[[[ ]]]` to change an icon based on a state | Declarative: `entity` + `active_icon` / `active_color`. Native HA **Jinja** templates if needed |
| navbar-card: editor broken by HA frontend changes (ha-combo-box) | The editor only uses `ha-form` and standard selectors |
| Hidden header: you can no longer leave edit mode | The header **comes back automatically in edit mode** and the bar hides |
| Hidden header: no back button on subviews | A Back button is added automatically on subviews |
| Header hidden while the bar is hidden by a condition | The header is hidden **only when the bar is actually shown** |

## Features
- Tabs: view (absolute or relative URL, e.g. `lights`), external link, action, entity.
- Tabs generated automatically from views (`auto_views`), or mixed with manual tabs.
- System buttons replacing the header: sidebar menu, search, Assist, edit dashboard, back.
- Tile sub-menus on long press (up to 3 levels, with breadcrumb, Escape and back). Tiles linked to an entity show its state; Lovelace cards can be placed in a sub-menu (`popup_cards`).
- Badges: number of active entities, numeric value, dot when the entity is active, or Jinja template.
- Icon and color depending on an entity state.
- Standard HA visibility (Visibility tab of the editor) applied to the bar. `admin_only`, `users` and `visibility` per tab.
- Standard HA layout (Layout tab). Outside edit mode, the card is invisible in the grid.
- Secondary bar for a single view (`scope: view`), stacked under the main bar.
- Reuse the bar of another dashboard (`from: dashboard-home`).
- Mobile: bottom or top, floating or docked, hidden on scroll. Desktop: top, bottom, left, right, HA-style sidebar or hidden.
- Automatic content padding (the bar never hides content).
- Haptic feedback in the mobile app. Free CSS (`styles`).

## Installation

### HACS (custom repository)
1. HACS → ⋮ → **Custom repositories** → URL `https://github.com/freddye83/fusion-navbar-card`, category **Dashboard**.
2. Search **Fusion Navbar Card** → **Download**, then Ctrl + F5.

### Manual
1. Copy `fusion-navbar-card.js` to `/config/www/fusion-navbar-card/` (via Samba, File editor or Studio Code Server). Create the folder if needed.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**
   - URL: `/local/fusion-navbar-card/fusion-navbar-card.js?v=1.7.0`
   - Type: **JavaScript module**
3. Reload with Ctrl + F5. In the mobile app: App settings → Debugging → Reset frontend cache.
4. On every update: replace the file and bump `?v=` in the resource URL.

> If another bar (holm-navbar-card, navbar-card…) is still active on the same dashboard, two bars will be shown. Remove all its copies.

## Card options
| Key | Values | Default |
|---|---|---|
| `scope` | `dashboard` (all views), `dashboard_main` (all views except subviews: on a subview the bar disappears and the native header comes back, with its back arrow), `view` (this view) | `dashboard` |
| `hide_header` | `never`, `always`, `mobile`, `desktop` | `never` |
| `hide_sidebar` | hides the native HA sidebar: `never`, `always`, `mobile`, `desktop` | `never` |
| `auto_views` | generate tabs from views | `false` |
| `subview_back` | Back button on subviews | `true` |
| `auto_padding` | automatic content padding | `true` |
| `hide_in_edit` | hide the bar in edit mode | `true` |
| `from` / `from_id` | reuse the bar of another dashboard (and its `id`) | — |
| `id` | id of this bar, for `from_id` | — |
| `order` | stacking order | `0` |
| `style` | `theme`, `glass`, `neumorphism`, `neumorphism_flat`, `solid`, `outline`, `minimal` | `theme` |
| `neu_color` / `neu_depth` | base color and relief depth (neumorphism) | theme background / 6 px |
| `shape` | `rounded`, `pill`, `square` | `rounded` |
| `size` | `small`, `normal`, `large`, `xlarge` | `normal` |
| `labels` / `desktop_labels` | `active`, `all`, `none` | `active` |
| `label_position` | `below` (under the icon), `right` (right of the icon; the bubble then wraps icon + label) | `below` |
| `accent` | color (HA name, #hex, `var(--…)`) | `--primary-color` |
| `width` / `width_px` / `align` | `auto` `full` `fixed` / px / `center` `start` `end` | `auto` / 640 / `center` |
| `mobile_position` / `mobile_style` | `bottom` `top` / `floating` `docked` | `bottom` / `floating` |
| `desktop_position` | `bottom`, `top`, `left`, `right`, `sidebar_left`, `sidebar_right`, `hidden` | `bottom` |
| `sidebar_title` / `sidebar_width` / `sidebar_collapsed` | sidebar: title (default: dashboard name), width, collapsed by default | — / 256 / `false` |
| `glass_tone` | glass tint: `auto` (from the actual colors of the active theme, including a view theme), `dark`, `light` | `auto` |
| `animation` | `spring`, `smooth`, `none` | `spring` |
| `bubble_width` / `bubble_width_px` | selection bubble width: `auto` (around the icon), `item` (whole tab, label included), `custom` (width in px, centered on the icon; in the sidebar, from the edge; with `minimal`, length of the line) | `auto` / 64 |
| `breakpoint` | mobile / desktop breakpoint, in px | `768` |
| `auto_hide`, `haptic` | booleans | `false`, `true` |
| `panel_width`, `cards_columns`, `cards_position` | sub-menus | `normal`, 1, `top` |
| `styles` | CSS injected into the bar | — |
| `visibility` | standard HA conditions | — |

### Tab (`routes[]`) and tile (`popup[]`)
`kind` (`link` by default, `menu`, `search`, `assist`, `edit`, `back`), `disable_kiosk_mode` (for `kind: edit`), `label`, `icon`, `image`, `url`, `color`, `entity`, `active_icon`, `active_color`, `active_state`, `badge` { `entities` | `entity` | `template`, `color`, `count`, `active_state` }, `tap_action`, `hold_action`, `double_tap_action`, `popup`, `popup_cards`, `admin_only`, `users`, `visibility`, `hidden` (template), `selected` (template), `search_mode`, `show_state` (tiles).

`label`, `icon`, `color`, `url`, `hidden`, `selected` and `badge.template` accept a Jinja template (`{{ … }}`).

Behaviour: a tap follows `tap_action`, otherwise `url`, otherwise opens the sub-menu, otherwise the entity's more-info. A long press opens the sub-menu if there is one, otherwise `hold_action`.

In a sub-menu, a tile with a `url` navigates; a tile with an `entity` toggles it (light, switch, cover…), runs a script / scene or presses a button, otherwise opens its more-info; a long press always opens the more-info; a tile with its own `popup` opens a sub-level.

## Sub-menus (`popup`) in detail

![Sub-menu](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/submenu.png)

A sub-menu is a **list of tiles attached to a tab**, under the `popup` key. It opens in a panel above the bar (or next to a sidebar), with a breadcrumb, a back button and a close button. Escape or a click outside closes the panel.

### Opening the sub-menu
| The tab has… | Tap | Long press (½ s) |
|---|---|---|
| a `url` and a `popup` | navigates to the view | opens the sub-menu |
| a `popup` with no `url` or `tap_action` | opens the sub-menu | opens the sub-menu |
| a `tap_action` and a `popup` | runs the action | opens the sub-menu |

### What a tile does
| The tile has… | Tap | Long press |
|---|---|---|
| `tap_action` | runs the action (the panel only closes for `navigate` / `url`) | `hold_action`, otherwise the entity's more-info |
| `url` | navigates and closes the panel | more-info if `entity`, otherwise opens its `popup` |
| its own `popup` (folder) | opens the sub-level (› arrow on the tile) | same |
| `entity` only | `light`, `switch`, `fan`, `cover`, `input_boolean`, `automation`, `siren`, `humidifier`, `valve`, `group`: toggle · `script`, `scene`: run · `button`, `input_button`: press · others: more-info | entity more-info |

Without an icon set, a tile linked to an entity uses that entity's default icon (based on its domain and state). A tile linked to an entity shows its **formatted state** (“On”, “21.5 °C”…) and is highlighted when the entity is active. States update live while the panel is open.

### Tile keys
`label`, `icon`, `entity`, `url`, `color`, `active_icon`, `active_color`, `active_state`, `show_state` (`false` hides the state), `tap_action`, `hold_action`, `popup` (sub-level), `popup_cards`, `admin_only`, `users`, `visibility`. Without `label`, the tile uses the entity name; without `icon`, the entity icon.

### Example 1 — Lights: tap = the view, long press = the switches
```yaml
routes:
  - label: Lights
    icon: mdi:lightbulb-group
    url: lights
    badge:
      entities: [light.living_room, light.kitchen, light.terrace]
    popup:
      - entity: light.living_room
      - entity: light.kitchen
      - label: Terrace
        entity: light.terrace
        color: amber
```

### Example 2 — “Home” tab with no link: a tap opens the sub-menu directly
```yaml
  - label: Home
    icon: mdi:home-variant
    popup:
      - label: Shutters
        icon: mdi:window-shutter
        url: shutters
      - label: Heating
        icon: mdi:radiator
        url: heating
      - label: Alarm
        entity: alarm_control_panel.home
```

### Example 3 — Folders on 3 levels
The breadcrumb shows “Lights › Indoor › Upstairs”.
```yaml
  - label: Lights
    icon: mdi:lightbulb-group
    popup:
      - label: Indoor
        icon: mdi:sofa
        popup:
          - entity: light.living_room
          - entity: light.kitchen
          - label: Upstairs
            icon: mdi:stairs-up
            popup:
              - entity: light.bedroom
              - entity: light.office
      - label: Outdoor
        icon: mdi:tree
        popup:
          - entity: light.porch
          - entity: light.garden
```

### Example 4 — Scenes, scripts and actions
A scene or a script runs on tap. With `tap_action`, the panel stays open, except for `navigate` and `url`.
```yaml
  - label: Moods
    icon: mdi:palette
    popup:
      - entity: scene.movie_night
        icon: mdi:movie-open
      - entity: script.all_off
        icon: mdi:power
        color: red
      - label: Living room 30 %
        icon: mdi:brightness-4
        tap_action:
          action: perform-action
          perform_action: light.turn_on
          target:
            entity_id: light.living_room
          data:
            brightness_pct: 30
      - label: Light settings
        icon: mdi:cog
        tap_action:
          action: navigate
          navigation_path: /config/entities?search=light
```

### Example 5 — State-based icon and color
```yaml
  - label: Openings
    icon: mdi:door
    popup:
      - label: Gate
        entity: binary_sensor.gate
        icon: mdi:gate
        active_icon: mdi:gate-open
        active_color: orange
        tap_action:
          action: toggle
          entity: switch.gate_command
      - label: Garage
        entity: cover.garage
        active_state: [open, opening]
        active_color: red
      - label: Pool pump
        entity: switch.pump
        show_state: false
```

### Example 6 — Lovelace cards in a sub-menu (`popup_cards`)
Any Lovelace card, custom cards included, can be shown in the panel, above or below the tiles. Without tiles, the panel only shows the cards. Cards receive live states; they are detached when the panel closes, which for instance stops a camera stream.
```yaml
  - label: Cameras
    icon: mdi:cctv
    url: cameras
    popup_cards:
      - type: picture-entity
        entity: camera.gate
      - type: picture-entity
        entity: camera.garden
```
Panel settings, at card level:
```yaml
panel_width: large      # narrow, normal, large, xlarge, full
cards_columns: 2        # 1 to 3
cards_position: bottom  # top (default) or bottom, relative to the tiles
```

### Example 7 — Tiles and cards together
```yaml
  - label: Pool
    icon: mdi:pool
    popup:
      - entity: switch.pump
      - entity: light.pool
      - entity: sensor.water_temperature
    popup_cards:
      - type: thermostat
        entity: climate.pool_heat_pump
```

### Example 8 — Restricted tiles
```yaml
    popup:
      - label: Restart HA
        icon: mdi:restart
        admin_only: true
        tap_action:
          action: perform-action
          perform_action: homeassistant.restart
          confirmation:
            text: Restart Home Assistant?
      - label: Night mode
        entity: input_boolean.night_mode
        users: [Eric]          # user name or id
      - label: Watering
        entity: switch.watering
        visibility:
          - condition: state
            entity: binary_sensor.rain
            state: "off"
```

### In the visual editor
Expand a tab; the **Sub-menu** frame is below its settings. **Entity tile**, **Link tile** and **Folder** add a tile; each tile expands and is configured like a tab (label, icon, entity, link, colors, actions…). Entered in YAML (the card's code editor): `popup_cards`, `cards_columns`, `cards_position`, and for tiles `users`, `visibility` and `active_state`.

### Why some options are YAML-only
The visual editor only uses public, stable Home Assistant components (`ha-form`, selectors). Editing a full Lovelace card inside another card requires HA's internal editors (`hui-card-element-editor`, card picker), which change often between releases: this kind of dependency broke navbar-card's editor in 2026.1. Per-tile visibility conditions have the same issue: HA does not expose their editor as a reusable selector.

## Visual editor
- **General**, **Appearance**, **Position & behaviour**: every bar option.
- **Colors**: each color (accent, tab color, active color, badge, neumorphism base) can be picked from the theme colors **or** with the 🎨 picker for a custom color; ✕ clears it.
- **Tabs**: add (tab, menu, search, Assist, edit), move ↑↓, duplicate, delete. A “Sub-menu · n” chip shows the tabs that have tiles.
- **Sub-menus**: in an expanded tab, the **Sub-menu** frame lists its tiles. Buttons **Entity tile** (toggles on tap), **Link tile** (opens a view) and **Folder** (opens a sub-level, up to 3 levels). Each tile expands and is configured like a tab.
- Interface in English or French, following the language of your HA profile.

## Examples

### Main bar replacing the header
Place it **once**, in any view of the dashboard.

```yaml
type: custom:fusion-navbar-card
scope: dashboard_main
hide_header: always
style: glass
accent: "#26c6da"
desktop_position: top
mobile_style: docked
routes:
  - label: Home
    icon: mdi:home
    url: /my-dashboard
  - label: Lights
    icon: mdi:lightbulb-group
    url: lights            # relative to the current dashboard
    badge:
      entities:
        - light.living_room
        - light.kitchen
    popup:
      - label: Living room
        entity: light.living_room
      - label: Kitchen
        entity: light.kitchen
  - label: Cameras
    icon: mdi:cctv
    url: cameras
  - kind: menu
    icon: mdi:menu
    label: Menu
  - kind: edit
    icon: mdi:pencil
    label: Edit
    admin_only: true
```

### Tabs generated from views
```yaml
type: custom:fusion-navbar-card
auto_views: true
hide_header: always
```

### HA-style sidebar (desktop)
```yaml
type: custom:fusion-navbar-card
hide_header: desktop
auto_views: true
desktop_position: sidebar_left
```

### Secondary bar for one view, with state-based icon
```yaml
type: custom:fusion-navbar-card
scope: view
desktop_position: left
shape: pill
labels: all
routes:
  - label: Gate
    icon: mdi:gate
    active_icon: mdi:gate-open
    entity: binary_sensor.gate
    active_color: var(--primary-color)
    tap_action:
      action: toggle
      entity: switch.gate
```

### Reuse the bar of another dashboard
```yaml
type: custom:fusion-navbar-card
from: my-dashboard
```

## Known limitations
- The **Search** and **Assist** buttons rely on internal HA frontend events. They work on current versions, but a frontend change may break them.
- Lovelace cards in a sub-menu (`popup_cards`) are configured in YAML only (tiles are managed in the visual editor).
- No Music Assistant mini-player (a HOLM Music Card feature).

## Styles
![Styles](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/styles.png)

| `style` | Look |
|---|---|
| `theme` | HA theme card (background, border, radius, shadow) |
| `glass` | Polished glass: dark or light tint (`glass_tone`), sheen, glowing bubble. The selected tab stays readable (lightened or darkened icon, shadowed label) |
| `neumorphism` | Raised bar, active tab pressed in. Raised sub-menu tiles |
| `neumorphism_flat` | Inset bar, active tab raised |
| `solid` | Accent color background, icons in primary text color |
| `outline` | Transparent with border, active tab outlined |
| `minimal` | No background or border, active tab underlined |

Labels on the right (`label_position: right`), with `labels: active` or `labels: all`:

![Labels on the right](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/labels-right.png)

Neumorphism uses the theme's `--primary-background-color`: the bar blends with the background and the relief is computed automatically, in light and dark. If your background is an image or a gradient, set `neu_color` (e.g. `"#e0e5ec"`). For fine-tuning, override `--fnb-neu-light`, `--fnb-neu-dark` and `--fnb-neu-blur` in `styles` (`:host { … }`).

## Replacing kiosk-mode (`hide_header` + `hide_sidebar`)
The card can hide the HA **header** and the **native sidebar**, without kiosk-mode or card-mod:
```yaml
type: custom:fusion-navbar-card
hide_header: always
hide_sidebar: always
routes:
  # …
  - kind: menu        # shows the sidebar on demand
    icon: mdi:menu
    label: Menu
  - kind: edit        # edit mode, header and sidebar come back
    icon: mdi:pencil
    label: Edit
    admin_only: true
```
- Hiding only applies on dashboards that have the bar, and **only while the bar is shown** (a false visibility condition gives the header and sidebar back).
- In **edit mode**, the header and sidebar come back automatically, without reload or `?disable_km`.
- The bar's **Menu** button (`kind: menu`) shows the sidebar; a 2nd press or a page change hides it again. The native menu button and the edge swipe of the mobile app are blocked.
- On Settings or any other panel without the bar, the sidebar is shown normally.

If you only used kiosk-mode for this, remove its configuration (the dashboard's `kiosk_mode:`) or its resource, then reload.

## Edit button
`kind: edit` opens edit mode **on the current view** and is never shown as selected. With `disable_kiosk_mode: true`, it opens `?disable_km&edit=1` by **reloading the page**: kiosk-mode only reads `disable_km` on page load, and then keeps the header visible so you can save. Any link containing `disable_km` also reloads the page. Without this option, it switches HA to edit mode directly.

More generally, a link with parameters (`?…`) is only active when those parameters are also in the current URL.

## Sidebar (`sidebar_left` / `sidebar_right`)
![Sidebar](https://raw.githubusercontent.com/freddye83/fusion-navbar-card/main/images/sidebar.png)

On desktop, the bar becomes an HA-style sidebar: full height, attached to the edge of the content area, with a header (collapse / expand button and title) and icon + label rows. Badges are on the right. System buttons (menu, search, Assist, edit) are grouped at the bottom. Collapsed, it is 56 px wide; the choice is remembered on the device. With `style: theme`, it uses the theme's sidebar colors (`--sidebar-background-color`, `--sidebar-selected-icon-color`…). With the other styles, it uses their effects on the whole row: glowing bubble and shining icons with `glass`, pressed row with `neumorphism`, highlight with `solid`, outline with `outline`, vertical line with `minimal`. The bubble slides from row to row and follows the width while collapsing. On mobile, it becomes a bottom or top bar again.

## Animations (`animation`)
- The selection bubble **slides** from tab to tab (spring or smooth), for every style. With `minimal`, the underline slides.
- The icon of the new tab bounces and its label slides in.
- The bar slides in from its edge, and hides / shows on scroll when `auto_hide` is on.
- The sub-menu springs open from the tab, tiles cascade in, and levels slide left or right.
- The sidebar expands or collapses smoothly.
- States of an open sub-menu update without replaying animations.

## License
MIT

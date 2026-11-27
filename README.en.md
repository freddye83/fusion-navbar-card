# 🧭 Fusion Navbar Card — v1.5.0

[🇫🇷 Français](README.md) · 🇬🇧 English · [Changelog](CHANGELOG.md)

Navigation bar for Home Assistant that **replaces the header**: tabs, sub-menus, badges, entity states, sidebar, animations. One card per dashboard.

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
   - URL: `/local/fusion-navbar-card/fusion-navbar-card.js?v=1.5.0`
   - Type: **JavaScript module**
3. Reload with Ctrl + F5. In the mobile app: App settings → Debugging → Reset frontend cache.
4. On every update: replace the file and bump `?v=` in the resource URL.

> If another bar (holm-navbar-card, navbar-card…) is still active on the same dashboard, two bars will be shown. Remove all its copies.

## Card options
| Key | Values | Default |
|---|---|---|
| `scope` | `dashboard` (all views), `dashboard_main` (all views except subviews: on a subview the bar disappears and the native header comes back, with its back arrow), `view` (this view) | `dashboard` |
| `hide_header` | `never`, `always`, `mobile`, `desktop` | `never` |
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
| `style` | Look |
|---|---|
| `theme` | HA theme card (background, border, radius, shadow) |
| `glass` | Polished glass: dark or light tint (`glass_tone`), sheen, glowing bubble. The selected tab stays readable (lightened or darkened icon, shadowed label) |
| `neumorphism` | Raised bar, active tab pressed in. Raised sub-menu tiles |
| `neumorphism_flat` | Inset bar, active tab raised |
| `solid` | Accent color background, icons in primary text color |
| `outline` | Transparent with border, active tab outlined |
| `minimal` | No background or border, active tab underlined |

Neumorphism uses the theme's `--primary-background-color`: the bar blends with the background and the relief is computed automatically, in light and dark. If your background is an image or a gradient, set `neu_color` (e.g. `"#e0e5ec"`). For fine-tuning, override `--fnb-neu-light`, `--fnb-neu-dark` and `--fnb-neu-blur` in `styles` (`:host { … }`).

## Edit button
`kind: edit` opens edit mode **on the current view** and is never shown as selected. With `disable_kiosk_mode: true`, it opens `?disable_km&edit=1` by **reloading the page**: kiosk-mode only reads `disable_km` on page load, and then keeps the header visible so you can save. Any link containing `disable_km` also reloads the page. Without this option, it switches HA to edit mode directly.

More generally, a link with parameters (`?…`) is only active when those parameters are also in the current URL.

## Sidebar (`sidebar_left` / `sidebar_right`)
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

/*!
 * Fusion Navbar Card pour Home Assistant
 * Inspirée de holm-navbar-card (kaaribou) et navbar-card (joseluis9595).
 * Remplace le header natif : onglets, sous-menus, pastilles, états d'entités.
 * Licence MIT.
 */
const VERSION = "1.7.2";
const CARD_TAG = "fusion-navbar-card";
const BAR_TAG = "fusion-navbar-bar";
const EDITOR_TAG = "fusion-navbar-card-editor";

console.info(
  `%c FUSION-NAVBAR-CARD %c v${VERSION} `,
  "color:#fff;background:#03a9f4;font-weight:700;border-radius:4px 0 0 4px",
  "color:#03a9f4;background:#fff;font-weight:700;border:1px solid #03a9f4;border-radius:0 4px 4px 0"
);

/* ------------------------------------------------------------------ */
/* Constantes & utilitaires                                            */
/* ------------------------------------------------------------------ */

const DEFAULTS = {
  scope: "dashboard", // dashboard | dashboard_main (sauf sous-vues) | view
  hide_header: "never", // never | always | mobile | desktop
  hide_sidebar: "never", // never | always | mobile | desktop (sidebar native de HA)
  auto_padding: true,
  auto_views: false,
  subview_back: true,
  hide_in_edit: true,
  style: "theme", // theme | glass | neumorphism | neumorphism_flat | solid | outline | minimal
  glass_tone: "auto", // auto | dark | light
  animation: "spring", // spring | smooth | none
  bubble_width: "auto", // auto | item | custom
  bubble_width_px: 64,
  shape: "rounded", // rounded | pill | square
  size: "normal", // small | normal | large | xlarge
  labels: "active", // active | all | none
  label_position: "below", // below | right (libellé sous l'icône ou à sa droite)
  desktop_labels: "", // vide = comme labels
  accent: "",
  mobile_position: "bottom", // bottom | top
  mobile_style: "floating", // floating | docked
  desktop_position: "bottom", // bottom | top | left | right | sidebar_left | sidebar_right | hidden
  sidebar_title: "",
  sidebar_width: 256,
  sidebar_collapsed: false,
  breakpoint: 768,
  width: "auto", // auto | full | fixed
  width_px: 640,
  align: "center", // start | center | end
  auto_hide: false,
  haptic: true,
  panel_width: "normal", // narrow | normal | large | xlarge | full
  styles: "",
};

const SIZES = {
  small: { item: 44, icon: 20, font: 10 },
  normal: { item: 52, icon: 24, font: 11 },
  large: { item: 60, icon: 26, font: 12 },
  xlarge: { item: 68, icon: 30, font: 13 },
};

const STYLE_CLASS = { glass: "glass", neumorphism: "neu", neumorphism_flat: "neu-flat", solid: "solid", outline: "outline", minimal: "minimal" };

function parseRgb(str) {
  const m = String(str || "").match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  const c = String(str || "").match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/);
  if (c) return { r: c[1] * 255, g: c[2] * 255, b: c[3] * 255, a: c[4] === undefined ? 1 : +c[4] };
  return null;
}
const luminance = ({ r, g, b }) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/* Sombre ou clair d'après les couleurs réellement appliquées (thème, thème de vue), pas le seul réglage clair/sombre */
function themeIsDark(el, hass) {
  try {
    const probe = el?.shadowRoot?.querySelector(".fnb-probe");
    if (probe) {
      const cs = getComputedStyle(probe);
      const bg = parseRgb(cs.backgroundColor);
      if (bg && bg.a > 0.2) return luminance(bg) < 0.45;
      const fg = parseRgb(cs.color);
      if (fg) return luminance(fg) > 0.55;
    }
  } catch (e) {}
  return hass?.themes?.darkMode !== false;
}

function styleClass(cfg, hass, el) {
  const c = STYLE_CLASS[cfg.style] || "";
  if (cfg.style !== "glass") return c;
  let tone = cfg.glass_tone;
  if (tone !== "dark" && tone !== "light") tone = themeIsDark(el, hass) ? "dark" : "light";
  return `glass tone-${tone}`;
}

const PANEL_WIDTHS = { narrow: 340, normal: 460, large: 640, xlarge: 860, full: 99999 };

const ACTIVE_STATES = new Set([
  "on", "open", "opening", "closing", "playing", "home", "unlocked", "unlocking",
  "cleaning", "active", "detected", "heat", "cool", "heat_cool", "auto", "dry",
  "fan_only", "triggered", "buffering",
]);

const THEME_COLORS = new Set([
  "primary", "accent", "red", "pink", "purple", "deep-purple", "indigo", "blue",
  "light-blue", "cyan", "teal", "green", "light-green", "lime", "yellow", "amber",
  "orange", "deep-orange", "brown", "light-grey", "grey", "dark-grey", "blue-grey",
  "black", "white", "disabled", "state-icon", "state-inactive",
]);

const TOGGLE_DOMAINS = new Set([
  "light", "switch", "fan", "cover", "input_boolean", "automation", "siren",
  "humidifier", "valve", "group",
]);

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));

function cssColor(c) {
  if (!c) return "";
  const s = String(c).trim();
  if (!s || s === "none" || s === "default") return "";
  if (THEME_COLORS.has(s)) return `var(--${s}-color)`;
  return s;
}

function fire(node, type, detail, opts = {}) {
  const ev = new Event(type, { bubbles: opts.bubbles ?? true, cancelable: false, composed: opts.composed ?? true });
  ev.detail = detail ?? {};
  node.dispatchEvent(ev);
  return ev;
}

function navigate(path, replace = false) {
  // kiosk-mode ne lit « disable_km » qu'au chargement de la page : rechargement complet obligatoire
  if (/[?&]disable_km(=|&|$)/.test(String(path))) { window.location.assign(path); return; }
  // Même marquage que navigate() de HA : l'entrée garde la page d'origine (`from`),
  // sinon la flèche retour des sous-vues croit qu'il n'y a pas de page précédente
  // et renvoie à la racine du tableau de bord.
  const cur = location.pathname + location.search;
  if (replace) {
    const { root, from } = history.state || {};
    const st = root ? { root: true } : {};
    if (from !== undefined) st.from = from;
    history.replaceState(Object.keys(st).length ? st : null, "", path);
  } else history.pushState({ from: cur }, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
}

const isExternal = (u) => /^[a-z][a-z0-9+.-]*:\/\//i.test(String(u || ""));

function resolveUrl(url, dash) {
  if (!url) return "";
  const u = String(url).trim();
  if (isExternal(u) || u.startsWith("/")) return u;
  return `/${dash}/${u}`;
}

function viewIndexFor(views, key) {
  if (!views || !views.length) return key === "" || key == null ? 0 : null;
  if (key === "" || key == null) return 0;
  const i = views.findIndex((v) => v.path && v.path === key);
  if (i >= 0) return i;
  if (/^\d+$/.test(key) && +key < views.length) return +key;
  return null;
}

function queryMatches(url) {
  const q = String(url).split("#")[0].split("?")[1];
  if (!q) return true;
  const cur = new URLSearchParams(location.search);
  for (const [k, v] of new URLSearchParams(q)) {
    if (!cur.has(k)) return false;
    if (v && cur.get(k) !== v) return false;
  }
  return true;
}

function isUrlActive(url, ctx) {
  if (!url || isExternal(url)) return false;
  if (!queryMatches(url)) return false;
  const p = url.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const segs = p.split("/").filter(Boolean).map((s) => decodeURIComponent(s));
  if (segs[0] && segs[0] === ctx.dash && ctx.views) {
    const vi = viewIndexFor(ctx.views, segs[1] ?? "");
    return vi != null && vi === ctx.viewIndex;
  }
  return ctx.path === p || ctx.path.startsWith(p + "/");
}

function isActiveState(stateObj, custom) {
  if (!stateObj) return false;
  const st = stateObj.state;
  if (custom !== undefined && custom !== null && custom !== "") return [].concat(custom).map(String).includes(st);
  if (st === "unavailable" || st === "unknown") return false;
  if (ACTIVE_STATES.has(st)) return true;
  const domain = stateObj.entity_id.split(".")[0];
  if (["climate", "water_heater", "humidifier", "fan", "vacuum"].includes(domain)) return st !== "off" && st !== "idle" && st !== "docked";
  return false;
}

function checkCondition(c, hass) {
  if (!c || typeof c !== "object") return true;
  switch (c.condition) {
    case "state": {
      const id = c.entity || c.entity_id;
      const s = hass.states[id];
      if (!s) return false;
      if (c.state !== undefined) return [].concat(c.state).map(String).includes(s.state);
      if (c.state_not !== undefined) return ![].concat(c.state_not).map(String).includes(s.state);
      return true;
    }
    case "numeric_state": {
      const s = hass.states[c.entity || c.entity_id];
      const v = Number(s?.state);
      if (!s || isNaN(v)) return false;
      const lim = (x) => (typeof x === "string" && hass.states[x] ? Number(hass.states[x].state) : Number(x));
      if (c.above !== undefined && !(v > lim(c.above))) return false;
      if (c.below !== undefined && !(v < lim(c.below))) return false;
      return true;
    }
    case "screen":
      try { return window.matchMedia(c.media_query || "").matches; } catch (e) { return true; }
    case "user":
      return [].concat(c.users || []).includes(hass.user?.id);
    case "and":
      return (c.conditions || []).every((x) => checkCondition(x, hass));
    case "or":
      return (c.conditions || []).some((x) => checkCondition(x, hass));
    case "not":
      return !(c.conditions || []).some((x) => checkCondition(x, hass));
    default:
      return true;
  }
}
const checkConditions = (conds, hass) => !conds || !conds.length || conds.every((c) => checkCondition(c, hass));

function userAllowed(item, hass) {
  if (item.admin_only && !hass.user?.is_admin) return false;
  if (item.users && [].concat(item.users).length) {
    const id = hass.user?.id;
    const name = String(hass.user?.name || "").toLowerCase();
    if (!item.users.some((u) => u === id || String(u).toLowerCase() === name)) return false;
  }
  if (item.visibility && !checkConditions(item.visibility, hass)) return false;
  return true;
}

function viewVisibleForUser(vis, hass) {
  if (vis === undefined || vis === true || vis === null) return true;
  if (vis === false) return false;
  if (Array.isArray(vis)) return vis.some((x) => x && x.user === hass.user?.id);
  return true;
}

function collectEntityIds(node, out = new Set()) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((n) => collectEntityIds(n, out)); return out; }
  for (const [k, v] of Object.entries(node)) {
    if ((k === "entity" || k === "entity_id") && typeof v === "string") out.add(v);
    else if ((k === "entities" || k === "entity_id") && Array.isArray(v)) v.forEach((x) => typeof x === "string" && out.add(x));
    else if (v && typeof v === "object") collectEntityIds(v, out);
  }
  return out;
}

function normalize(c) {
  const n = { ...DEFAULTS, ...(c || {}) };
  // Compatibilité holm-navbar-card
  if (!c?.style && ["auto", "dark", "light"].includes(c?.theme)) n.style = "glass";
  if (c?.mobile_style === "top") { n.mobile_position = "top"; n.mobile_style = "docked"; }
  n.routes = Array.isArray(c?.routes) ? c.routes : [];
  n.breakpoint = Number(n.breakpoint) || 768;
  n.width_px = Number(n.width_px) || 640;
  if (!SIZES[n.size]) n.size = "normal";
  return n;
}

function hasPopup(r) {
  return (Array.isArray(r.popup) && r.popup.length > 0) || (Array.isArray(r.popup_cards) && r.popup_cards.length > 0);
}

const RT = {
  fr: { back: "Retour", close: "Fermer", toggleSb: "Réduire / déployer", confirm: "Êtes-vous sûr ?", view: "Vue" },
  en: { back: "Back", close: "Close", toggleSb: "Collapse / expand", confirm: "Are you sure?", view: "View" },
};
const rt = (hass) => (String(hass?.locale?.language || hass?.language || navigator.language || "fr").startsWith("fr") ? RT.fr : RT.en);

function haptic(cfg, type = "light") {
  if (cfg?.haptic) fire(window, "haptic", type, { composed: false });
}

/* Gestes : appui, appui long, double appui */
function bindGestures(el, { tap, hold, dbl, onPress }) {
  let timer = null, pressed = false, held = false, sx = 0, sy = 0, tapTimer = null;
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } pressed = false; onPress && onPress(false); };
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    pressed = true; held = false; sx = e.clientX; sy = e.clientY;
    onPress && onPress(true);
    if (hold) timer = setTimeout(() => { timer = null; held = true; hold(); }, 500);
  });
  el.addEventListener("pointermove", (e) => { if (pressed && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) cancel(); });
  el.addEventListener("pointercancel", cancel);
  el.addEventListener("pointerleave", () => { if (pressed && !held) cancel(); });
  el.addEventListener("pointerup", (e) => {
    if (!pressed) return;
    const wasHeld = held;
    cancel();
    if (wasHeld) { e.preventDefault(); return; }
    if (dbl) {
      if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; dbl(); }
      else tapTimer = setTimeout(() => { tapTimer = null; tap(); }, 250);
    } else tap();
  });
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
}

/* ------------------------------------------------------------------ */
/* Accès au DOM de Home Assistant                                      */
/* ------------------------------------------------------------------ */

function haRoot() { return document.querySelector("home-assistant"); }

function findHuiRoot() {
  const main = haRoot()?.shadowRoot?.querySelector("home-assistant-main");
  const resolver = main?.shadowRoot?.querySelector("partial-panel-resolver");
  const panel = resolver?.querySelector("ha-panel-lovelace");
  return panel?.shadowRoot?.querySelector("hui-root") || null;
}

function dialogOpen(re) {
  const sr = haRoot()?.shadowRoot;
  if (!sr) return false;
  return [...sr.children].some((el) => re.test(el.localName));
}

function sendKey(key) {
  const ev = new KeyboardEvent("keydown", { key, code: `Key${key.toUpperCase()}`, bubbles: true, composed: true });
  (haRoot() || document).dispatchEvent(ev);
}

function openSearch(el, mode) {
  const key = { entity: "e", command: "c", device: "d" }[mode] || "e";
  fire(el, "hass-quick-bar-trigger", { key });
  setTimeout(() => { if (!dialogOpen(/quick-bar|search/)) sendKey(key); }, 300);
}

function openAssist(el, root) {
  if (root && typeof root._showVoiceCommandDialog === "function") { root._showVoiceCommandDialog(); return; }
  fire(el, "hass-action", { config: { tap_action: { action: "assist" } }, action: "tap" });
  setTimeout(() => { if (!dialogOpen(/voice-command/)) sendKey("a"); }, 300);
}

function runAction(action, item, host, ctx) {
  const hass = ctx.hass;
  if (!action || !action.action || action.action === "none") return false;
  const conf = action.confirmation;
  if (conf) {
    const exempt = (conf.exemptions || []).some((x) => x.user === hass.user?.id);
    if (!exempt && !window.confirm(conf.text || rt(hass).confirm)) return false;
  }
  const entity = action.entity || item?.entity;
  switch (action.action) {
    case "navigate":
      if (action.navigation_path) navigate(resolveUrl(action.navigation_path, ctx.srcDash), !!action.navigation_replace);
      return true;
    case "url":
      if (action.url_path) window.open(action.url_path, action.new_tab === false ? "_self" : "_blank");
      return true;
    case "toggle":
      if (entity) hass.callService("homeassistant", "toggle", { entity_id: entity });
      return false;
    case "more-info":
      if (entity) fire(host, "hass-more-info", { entityId: entity });
      return true;
    case "perform-action":
    case "call-service": {
      const svc = action.perform_action || action.service;
      if (!svc || !svc.includes(".")) return false;
      const [d, s] = svc.split(".");
      hass.callService(d, s, action.data || action.service_data || {}, action.target);
      return false;
    }
    case "assist":
      openAssist(host, Ctl.root);
      return true;
    case "fire-dom-event":
      fire(host, "ll-custom", action);
      return false;
    default:
      return false;
  }
}

/* ------------------------------------------------------------------ */
/* Templates Jinja (render_template natif HA)                          */
/* ------------------------------------------------------------------ */

class Templates {
  constructor(onChange) { this.subs = new Map(); this.values = new Map(); this.used = new Set(); this.onChange = onChange; }
  static is(v) { return typeof v === "string" && (v.includes("{{") || v.includes("{%")); }
  get(hass, v) {
    if (!Templates.is(v)) return v;
    this.used.add(v);
    if (!this.subs.has(v) && hass?.connection) {
      const p = hass.connection
        .subscribeMessage((msg) => {
          const r = msg?.result;
          const val = r === undefined || r === null ? "" : typeof r === "object" ? JSON.stringify(r) : String(r);
          if (this.values.get(v) !== val) { this.values.set(v, val); this.onChange(); }
        }, { type: "render_template", template: v, strict: false, report_errors: false })
        .catch(() => { this.values.set(v, ""); return null; });
      this.subs.set(v, p);
    }
    return this.values.get(v);
  }
  sweep() {
    for (const [k, p] of this.subs) {
      if (!this.used.has(k)) { p.then((u) => typeof u === "function" && u()).catch(() => {}); this.subs.delete(k); this.values.delete(k); }
    }
    this.used.clear();
  }
  clear() {
    for (const p of this.subs.values()) p.then((u) => typeof u === "function" && u()).catch(() => {});
    this.subs.clear(); this.values.clear(); this.used.clear();
  }
}

/* ------------------------------------------------------------------ */
/* Styles de la barre                                                  */
/* ------------------------------------------------------------------ */

const BAR_CSS = `
:host {
  --fnb-bg: var(--ha-card-background, var(--card-background-color, #fff));
  --fnb-border-w: var(--ha-card-border-width, 1px);
  --fnb-border-c: var(--ha-card-border-color, var(--divider-color, rgba(0,0,0,.12)));
  --fnb-radius: var(--ha-card-border-radius, 12px);
  --fnb-shadow: var(--ha-card-box-shadow, none);
  --fnb-text: var(--primary-text-color);
  --fnb-text2: var(--secondary-text-color);
  position: fixed; z-index: 6; display: flex; pointer-events: none; box-sizing: border-box;
  font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
}
:host([inline]) { position: relative; display: flex; justify-content: center; pointer-events: auto; padding: 8px 0; z-index: auto; }
:host([orient="h"]) { flex-direction: row; }
:host([orient="v"]) { flex-direction: column; justify-content: center; }
nav {
  pointer-events: auto; box-sizing: border-box; display: flex; gap: 4px; padding: 6px;
  background: var(--fnb-bg); border: var(--fnb-border-w) solid var(--fnb-border-c);
  border-radius: var(--fnb-radius); box-shadow: var(--fnb-shadow); color: var(--fnb-text);
  max-width: 100%; overflow: auto; scrollbar-width: none; -ms-overflow-style: none; position: relative;
  transition: transform .28s cubic-bezier(.2,.8,.2,1), opacity .28s;
}
nav::-webkit-scrollbar { display: none; }
.fnb-probe { position: absolute; width: 0; height: 0; overflow: hidden; pointer-events: none;
  background: var(--primary-background-color); color: var(--primary-text-color); }
nav.v { flex-direction: column; max-height: 100%; }
nav.shape-pill { border-radius: 999px; padding: 6px 10px; }
nav.v.shape-pill { padding: 10px 6px; }
nav.shape-square { border-radius: 4px; }
nav.full { width: 100%; }
nav.full .item { flex: 1 1 0; }
nav.docked { border-radius: 0; width: 100%; border-left: none; border-right: none; }
nav.docked .item { flex: 1 1 0; }
nav.docked.bottom { border-bottom: none; padding-bottom: calc(6px + env(safe-area-inset-bottom, 0px)); }
nav.docked.top { border-top: none; padding-top: calc(6px + env(safe-area-inset-top, 0px)); }
nav.scroll-hide.bottom { transform: translateY(calc(100% + 32px)); opacity: 0; }
nav.scroll-hide.top { transform: translateY(calc(-100% - 32px)); opacity: 0; }
.item {
  all: unset; box-sizing: border-box; position: relative; cursor: pointer; user-select: none;
  -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  min-width: var(--fnb-item); min-height: var(--fnb-item); padding: 4px 6px;
  border-radius: calc(var(--fnb-radius) - 4px); color: var(--fnb-text2); flex: 0 0 auto;
  transition: transform .15s;
}
.item:active { transform: scale(.94); }
.item:focus-visible { outline: 2px solid var(--fnb-accent); outline-offset: -2px; }
.ind {
  position: relative; display: flex; align-items: center; justify-content: center;
  width: calc(var(--fnb-icon) + 28px); height: calc(var(--fnb-icon) + 8px); border-radius: 999px;
  transition: background-color .25s;
}
.ind ha-icon { --mdc-icon-size: var(--fnb-icon); color: var(--item-color, currentColor); transition: color .25s; }
.ind img { width: var(--fnb-icon); height: var(--fnb-icon); object-fit: cover; border-radius: 50%; }
.item.sel { color: var(--fnb-text); }
.item.sel .ind { background: color-mix(in srgb, var(--item-accent) 22%, transparent); }
.item.sel .ind ha-icon { color: var(--item-color, var(--item-accent)); }
.label {
  font-size: var(--fnb-font); line-height: 1.2; font-weight: 500; max-width: 10em;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; letter-spacing: .01em;
}
.item.sel .label { font-weight: 600; }
.txt-only { font-size: calc(var(--fnb-font) + 2px); padding: 0 6px; }
/* Libellé à droite de l'icône */
nav.lbl-right .item { flex-direction: row; gap: 4px; padding: 4px 10px 4px 4px; min-width: 0; }
nav.lbl-right .item:not(:has(.label)) { padding-right: 4px; }
nav.lbl-right .ind { width: calc(var(--fnb-icon) + 16px); height: calc(var(--fnb-icon) + 16px); }
nav.lbl-right .label { font-size: calc(var(--fnb-font) + 2px); max-width: 12em; }
nav.lbl-right.v .item { justify-content: flex-start; }
nav.glass.lbl-right .item, nav.glass.lbl-right .indicator { border-radius: 999px; }
nav.lbl-right .indicator { border-radius: 999px; }
nav.sidebar .indicator, nav.sidebar .item { border-radius: 8px; }
.badge {
  position: absolute; top: -3px; right: 4px; min-width: 16px; height: 16px; padding: 0 4px;
  box-sizing: border-box; border-radius: 8px; background: var(--badge-color, var(--error-color, #db4437));
  color: var(--text-primary-color, #fff); font-size: 10px; font-weight: 700; line-height: 16px;
  text-align: center; pointer-events: none;
}
.badge.dot { min-width: 10px; width: 10px; height: 10px; padding: 0; top: 1px; right: 10px; }
.sep { flex: 0 0 auto; align-self: stretch; width: 1px; margin: 6px 2px; background: var(--fnb-border-c); }
nav.v .sep { width: auto; height: 1px; margin: 2px 6px; }

/* Sous-menus */
.backdrop { position: fixed; inset: 0; pointer-events: auto; background: rgba(0,0,0,.18); z-index: 1; animation: fade .2s; }
.panel {
  position: fixed; z-index: 2; pointer-events: auto; box-sizing: border-box; padding: 12px;
  background: var(--fnb-bg); color: var(--fnb-text);
  border: var(--fnb-border-w) solid var(--fnb-border-c); border-radius: max(var(--fnb-radius), 16px);
  box-shadow: var(--fnb-shadow, 0 8px 28px rgba(0,0,0,.28)); overflow: auto; animation: pop .22s cubic-bezier(.2,.8,.2,1);
}
.ph { display: flex; align-items: center; gap: 6px; margin: -2px 0 10px; min-height: 36px; }
.ph .title { flex: 1; font-weight: 600; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ph .crumb { color: var(--fnb-text2); font-weight: 400; }
.ib { all: unset; cursor: pointer; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--fnb-text2); }
.ib:hover { background: color-mix(in srgb, var(--fnb-text) 8%, transparent); }
.ib ha-icon { --mdc-icon-size: 20px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; }
.tile {
  all: unset; box-sizing: border-box; position: relative; cursor: pointer; user-select: none; -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent; display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 12px 6px 10px; border-radius: 14px; text-align: center; min-height: 88px; justify-content: center;
  background: color-mix(in srgb, var(--fnb-text) 6%, transparent); transition: background-color .2s, transform .15s;
}
.tile:active { transform: scale(.96); }
.tile:focus-visible { outline: 2px solid var(--fnb-accent); }
.tile .ti { display: flex; align-items: center; justify-content: center; }
.tile .ti ha-icon, .tile .ti ha-state-icon { --mdc-icon-size: 26px; color: var(--item-color, var(--fnb-text2)); transition: color .25s; }
.tile.on { background: color-mix(in srgb, var(--item-accent) 20%, transparent); }
.tile.on .ti ha-icon, .tile.on .ti ha-state-icon { color: var(--item-color, var(--item-accent)); }
.tile .st:empty { display: none; }
.tile.sel { box-shadow: inset 0 0 0 2px var(--item-accent); }
.tile .tl { font-size: 12px; font-weight: 500; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
.tile .st { font-size: 11px; color: var(--fnb-text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.tile .more { position: absolute; top: 6px; right: 6px; --mdc-icon-size: 14px; color: var(--fnb-text2); }
.cards { display: grid; gap: 8px; }
.cards + .tiles, .tiles + .cards { margin-top: 10px; }
/* ---- Neumorphisme : relief calculé depuis la couleur de fond du thème ---- */
:host {
  --fnb-neu-base: var(--fnb-neu-color, var(--primary-background-color, #e0e5ec));
  --fnb-neu-light: color-mix(in srgb, var(--fnb-neu-base) 55%, white);
  --fnb-neu-dark: color-mix(in srgb, var(--fnb-neu-base) 72%, black);
  --fnb-neu-dist: 6px;
  --fnb-neu-blur: 14px;
}
nav.neu, .panel.neu {
  background: var(--fnb-neu-base); border-color: transparent;
  box-shadow: var(--fnb-neu-dist) var(--fnb-neu-dist) var(--fnb-neu-blur) var(--fnb-neu-dark),
              calc(-1 * var(--fnb-neu-dist)) calc(-1 * var(--fnb-neu-dist)) var(--fnb-neu-blur) var(--fnb-neu-light);
}
nav.neu { padding: 8px; gap: 8px; }
nav.neu.shape-pill { padding: 8px 12px; }
nav.neu .ind { transition: box-shadow .25s, background-color .25s; }
nav.neu .item.sel .ind {
  background: var(--fnb-neu-base);
  box-shadow: inset 3px 3px 6px var(--fnb-neu-dark), inset -3px -3px 6px var(--fnb-neu-light);
}
nav.neu .item:active .ind { box-shadow: inset 2px 2px 4px var(--fnb-neu-dark), inset -2px -2px 4px var(--fnb-neu-light); }
nav.neu.docked { box-shadow: 0 calc(-1 * var(--fnb-neu-dist)) var(--fnb-neu-blur) var(--fnb-neu-dark); }
nav.neu.docked.top { box-shadow: 0 var(--fnb-neu-dist) var(--fnb-neu-blur) var(--fnb-neu-dark); }
.panel.neu .tile {
  background: var(--fnb-neu-base);
  box-shadow: 4px 4px 9px var(--fnb-neu-dark), -4px -4px 9px var(--fnb-neu-light);
}
.panel.neu .tile.on, .panel.neu .tile:active {
  background: var(--fnb-neu-base);
  box-shadow: inset 3px 3px 7px var(--fnb-neu-dark), inset -3px -3px 7px var(--fnb-neu-light);
}
.panel.neu .tile.sel { box-shadow: inset 3px 3px 7px var(--fnb-neu-dark), inset -3px -3px 7px var(--fnb-neu-light), inset 0 0 0 2px var(--item-accent); }
.panel.neu .ib { box-shadow: 3px 3px 6px var(--fnb-neu-dark), -3px -3px 6px var(--fnb-neu-light); }

/* ---- Neumorphisme plat : barre creusée, onglet actif en relief ---- */
nav.neu-flat {
  background: var(--fnb-neu-base); border-color: transparent;
  box-shadow: inset 4px 4px 10px var(--fnb-neu-dark), inset -4px -4px 10px var(--fnb-neu-light);
  padding: 8px; gap: 8px;
}
nav.neu-flat .item.sel .ind {
  background: var(--fnb-neu-base);
  box-shadow: 3px 3px 7px var(--fnb-neu-dark), -3px -3px 7px var(--fnb-neu-light);
}
.panel.neu-flat { background: var(--fnb-neu-base); border-color: transparent;
  box-shadow: 6px 6px 14px var(--fnb-neu-dark), -6px -6px 14px var(--fnb-neu-light); }
.panel.neu-flat .tile { background: var(--fnb-neu-base);
  box-shadow: inset 3px 3px 7px var(--fnb-neu-dark), inset -3px -3px 7px var(--fnb-neu-light); }
.panel.neu-flat .tile.on { box-shadow: 4px 4px 9px var(--fnb-neu-dark), -4px -4px 9px var(--fnb-neu-light); }

/* ---- Plein : fond couleur d'accent ---- */
nav.solid { background: var(--fnb-accent); border-color: transparent; color: var(--text-primary-color, #fff); }
nav.solid .item, nav.solid .item.sel { color: var(--text-primary-color, #fff); }
nav.solid .ind ha-icon, nav.solid .item.sel .ind ha-icon { color: var(--text-primary-color, #fff); }
nav.solid .item.sel .ind { background: color-mix(in srgb, var(--text-primary-color, #fff) 24%, transparent); }
nav.solid .item:not(.sel) { opacity: .82; }

/* ---- Contour : transparent avec bordure ---- */
nav.outline { background: transparent; box-shadow: none; border: 1.5px solid var(--fnb-border-c); }
nav.outline .item.sel .ind { background: transparent; box-shadow: inset 0 0 0 1.5px var(--item-accent); }
.panel.outline { box-shadow: none; }
.panel.outline .tile { background: transparent; box-shadow: inset 0 0 0 1px var(--fnb-border-c); }
.panel.outline .tile.on { box-shadow: inset 0 0 0 1.5px var(--item-accent); background: transparent; }

/* ---- Minimal : sans fond ni bordure, soulignement de l'onglet actif ---- */
nav.minimal { background: transparent; border-color: transparent; box-shadow: none; }
nav.minimal .item.sel .ind { background: transparent; }
nav.minimal .item.sel .ind::after {
  content: ""; position: absolute; left: 30%; right: 30%; bottom: -2px; height: 3px;
  border-radius: 2px; background: var(--item-accent);
}
nav.minimal.v .item.sel .ind::after { left: -4px; right: auto; top: 25%; bottom: 25%; width: 3px; height: auto; }

/* =================== Animations / translations =================== */
.indicator { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: 0; z-index: 0; pointer-events: none;
  border-radius: 999px; background: color-mix(in srgb, var(--ind-c, var(--fnb-accent)) 22%, transparent); }
nav .item, nav .sb-head, nav .sep { z-index: 1; }
nav.anim-spring .indicator { transition: transform .45s cubic-bezier(.34,1.45,.55,1), width .35s cubic-bezier(.34,1.3,.55,1), height .35s, opacity .3s, background .4s, box-shadow .4s; }
nav.anim-none .indicator { transition: none; }
nav.anim-smooth .indicator { transition: transform .32s cubic-bezier(.4,0,.2,1), width .32s cubic-bezier(.4,0,.2,1), height .32s cubic-bezier(.4,0,.2,1), opacity .25s, background .3s; }
nav.anim .item.sel .ind { background: transparent !important; box-shadow: none !important; }
nav.anim.minimal .item.sel .ind::after { display: none; }
nav.anim-spring { transition: transform .35s cubic-bezier(.3,1.4,.5,1), opacity .3s; }
nav.neu .indicator { background: var(--fnb-neu-base); box-shadow: inset 3px 3px 6px var(--fnb-neu-dark), inset -3px -3px 6px var(--fnb-neu-light); }
nav.neu-flat .indicator { background: var(--fnb-neu-base); box-shadow: 3px 3px 7px var(--fnb-neu-dark), -3px -3px 7px var(--fnb-neu-light); }
nav.solid .indicator { background: color-mix(in srgb, var(--text-primary-color, #fff) 24%, transparent); }
nav.outline .indicator { background: transparent; box-shadow: inset 0 0 0 1.5px var(--ind-c, var(--fnb-accent)); }
nav.minimal .indicator { background: var(--ind-c, var(--fnb-accent)); border-radius: 2px; }
.item.just .ind ha-icon, .item.just .ind img { animation: boing .5s cubic-bezier(.3,1.6,.5,1); }
.item.just .label { animation: lblIn .35s cubic-bezier(.3,1.3,.5,1); }
@keyframes boing { 0% { transform: scale(.8); } 60% { transform: scale(1.18) translateY(-2px); } 100% { transform: none; } }
@keyframes lblIn { from { opacity: 0; transform: translateY(4px); } }
nav.enter-bottom { animation: enterB .5s cubic-bezier(.3,1.3,.5,1); }
nav.enter-top { animation: enterT .5s cubic-bezier(.3,1.3,.5,1); }
nav.enter-left { animation: enterL .5s cubic-bezier(.3,1.2,.5,1); }
nav.enter-right { animation: enterR .5s cubic-bezier(.3,1.2,.5,1); }
nav.sidebar.enter-left, nav.sidebar.enter-right { animation-timing-function: cubic-bezier(.2,.8,.2,1); animation-duration: .35s; }
@keyframes enterB { from { opacity: 0; transform: translateY(calc(100% + 24px)); } }
@keyframes enterT { from { opacity: 0; transform: translateY(calc(-100% - 24px)); } }
@keyframes enterL { from { opacity: 0; transform: translateX(calc(-100% - 24px)); } }
@keyframes enterR { from { opacity: 0; transform: translateX(calc(100% + 24px)); } }
.panel.anim.open-bottom { animation: popUp .38s cubic-bezier(.3,1.35,.5,1); }
.panel.anim.open-top { animation: popDown .38s cubic-bezier(.3,1.35,.5,1); }
.panel.anim.open-left, .panel.anim.open-right { animation: popSide .34s cubic-bezier(.3,1.35,.5,1); }
.panel.anim-smooth.open-bottom, .panel.anim-smooth.open-top, .panel.anim-smooth.open-left, .panel.anim-smooth.open-right { animation-timing-function: cubic-bezier(.4,0,.2,1); }
.panel:not(.anim) { animation: none; }
.panel.anim:not(.open-bottom):not(.open-top):not(.open-left):not(.open-right) { animation: none; }
.panel.anim .tiles.lvl-open .tile { opacity: 0; animation: tin .4s cubic-bezier(.3,1.3,.5,1) forwards; animation-delay: calc(var(--i, 0) * 25ms); }
.panel.anim .tiles.lvl-fwd { animation: lvlFwd .32s cubic-bezier(.3,1.2,.5,1); }
.panel.anim .tiles.lvl-back { animation: lvlBack .32s cubic-bezier(.3,1.2,.5,1); }
.backdrop.still { animation: none; }
@keyframes tin { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes lvlFwd { from { opacity: 0; transform: translateX(28px); } }
@keyframes lvlBack { from { opacity: 0; transform: translateX(-28px); } }

/* =================== Verre poli =================== */
nav.glass {
  --g-text: rgba(225,238,244,.72); --g-label: #fff; --g-ring: rgba(14,20,28,.9);
  background: linear-gradient(180deg, rgba(34,46,56,.62), rgba(14,20,28,.72));
  -webkit-backdrop-filter: blur(22px) saturate(180%); backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid rgba(255,255,255,.09); border-radius: 28px; color: var(--g-text);
  box-shadow: 0 14px 40px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.1), inset 0 -1px 0 rgba(0,0,0,.25);
  gap: 2px;
}
nav.glass::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 0;
  background: radial-gradient(120% 140% at 50% -40%, rgba(255,255,255,.12), transparent 55%); }
nav.glass.shape-pill { border-radius: 999px; }
nav.glass.shape-square { border-radius: 8px; }
nav.glass.docked { border-radius: 0; border-left: none; border-right: none; box-shadow: 0 -8px 30px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.1); }
nav.glass.docked.top { box-shadow: 0 8px 30px rgba(0,0,0,.35), inset 0 -1px 0 rgba(255,255,255,.08); }
nav.glass .item { color: var(--g-text); border-radius: 22px; }
nav.glass .ind { border-radius: 22px; }
nav.glass .ind ha-icon, nav.glass .ind img { color: var(--item-color, var(--item-accent)); filter: saturate(.75) brightness(.95); transition: filter .3s, transform .3s, color .3s; }
/* sélection : icône éclaircie (sombre) / assombrie (clair) pour se détacher de la bulle teintée */
nav.glass .item.sel .ind ha-icon, nav.glass .item.sel .ind img {
  color: color-mix(in srgb, var(--item-color, var(--item-accent)) 45%, #fff);
  filter: drop-shadow(0 0 5px color-mix(in srgb, var(--item-color, var(--item-accent)) 70%, transparent)) drop-shadow(0 1px 1px rgba(0,0,0,.45));
  transform: translateY(-1px); }
nav.glass .label { font-weight: 700; color: var(--g-label); }
nav.glass .item.sel .label { color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
nav.glass .indicator {
  border-radius: 22px;
  background:
    radial-gradient(110% 120% at 50% 0%, color-mix(in srgb, var(--ind-c, var(--item-accent)) 30%, transparent), color-mix(in srgb, var(--ind-c, var(--item-accent)) 10%, transparent)),
    rgba(8,14,20,.38);
  box-shadow: 0 0 14px color-mix(in srgb, var(--ind-c, var(--item-accent)) 35%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--ind-c, var(--item-accent)) 65%, transparent), inset 0 1px 0 rgba(255,255,255,.16);
}
nav.glass.tone-light .indicator {
  background:
    radial-gradient(110% 120% at 50% 0%, color-mix(in srgb, var(--ind-c, var(--item-accent)) 26%, transparent), color-mix(in srgb, var(--ind-c, var(--item-accent)) 8%, transparent)),
    rgba(255,255,255,.55);
  box-shadow: 0 2px 10px color-mix(in srgb, var(--ind-c, var(--item-accent)) 30%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--ind-c, var(--item-accent)) 70%, transparent), inset 0 1px 0 rgba(255,255,255,.9);
}
nav.glass.tone-light .item.sel .ind ha-icon, nav.glass.tone-light .item.sel .ind img {
  color: color-mix(in srgb, var(--item-color, var(--item-accent)) 55%, #0b1a22); filter: none; }
nav.glass.tone-light .item.sel .label { color: #0b1a22; text-shadow: none; }
nav.glass .badge { box-shadow: 0 0 0 2px var(--g-ring); }
nav.glass .badge.dot { animation: gpulse 1.8s ease-in-out infinite; }
@keyframes gpulse { 50% { box-shadow: 0 0 0 2px var(--g-ring), 0 0 0 5px rgba(239,68,68,.35); } }
nav.glass.tone-light {
  --g-text: rgba(27,39,48,.62); --g-label: #14222b; --g-ring: rgba(255,255,255,.95);
  background: linear-gradient(180deg, rgba(255,255,255,.80), rgba(236,241,245,.88)); border-color: rgba(15,30,40,.10);
  box-shadow: 0 14px 40px rgba(20,40,60,.18), inset 0 1px 0 rgba(255,255,255,.9);
}
nav.glass.tone-light::before { background: radial-gradient(120% 140% at 50% -40%, rgba(255,255,255,.6), transparent 55%); }
nav.glass.tone-light.docked { box-shadow: 0 -8px 30px rgba(20,40,60,.14), inset 0 1px 0 rgba(255,255,255,.9); }
nav.glass.tone-light .item:not(.sel) .ind ha-icon { filter: saturate(.95) brightness(.88); }
.backdrop.glass { background: rgba(4,8,12,.35); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); }
.backdrop.glass.tone-light { background: rgba(20,30,40,.18); }
.panel.glass {
  background: linear-gradient(180deg, rgba(30,42,52,.78), rgba(12,18,26,.88)); color: #fff;
  -webkit-backdrop-filter: blur(26px) saturate(180%); backdrop-filter: blur(26px) saturate(180%);
  border: 1px solid rgba(255,255,255,.09); border-radius: 26px;
  box-shadow: 0 20px 50px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.1);
}
.panel.glass .ph .crumb { color: rgba(225,238,244,.6); }
.panel.glass .ib { color: #fff; background: rgba(255,255,255,.06); }
.panel.glass .ib:hover { background: rgba(255,255,255,.12); }
.panel.glass .tiles { grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); }
.panel.glass .tile {
  align-items: flex-start; justify-content: flex-start; text-align: left; gap: 6px; padding: 10px; min-height: 0; border-radius: 18px;
  background: linear-gradient(160deg, rgba(255,255,255,.08), rgba(255,255,255,.03));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.07), inset 0 1px 0 rgba(255,255,255,.06);
}
.panel.glass .tile .ti { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center;
  background: color-mix(in srgb, var(--item-color, var(--item-accent)) 18%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--item-color, var(--item-accent)) 30%, transparent); transition: background .3s; }
.panel.glass .tile .ti ha-icon, .panel.glass .tile .ti ha-state-icon { --mdc-icon-size: 21px; color: var(--item-color, var(--item-accent)); }
.panel.glass .tile .tl { font-size: 12.5px; font-weight: 700; color: #fff; }
.panel.glass .tile .st { color: rgba(225,238,244,.6); margin-top: -4px; }
.panel.glass .tile .more { top: 9px; right: 7px; --mdc-icon-size: 18px; color: rgba(255,255,255,.45); }
.panel.glass .tile.on { background: linear-gradient(160deg, color-mix(in srgb, var(--item-accent) 30%, transparent), color-mix(in srgb, var(--item-accent) 10%, transparent));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--item-accent) 55%, transparent), 0 6px 18px -8px var(--item-accent); }
.panel.glass .tile.on .ti { background: var(--item-accent); }
.panel.glass .tile.on .ti ha-icon, .panel.glass .tile.on .ti ha-state-icon { color: #fff; color: lch(from var(--item-accent) calc((62 - l) * infinity) 0 0); }
.panel.glass .tile.on .st, .panel.glass .tile.on .more { color: #fff; }
.panel.glass .tile.on .tl { text-shadow: 0 1px 2px rgba(0,0,0,.5); }
.panel.glass.tone-light .tile.on .tl { text-shadow: none; }
.panel.glass .tile.sel { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--item-accent) 70%, transparent); background: color-mix(in srgb, var(--item-accent) 12%, transparent); }
.panel.glass.tone-light { background: linear-gradient(180deg, rgba(255,255,255,.86), rgba(238,243,246,.92)); color: #14222b;
  border-color: rgba(15,30,40,.10); box-shadow: 0 20px 50px rgba(20,40,60,.22), inset 0 1px 0 rgba(255,255,255,.9); }
.panel.glass.tone-light .ph .crumb { color: rgba(27,39,48,.7); }
.panel.glass.tone-light .ib { color: #14222b; background: rgba(15,30,40,.06); }
.panel.glass.tone-light .tile { background: linear-gradient(160deg, rgba(255,255,255,.9), rgba(255,255,255,.6)); box-shadow: inset 0 0 0 1px rgba(15,30,40,.08), 0 2px 8px -4px rgba(20,40,60,.15); }
.panel.glass.tone-light .tile .tl { color: #14222b; }
.panel.glass.tone-light .tile .st { color: rgba(27,39,48,.6); }
.panel.glass.tone-light .tile .more { color: rgba(27,39,48,.4); }
.panel.glass.tone-light .tile.on .st, .panel.glass.tone-light .tile.on .more { color: color-mix(in srgb, var(--item-accent) 55%, #0b1a22); }

/* =================== Barre latérale (façon sidebar HA) =================== */
nav.sidebar {
  flex-direction: column; align-items: stretch; gap: 0 !important; width: var(--fnb-sb-w); height: 100%; max-height: none;
  padding: 0 0 calc(8px + env(safe-area-inset-bottom, 0px)) !important; border-radius: 0 !important; border: none;
  overflow-x: hidden; overflow-y: auto; transition: width .3s cubic-bezier(.4,0,.2,1);
  border-right: 1px solid var(--divider-color, rgba(0,0,0,.12));
}
nav.sidebar.right { border-right: none; border-left: 1px solid var(--divider-color, rgba(0,0,0,.12)); }
nav.sidebar.sb-theme { background: var(--sidebar-background-color, var(--primary-background-color)); color: var(--sidebar-text-color, var(--primary-text-color)); box-shadow: none; }
nav.sidebar.neu { box-shadow: var(--fnb-neu-dist) 0 var(--fnb-neu-blur) var(--fnb-neu-dark); border-color: transparent; }
nav.sidebar.neu.right { box-shadow: calc(-1 * var(--fnb-neu-dist)) 0 var(--fnb-neu-blur) var(--fnb-neu-dark); }
nav.sidebar.neu-flat { box-shadow: inset -4px 0 10px var(--fnb-neu-dark); border-color: transparent; }
nav.sidebar.solid, nav.sidebar.glass { border-color: transparent; }
nav.sidebar.outline { background: transparent; }
nav.sidebar.minimal { background: transparent; border-color: transparent; }
nav.sidebar.glass { border-radius: 0; border-top: none; border-bottom: none; }
nav.sidebar.glass.left { border-left: none; } nav.sidebar.glass.right { border-right: none; }
nav.sidebar .sb-head { display: flex; align-items: center; gap: 4px; height: 56px; flex: 0 0 56px; padding: 0 4px; box-sizing: border-box;
  border-bottom: 1px solid var(--divider-color, rgba(0,0,0,.12)); margin-bottom: 4px; position: relative; }
nav.sidebar .sb-head .ib { width: 48px; height: 48px; flex: 0 0 48px; color: inherit; }
nav.sidebar .sb-head .ib ha-icon { --mdc-icon-size: 24px; }
nav.sidebar .sb-title { font-size: 20px; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: opacity .2s; }
nav.sidebar.collapsed .sb-title { opacity: 0; }
nav.sidebar .spacer { flex: 1 1 auto; min-height: 8px; }
nav.sidebar .item {
  flex: 0 0 auto; flex-direction: row; justify-content: flex-start; gap: 12px; height: 40px; min-height: 40px; min-width: 0;
  margin: 2px 8px; padding: 0 8px 0 0; border-radius: 8px; color: inherit; overflow: hidden;
}
nav.sidebar .item:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
nav.sidebar .ind { width: 40px; height: 40px; flex: 0 0 40px; border-radius: 8px; background: none !important; box-shadow: none !important; }
nav.sidebar .ind ha-icon, nav.sidebar .ind img { --mdc-icon-size: 24px; width: 24px; height: 24px; }
nav.sidebar.sb-theme .ind ha-icon { color: var(--item-color, var(--sidebar-icon-color, var(--secondary-text-color))); }
nav.sidebar .label { flex: 1 1 auto; font-size: 14px; font-weight: 500; max-width: none; text-align: left; transition: opacity .2s; }
nav.sidebar.collapsed .label { opacity: 0; }
nav.sidebar.sb-theme .item.sel { color: var(--sidebar-selected-text-color, var(--primary-color)); }
nav.sidebar.sb-theme .item.sel .ind ha-icon { color: var(--item-color, var(--sidebar-selected-icon-color, var(--primary-color))); }
nav.sidebar .item.sel .label { font-weight: 600; }
nav.sidebar.solid .item.sel, nav.sidebar.solid .item { color: var(--text-primary-color, #fff); }
nav.sidebar:not(.anim) .item.sel { background: color-mix(in srgb, var(--item-accent) 14%, transparent); }
nav.sidebar .indicator { border-radius: 8px; }
nav.sidebar.sb-theme .indicator { background: color-mix(in srgb, var(--ind-c, var(--fnb-accent)) 14%, transparent); }
nav.sidebar.glass .indicator, nav.sidebar.neu .indicator, nav.sidebar.neu-flat .indicator { border-radius: 14px; }
nav.sidebar.minimal .indicator { border-radius: 2px; }
nav.sidebar.glass .item, nav.sidebar.neu .item, nav.sidebar.neu-flat .item { border-radius: 14px; }
nav.sidebar.glass .item.sel .ind ha-icon { transform: none; }
nav.sidebar.neu:not(.anim) .item.sel, nav.sidebar.neu-flat:not(.anim) .item.sel { background: var(--fnb-neu-base); box-shadow: inset 3px 3px 6px var(--fnb-neu-dark), inset -3px -3px 6px var(--fnb-neu-light); }
nav.sidebar .item:hover { transform: none; }
nav.sidebar.anim-spring .item:active { transform: scale(.97); }
nav.sidebar .badge { position: static; flex: 0 0 auto; margin-left: auto; }
nav.sidebar .badge.dot { margin-right: 6px; }
nav.sidebar.collapsed .badge { position: absolute; top: 3px; left: 24px; margin: 0; }
nav.sidebar.collapsed .badge.dot { top: 6px; left: 28px; }
nav.sidebar .sep { width: auto; height: 1px; margin: 6px 8px; flex: 0 0 1px; }
nav.sidebar.glass .label { color: inherit; }
nav.sidebar.glass .item { color: var(--g-text); }
nav.sidebar.glass .item.sel { color: #fff; }
nav.sidebar.glass.tone-light .item.sel { color: #0b1a22; }
nav.sidebar.glass .sb-head { border-bottom-color: rgba(255,255,255,.09); color: var(--g-label); }

@keyframes pop { from { opacity: 0; transform: translateY(8px) scale(.98); } }
@keyframes popUp { from { opacity: 0; transform: translateY(16px) scale(.92); } }
@keyframes popDown { from { opacity: 0; transform: translateY(-16px) scale(.92); } }
@keyframes popSide { from { opacity: 0; transform: scale(.92); } }
@keyframes fade { from { opacity: 0; } }
`;

/* ------------------------------------------------------------------ */
/* Élément barre                                                       */
/* ------------------------------------------------------------------ */

class FusionNavbarBar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${BAR_CSS}</style><span class="fnb-probe" aria-hidden="true"></span><nav part="bar"></nav><div class="pop"></div><style class="user"></style>`;
    this.nav = this.shadowRoot.querySelector("nav");
    this.pop = this.shadowRoot.querySelector(".pop");
    this._indEl = document.createElement("span");
    this._indEl.className = "indicator";
    this._indHad = false;
    this._selKey = undefined;
    this._wasVisible = false;
    this.userStyle = this.shadowRoot.querySelector("style.user");
    this._tpl = new Templates(() => { this._tplv++; this._render(true); });
    this._tplv = 0;
    this._renderKey = "";
    this._popup = null;
    this._pressing = false;
    this._scrollHidden = false;
    this._themeKeys = [];
    this._onKey = (e) => { if (e.key === "Escape" && this._popup) { e.stopPropagation(); this._popBack(); } };
  }

  disconnectedCallback() { this._closePopup(); this._tpl.clear(); }

  /* Appelé par le contrôleur ou la carte */
  update({ hass, cfg, ctx, edit }) {
    const cfgStr = JSON.stringify(cfg);
    if (cfgStr !== this._cfgStr) {
      this._cfgStr = cfgStr;
      this._entityIds = [...collectEntityIds(cfg.routes), ...collectEntityIds(cfg.visibility)];
      this.userStyle.textContent = cfg.styles || "";
      this._renderKey = "";
    }
    this.hass = hass; this.cfg = cfg; this.ctx = ctx;
    const narrow = ctx.narrow;
    const dp = cfg.desktop_position;
    this.sidebar = !narrow && (dp === "sidebar_left" || dp === "sidebar_right");
    const side = narrow ? (cfg.mobile_position === "top" ? "top" : "bottom") : this.sidebar ? (dp === "sidebar_right" ? "right" : "left") : dp;
    this.side = side;
    let visible = true;
    if (!this.inline) {
      if (edit && cfg.hide_in_edit) visible = false;
      if (side === "hidden") visible = false;
      if (!checkConditions(cfg.visibility, hass)) visible = false;
    }
    this.visible = visible;
    this.style.display = visible ? "" : "none";
    if (!visible) { this._closePopup(); this._wasVisible = false; this._indHad = false; return false; }
    this._render(false);
    if (!this._wasVisible && !this.inline && cfg.animation !== "none") this._enter();
    this._wasVisible = true;
    if (this._popup) this._refreshPopup();
    return true;
  }

  _enter() {
    const cls = `enter-${this.side}`;
    const nav = this.nav;
    nav.classList.add(cls);
    const done = () => { nav.classList.remove(cls); nav.removeEventListener("animationend", done); };
    nav.addEventListener("animationend", done);
    setTimeout(done, 900);
  }

  get collapsed() {
    if (this._sbCollapsed === undefined) {
      let v = null;
      try { v = localStorage.getItem(`fusion-navbar-sb:${this.ctx?.srcDash || ""}`); } catch (e) {}
      this._sbCollapsed = v === null ? !!this.cfg?.sidebar_collapsed : v === "1";
    }
    return this._sbCollapsed;
  }

  _toggleSidebar() {
    this._sbCollapsed = !this.collapsed;
    try { localStorage.setItem(`fusion-navbar-sb:${this.ctx?.srcDash || ""}`, this._sbCollapsed ? "1" : "0"); } catch (e) {}
    haptic(this.cfg);
    this._render(true);
    Ctl.schedule(0);
    const t0 = performance.now();
    const follow = () => {
      this._indHad = false;
      this._moveIndicator();
      if (performance.now() - t0 < 360) requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }

  get sidebarWidth() { return this.collapsed ? 56 : Math.max(160, Number(this.cfg.sidebar_width) || 256); }

  get orient() { return this.side === "left" || this.side === "right" ? "v" : "h"; }

  wantsHideHeader() { return this.wantsHide("hide_header"); }

  wantsHide(key) {
    const h = this.cfg?.[key];
    if (h === true || h === "always") return true;
    if (h === "mobile") return this.ctx.narrow;
    if (h === "desktop") return !this.ctx.narrow;
    return false;
  }

  setScrollHidden(v) {
    this._scrollHidden = v;
    const on = v && this.cfg?.auto_hide && this.ctx?.narrow && !this._popup;
    this.nav.classList.toggle("scroll-hide", !!on);
  }

  applyTheme(vars) {
    for (const k of this._themeKeys) if (!(k in vars)) this.style.removeProperty(k);
    for (const [k, v] of Object.entries(vars)) this.style.setProperty(k, v);
    this._themeKeys = Object.keys(vars);
    this._themeSig = Object.values(vars).join("|").length + ":" + (vars["--primary-background-color"] || "");
  }

  /* Placement (mode fixe) */
  place(geo, offset) {
    const cfg = this.cfg;
    const docked = this.ctx.narrow && cfg.mobile_style === "docked" && this.orient === "h";
    const m = docked ? 0 : 10;
    const s = this.style;
    s.left = s.right = s.top = s.bottom = s.width = s.height = "";
    const safeTop = geo.headerHidden ? " + env(safe-area-inset-top, 0px)" : "";
    if (this.sidebar) {
      s.top = `${geo.top}px`;
      s.height = `${Math.max(0, window.innerHeight - geo.top)}px`;
      s.padding = "0";
      if (this.side === "left") s.left = `${geo.left + offset}px`;
      else s.right = `${window.innerWidth - (geo.left + geo.width) + offset}px`;
      this._moveIndicator();
      return this.sidebarWidth;
    }
    if (this.orient === "h") {
      s.left = `${geo.left}px`;
      s.width = `${geo.width}px`;
      s.padding = docked ? "0" : `0 ${m}px`;
      const just = { start: "flex-start", end: "flex-end" }[cfg.align] || "center";
      s.justifyContent = just;
      if (this.side === "top") s.top = `calc(${geo.top + offset + (docked ? 0 : m)}px${docked ? "" : safeTop})`;
      else s.bottom = `calc(${offset + (docked ? 0 : m)}px${docked ? "" : " + env(safe-area-inset-bottom, 0px)"})`;
    } else {
      s.top = `${geo.top + m}px`;
      s.height = `${Math.max(0, window.innerHeight - geo.top - 2 * m)}px`;
      s.padding = "0";
      if (this.side === "left") s.left = `${geo.left + m + offset}px`;
      else s.right = `${window.innerWidth - (geo.left + geo.width) + m + offset}px`;
    }
    this._moveIndicator();
    return this.orient === "h" ? this.nav.offsetHeight + (docked ? 0 : m) : this.nav.offsetWidth + m;
  }

  /* Bulle de sélection qui glisse d'un onglet à l'autre */
  _moveIndicator() {
    const ind = this._indEl;
    if (!ind.isConnected) return;
    const sel = this.nav.querySelector(".item.sel");
    if (!this._animOn || !sel || !this.visible) { ind.style.opacity = "0"; if (!sel) this._indHad = false; return; }
    let x, y, w, h;
    if (this.sidebar) {
      x = sel.offsetLeft; y = sel.offsetTop; w = sel.offsetWidth; h = sel.offsetHeight;
      if (this.cfg.style === "minimal") { x = this.side === "right" ? x + w - 3 : x - 6; w = 3; y = y + h * 0.2; h = h * 0.6; }
      else if (this.cfg.bubble_width === "custom") {
        const cw = Math.min(w, Math.max(24, Number(this.cfg.bubble_width_px) || w));
        if (this.side === "right") x = x + w - cw;
        w = cw;
      }
    }
    else {
      const t = sel.querySelector(".ind") || sel;
      x = sel.offsetLeft + (t === sel ? 0 : t.offsetLeft);
      y = sel.offsetTop + (t === sel ? 0 : t.offsetTop);
      w = t.offsetWidth; h = t.offsetHeight;
      const bw = this.cfg.bubble_width === "auto" && this.cfg.label_position === "right" ? "item" : this.cfg.bubble_width;
      if (bw === "item" && this.cfg.style !== "minimal") { x = sel.offsetLeft; y = sel.offsetTop; w = sel.offsetWidth; h = sel.offsetHeight; }
      else if (bw === "custom") {
        const cw = Math.max(8, Number(this.cfg.bubble_width_px) || w);
        if (this.orient === "v" && this.cfg.style === "minimal") { /* trait vertical : largeur sans objet */ }
        else { x = x + w / 2 - cw / 2; w = cw; }
      }
      if (this.cfg.style === "minimal") {
        if (this.orient === "v") { x = x - 6; w = 3; y = y + h * 0.2; h = h * 0.6; }
        else { const lw = bw === "custom" ? w : Math.max(14, w * 0.42); x = x + (w - lw) / 2; y = y + h; w = lw; h = 3; }
      }
    }
    if (!w || !h) return;
    ind.style.setProperty("--ind-c", sel.style.getPropertyValue("--item-color") || sel.style.getPropertyValue("--item-accent") || "var(--fnb-accent)");
    const first = !this._indHad;
    if (first) ind.style.transition = "none";
    ind.style.transform = `translate(${x}px, ${y}px)`;
    ind.style.width = `${w}px`;
    ind.style.height = `${h}px`;
    ind.style.opacity = "1";
    if (first) { void ind.offsetWidth; ind.style.transition = ""; this._indHad = true; }
  }

  /* ---------- construction des onglets ---------- */
  _val(v) { const r = this._tpl.get(this.hass, v); return r === undefined ? "" : r; }

  _routes() {
    const { cfg, ctx, hass } = this;
    const out = [];
    const view = ctx.views?.[ctx.viewIndex];
    if (cfg.subview_back && view?.subview && !this.inline) {
      out.push({ kind: "back", icon: "mdi:arrow-left", label: hass.localize?.("ui.common.back") || rt(hass).back, _back: view.back_path });
    }
    if (cfg.auto_views) {
      (ctx.srcViews || []).forEach((v, i) => {
        if (v.subview || !viewVisibleForUser(v.visible, hass)) return;
        out.push({ icon: v.icon || (v.title ? "" : "mdi:view-dashboard-outline"), label: v.title || v.path || `${rt(hass).view} ${i + 1}`, url: `/${ctx.srcDash}/${v.path ? encodeURIComponent(v.path) : i}` });
      });
      if (cfg.routes.length && out.length) out.push({ kind: "sep" });
    }
    for (const r of cfg.routes) {
      if (!r || typeof r !== "object") continue;
      if (!userAllowed(r, hass)) continue;
      if (r.hidden !== undefined) {
        const h = Templates.is(r.hidden) ? this._val(r.hidden) : r.hidden;
        if (h === true || String(h).toLowerCase() === "true" || h === "on") continue;
      }
      out.push(r);
    }
    return out;
  }

  _isSelected(r) {
    if (r.kind && r.kind !== "link") return false;
    const ctx = this.ctx;
    if (r.selected !== undefined) {
      const v = Templates.is(r.selected) ? this._val(r.selected) : r.selected;
      return v === true || String(v).toLowerCase() === "true";
    }
    if (r.url && isUrlActive(resolveUrl(r.url, ctx.srcDash), ctx)) return true;
    if (r.tap_action?.action === "navigate" && isUrlActive(resolveUrl(r.tap_action.navigation_path, ctx.srcDash), ctx)) return true;
    const walk = (items, d) => d < 4 && (items || []).some((it) => (it.url && isUrlActive(resolveUrl(it.url, ctx.srcDash), ctx)) || walk(it.popup, d + 1));
    return walk(r.popup, 0);
  }

  _badge(b) {
    if (!b || typeof b !== "object") return null;
    const hass = this.hass;
    let txt = null, dot = false;
    if (b.template) {
      const v = this._val(b.template);
      const s = String(v ?? "").trim();
      const l = s.toLowerCase();
      if (!s || ["0", "false", "off", "none", "unknown", "unavailable"].includes(l)) return null;
      if (l === "true" || l === "on") dot = true; else txt = s;
    } else if (Array.isArray(b.entities) && b.entities.length) {
      const n = b.entities.filter((id) => isActiveState(hass.states[id], b.active_state)).length;
      if (!n) return null;
      if (b.count === false) dot = true; else txt = String(n);
    } else if (b.entity) {
      const s = hass.states[b.entity];
      if (!s) return null;
      const num = Number(s.state);
      if (s.state !== "" && !isNaN(num) && b.active_state === undefined) {
        if (num <= 0) return null;
        txt = String(num);
      } else if (isActiveState(s, b.active_state)) dot = true;
      else return null;
    } else return null;
    if (txt && /^\d+$/.test(txt) && +txt > 99) txt = "99+";
    if (txt && txt.length > 4) txt = txt.slice(0, 4);
    return { txt, dot, color: cssColor(b.color) };
  }

  _look(r) {
    const s = r.entity ? this.hass.states[r.entity] : null;
    const on = s ? isActiveState(s, r.active_state) : false;
    let icon = this._val(on && r.active_icon ? r.active_icon : r.icon);
    let color = this._val(on && r.active_color ? r.active_color : r.color);
    if (!icon && !r.image && s && !r.label) icon = s.attributes?.icon || "";
    return { on, icon, color: cssColor(color), image: this._val(r.image) };
  }

  _render(force) {
    if (!this.cfg || !this.hass) return;
    if (this._pressing && !force) { this._pending = true; return; }
    const { cfg, ctx, hass } = this;
    const sig = (this._entityIds || []).map((id) => { const s = hass.states[id]; return s ? s.state + s.last_updated : "-"; }).join("|");
    const key = JSON.stringify([ctx.path, location.search, ctx.viewIndex, ctx.narrow, this.side, this.sidebar, this.sidebar && this.collapsed, sig, this._tplv, hass.user?.id, this.inline, (ctx.srcViews || []).length, hass.themes?.darkMode, hass.themes?.theme, hass.selectedTheme?.theme, hass.selectedTheme?.dark, this._themeSig]);
    if (!force && key === this._renderKey) return;
    this._renderKey = key;

    const sz = SIZES[cfg.size];
    const h = this.style;
    h.setProperty("--fnb-item", `${sz.item}px`);
    h.setProperty("--fnb-icon", `${sz.icon}px`);
    h.setProperty("--fnb-font", `${sz.font}px`);
    h.setProperty("--fnb-accent", cssColor(cfg.accent) || "var(--primary-color)");
    if (cfg.neu_color) h.setProperty("--fnb-neu-color", cssColor(cfg.neu_color)); else h.removeProperty("--fnb-neu-color");
    if (cfg.neu_depth) h.setProperty("--fnb-neu-dist", `${Number(cfg.neu_depth) || 6}px`); else h.removeProperty("--fnb-neu-dist");
    this.setAttribute("orient", this.orient);

    const docked = !this.inline && ctx.narrow && cfg.mobile_style === "docked" && this.orient === "h";
    const nav = this.nav;
    const sb = this.sidebar;
    const anim = `anim anim-${cfg.animation === "smooth" ? "smooth" : cfg.animation === "none" ? "none" : "spring"}`;
    this._animOn = true;
    const keep = [...nav.classList].filter((c) => c.startsWith("enter-") || c === "scroll-hide");
    nav.className = [
      this.orient, styleClass(cfg, hass, this), `shape-${cfg.shape}`, docked ? "docked" : "", anim,
      this.side === "top" ? "top" : this.side === "bottom" ? "bottom" : this.side,
      !docked && !sb && cfg.width === "full" && this.orient === "h" ? "full" : "",
      sb ? "sidebar" : "", sb && this.collapsed ? "collapsed" : "", sb && cfg.style === "theme" ? "sb-theme" : "",
      !sb && cfg.label_position === "right" ? "lbl-right" : "",
      ...keep,
    ].filter(Boolean).join(" ");
    nav.style.width = !docked && !sb && cfg.width === "fixed" && this.orient === "h" ? `min(${cfg.width_px}px, 100%)` : "";
    nav.style.setProperty("--fnb-sb-w", `${sb ? this.sidebarWidth : 0}px`);

    const labelsMode = sb ? "all" : (!ctx.narrow && cfg.desktop_labels) || cfg.labels;
    let items = this._routes();
    if (sb) {
      // façon barre latérale HA : onglets en haut, boutons système en bas
      const sys = items.filter((r) => ["menu", "search", "assist", "edit"].includes(r.kind));
      items = [...items.filter((r) => !sys.includes(r)), { kind: "spacer" }, ...sys];
    }
    this._items = items;
    const selIdx = items.findIndex((r) => r.kind !== "sep" && r.kind !== "spacer" && this._isSelected(r));
    const selKey = selIdx >= 0 ? `${selIdx}:${items[selIdx].url || items[selIdx].label || ""}` : "";
    const bump = this._selKey !== undefined && selKey && selKey !== this._selKey && cfg.animation !== "none";
    this._selKey = selKey;
    const title = cfg.sidebar_title || hass.panels?.[ctx.srcDash]?.title || "Home Assistant";
    const head = sb
      ? `<div class="sb-head"><button class="ib sb-toggle" aria-label="${esc(rt(hass).toggleSb)}"><ha-icon icon="${this.collapsed ? "mdi:menu" : "mdi:menu-open"}"></ha-icon></button><span class="sb-title">${esc(title)}</span></div>`
      : "";
    nav.innerHTML = head + items.map((r, i) => {
      if (r.kind === "sep") return `<span class="sep"></span>`;
      if (r.kind === "spacer") return `<span class="spacer"></span>`;
      const sel = i === selIdx;
      const look = this._look(r);
      const label = this._val(r.label);
      const badge = this._badge(r.badge);
      const accent = look.color || "var(--fnb-accent)";
      const showLabel = label && (labelsMode === "all" || (labelsMode === "active" && sel) || (!look.icon && !look.image));
      const iconHtml = look.image
        ? `<img src="${esc(look.image)}" alt="">`
        : look.icon ? `<ha-icon icon="${esc(look.icon)}"></ha-icon>` : "";
      const badgeHtml = badge ? `<span class="badge ${badge.dot ? "dot" : ""}" style="${badge.color ? `--badge-color:${esc(badge.color)}` : ""}">${badge.dot ? "" : esc(badge.txt)}</span>` : "";
      const style = `--item-accent:${esc(accent)};${look.color ? `--item-color:${esc(look.color)};` : ""}${cfg.width === "fixed" && !docked && this.orient === "h" ? "flex:1 1 0;" : ""}`;
      const inner = sb
        ? `<span class="ind">${iconHtml || `<ha-icon icon="mdi:circle-medium"></ha-icon>`}</span><span class="label">${esc(label)}</span>${badgeHtml}`
        : iconHtml
          ? `<span class="ind">${iconHtml}${badgeHtml}</span>${showLabel ? `<span class="label">${esc(label)}</span>` : ""}`
          : `<span class="ind txt-only">${esc(label)}${badgeHtml}</span>`;
      return `<button class="item ${sel ? "sel" : ""} ${sel && bump ? "just" : ""} ${look.on ? "on" : ""}" data-i="${i}" role="link" aria-current="${sel ? "page" : "false"}" aria-label="${esc(label || look.icon)}" title="${esc(label)}" style="${style}">${inner}</button>`;
    }).join("");

    nav.prepend(this._indEl);
    nav.querySelector(".sb-toggle")?.addEventListener("click", () => this._toggleSidebar());
    nav.querySelectorAll(".item").forEach((btn) => {
      const r = this._items[+btn.dataset.i];
      bindGestures(btn, {
        tap: () => this._tap(r),
        hold: hasPopup(r) || r.hold_action ? () => this._hold(r) : null,
        dbl: r.double_tap_action ? () => { haptic(cfg); runAction(r.double_tap_action, r, this, ctx); } : null,
        onPress: (p) => { this._pressing = p; if (!p && this._pending) { this._pending = false; setTimeout(() => this._render(true), 0); } },
      });
    });
    this.setScrollHidden(this._scrollHidden);
    this._tpl.sweep();
    if (this.inline) requestAnimationFrame(() => this._moveIndicator());
    else this._moveIndicator();
  }

  _tap(r) {
    const { cfg, ctx } = this;
    haptic(cfg);
    switch (r.kind) {
      case "menu": {
        if (Ctl.sidebarHidden || Ctl.sidebarPeek) {
          Ctl.sidebarPeek = !Ctl.sidebarPeek;
          Ctl.update();
          if (Ctl.sidebarPeek && ctx.narrow) {
            const ev = new Event("hass-toggle-menu", { bubbles: true, composed: true });
            ev.detail = {}; ev.__fnb = true;
            this.dispatchEvent(ev);
          }
          return;
        }
        fire(this, "hass-toggle-menu");
        return;
      }
      case "search": openSearch(this, r.search_mode); return;
      case "assist": openAssist(this, Ctl.root); return;
      case "edit": {
        const path = location.pathname;
        if (r.disable_kiosk_mode) { navigate(`${path}?disable_km&edit=1`); return; }
        const lv = Ctl.root?.lovelace;
        if (lv?.setEditMode) lv.setEditMode(true); else navigate(`${path}?edit=1`);
        return;
      }
      case "back": {
        const bp = r._back || ctx.views?.[ctx.viewIndex]?.back_path;
        if (bp) navigate(resolveUrl(bp, ctx.dash));
        else if (history.state?.from !== undefined) history.back();
        else navigate(`/${ctx.dash}`, true);
        return;
      }
      default: break;
    }
    if (r.tap_action && r.tap_action.action) { runAction(r.tap_action, r, this, ctx); return; }
    if (r.url) {
      const u = resolveUrl(this._val(r.url), ctx.srcDash);
      if (isExternal(u)) window.open(u, "_blank"); else navigate(u);
      return;
    }
    if (hasPopup(r)) { this._openPopup(r); return; }
    if (r.entity) runAction({ action: "more-info" }, r, this, ctx);
  }

  _hold(r) {
    haptic(this.cfg, "medium");
    if (hasPopup(r)) this._openPopup(r);
    else if (r.hold_action) runAction(r.hold_action, r, this, this.ctx);
  }

  /* ---------- sous-menus ---------- */
  _openPopup(r) {
    this._closePopup();
    this._popup = { stack: [this._level(r)] };
    window.addEventListener("keydown", this._onKey, true);
    this.nav.classList.remove("scroll-hide");
    this._renderPopup("open");
  }

  _level(r) { return { title: this._val(r.label) || "", items: r.popup || [], cards: r.popup_cards || [], cardEls: null }; }

  _closePopup() {
    if (!this._popup) return;
    this._popup = null;
    this.pop.innerHTML = "";
    window.removeEventListener("keydown", this._onKey, true);
  }

  _popBack() {
    if (!this._popup) return;
    if (this._popup.stack.length > 1) { this._popup.stack.pop(); this._renderPopup("back"); }
    else this._closePopup();
  }

  _tileData(it) {
    const { hass, ctx } = this;
    const s = it.entity ? hass.states[it.entity] : null;
    const on = s ? isActiveState(s, it.active_state) : false;
    const sel = !!(it.url && isUrlActive(resolveUrl(it.url, ctx.srcDash), ctx));
    let st = "";
    if (s && it.show_state !== false) {
      try { st = hass.formatEntityState ? hass.formatEntityState(s) : s.state; } catch (e) { st = s.state; }
    }
    const own = (on && it.active_icon) || it.icon || s?.attributes?.icon;
    const icon = own || (hasPopup(it) ? "mdi:folder-outline" : "mdi:circle-medium");
    const color = cssColor((on && it.active_color) || it.color);
    // sans icône définie : icône par défaut de l'entité (domaine / classe / état) via ha-state-icon
    const stateIcon = !own && !!s && !hasPopup(it);
    return { s, on, sel, st, icon, color, stateIcon };
  }

  /* Mise à jour des états sans reconstruire (pas d'animation rejouée) */
  _refreshPopup() {
    const P = this._popup;
    if (!P || !this._popItems) return;
    this.pop.querySelectorAll(".tile").forEach((t) => {
      const it = this._popItems[+t.dataset.i];
      if (!it) return;
      const d = this._tileData(it);
      t.classList.toggle("on", d.on);
      t.classList.toggle("sel", d.sel);
      const ti = t.querySelector(".ti");
      if (d.stateIcon && !ti.querySelector("ha-state-icon")) ti.innerHTML = `<ha-state-icon data-e="${esc(it.entity)}"></ha-state-icon>`;
      else if (!d.stateIcon) { if (!ti.querySelector("ha-icon")) ti.innerHTML = `<ha-icon></ha-icon>`; ti.querySelector("ha-icon").setAttribute("icon", d.icon); }
      t.style.setProperty("--item-accent", d.color || "var(--fnb-accent)");
      if (d.color) t.style.setProperty("--item-color", d.color); else t.style.removeProperty("--item-color");
      const stEl = t.querySelector(".st");
      if (stEl) stEl.textContent = d.st;
    });
    this._syncStateIcons();
    const lvl = P.stack[P.stack.length - 1];
    (lvl.cardEls || []).forEach((el) => (el.hass = this.hass));
  }

  _renderPopup(dir = "open") {
    const P = this._popup;
    if (!P) return;
    const { hass, ctx, cfg } = this;
    const lvl = P.stack[P.stack.length - 1];
    const items = (lvl.items || []).filter((it) => it && userAllowed(it, hass));
    const crumbs = P.stack.map((s) => esc(s.title)).filter(Boolean);
    this._popItems = items;
    const tiles = items.map((it, i) => {
      const d = this._tileData(it);
      const label = it.label || d.s?.attributes?.friendly_name || it.entity || "";
      const more = hasPopup(it) ? `<ha-icon class="more" icon="mdi:chevron-right"></ha-icon>` : "";
      return `<button class="tile ${d.on ? "on" : ""} ${d.sel ? "sel" : ""}" data-i="${i}" style="--i:${i};--item-accent:${esc(d.color || "var(--fnb-accent)")};${d.color ? `--item-color:${esc(d.color)}` : ""}">${more}<span class="ti">${d.stateIcon ? `<ha-state-icon data-e="${esc(it.entity)}"></ha-state-icon>` : `<ha-icon icon="${esc(d.icon)}"></ha-icon>`}</span><span class="tl">${esc(label)}</span><span class="st">${esc(d.st)}</span></button>`;
    }).join("");

    const glass = styleClass(cfg, hass, this);
    const animCls = cfg.animation === "none" ? "" : `anim anim-${cfg.animation === "smooth" ? "smooth" : "spring"}`;
    const keepBackdrop = dir !== "open" && this.pop.querySelector(".backdrop");
    const cardsTop = (cfg.cards_position || "top") === "top";
    this.pop.innerHTML = `<div class="backdrop ${glass} ${keepBackdrop ? "still" : ""}"></div>
      <div class="panel ${glass} ${animCls} ${dir === "open" ? `open-${this.side}` : ""}" role="dialog" aria-label="${esc(lvl.title)}">
        <div class="ph">
          ${P.stack.length > 1 ? `<button class="ib back" aria-label="${esc(rt(hass).back)}"><ha-icon icon="mdi:arrow-left"></ha-icon></button>` : ""}
          <div class="title">${crumbs.map((c, i) => (i < crumbs.length - 1 ? `<span class="crumb">${c} › </span>` : c)).join("")}</div>
          <button class="ib close" aria-label="${esc(rt(hass).close)}"><ha-icon icon="mdi:close"></ha-icon></button>
        </div>
        ${cardsTop ? `<div class="cards"></div>` : ""}
        ${tiles ? `<div class="tiles lvl-${dir}">${tiles}</div>` : ""}
        ${!cardsTop ? `<div class="cards"></div>` : ""}
      </div>`;

    const panel = this.pop.querySelector(".panel");
    this._positionPanel(panel);
    this.pop.querySelector(".backdrop").addEventListener("click", () => this._closePopup());
    this.pop.querySelector(".close").addEventListener("click", () => this._closePopup());
    this.pop.querySelector(".back")?.addEventListener("click", () => this._popBack());
    panel.querySelectorAll(".tile").forEach((t) => {
      const it = items[+t.dataset.i];
      bindGestures(t, { tap: () => this._tileTap(it), hold: () => this._tileHold(it) });
    });
    this._syncStateIcons();
    this._mountCards(lvl, panel.querySelector(".cards"));
  }

  _syncStateIcons() {
    this.pop.querySelectorAll("ha-state-icon[data-e]").forEach((el) => {
      el.hass = this.hass;
      el.stateObj = this.hass.states[el.dataset.e];
    });
  }

  async _mountCards(lvl, host) {
    if (!host) return;
    if (!lvl.cards?.length) { host.remove(); return; }
    if (!lvl.cardEls) {
      lvl.cardEls = [];
      try {
        const helpers = await window.loadCardHelpers?.();
        if (!helpers) return;
        lvl.cardEls = lvl.cards.map((c) => helpers.createCardElement(c));
      } catch (e) { console.warn("[fusion-navbar] cartes du sous-menu :", e); return; }
    }
    if (!this._popup || this._popup.stack[this._popup.stack.length - 1] !== lvl) return;
    const cols = Math.min(3, Math.max(1, Number(this.cfg.cards_columns) || 1));
    host.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    for (const el of lvl.cardEls) { el.hass = this.hass; host.appendChild(el); }
  }

  _positionPanel(panel) {
    const r = this.nav.getBoundingClientRect();
    const W = Math.min(PANEL_WIDTHS[this.cfg.panel_width] || 460, window.innerWidth - 16);
    const s = panel.style;
    s.width = `${W}px`;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - W / 2), window.innerWidth - W - 8);
    if (this.side === "top") { s.left = `${left}px`; s.top = `${r.bottom + 8}px`; s.maxHeight = `${window.innerHeight - r.bottom - 16}px`; }
    else if (this.side === "left") { s.left = `${r.right + 8}px`; s.top = `${Math.max(8, r.top)}px`; s.maxHeight = `${window.innerHeight - Math.max(8, r.top) - 8}px`; }
    else if (this.side === "right") { s.right = `${window.innerWidth - r.left + 8}px`; s.top = `${Math.max(8, r.top)}px`; s.maxHeight = `${window.innerHeight - Math.max(8, r.top) - 8}px`; }
    else { s.left = `${left}px`; s.bottom = `${window.innerHeight - r.top + 8}px`; s.maxHeight = `${r.top - 16}px`; }
    if (this.inline) { s.maxHeight = "70vh"; }
    const ox = Math.round(r.left + r.width / 2 - left);
    s.transformOrigin = this.side === "top" ? `${ox}px 0` : this.side === "left" ? "0 50%" : this.side === "right" ? "100% 50%" : `${ox}px 100%`;
  }

  _tileTap(it) {
    const { ctx, hass } = this;
    haptic(this.cfg);
    if (it.tap_action && it.tap_action.action) {
      const leaves = runAction(it.tap_action, it, this, ctx);
      if (leaves && it.tap_action.action !== "more-info") this._closePopup();
      return;
    }
    if (it.url) {
      const u = resolveUrl(it.url, ctx.srcDash);
      this._closePopup();
      if (isExternal(u)) window.open(u, "_blank"); else navigate(u);
      return;
    }
    if (hasPopup(it)) { this._popup.stack.push(this._level(it)); this._renderPopup("fwd"); return; }
    if (it.entity) {
      const d = it.entity.split(".")[0];
      if (TOGGLE_DOMAINS.has(d)) hass.callService("homeassistant", "toggle", { entity_id: it.entity });
      else if (d === "script" || d === "scene") hass.callService(d, "turn_on", { entity_id: it.entity });
      else if (d === "button" || d === "input_button") hass.callService(d, "press", { entity_id: it.entity });
      else fire(this, "hass-more-info", { entityId: it.entity });
    }
  }

  _tileHold(it) {
    haptic(this.cfg, "medium");
    if (it.hold_action && it.hold_action.action) { runAction(it.hold_action, it, this, this.ctx); return; }
    if (it.entity) { fire(this, "hass-more-info", { entityId: it.entity }); return; }
    if (hasPopup(it)) { this._popup.stack.push(this._level(it)); this._renderPopup("fwd"); }
  }
}
customElements.get(BAR_TAG) || customElements.define(BAR_TAG, FusionNavbarBar);

/* ------------------------------------------------------------------ */
/* Contrôleur global : une barre par tableau de bord, toutes les vues  */
/* ------------------------------------------------------------------ */

const Ctl = {
  cache: new Map(),
  bars: new Map(),
  root: null,
  hass: null,
  editMode: false,
  started: false,
  scrollHidden: false,
  sidebarHidden: false,
  sidebarPeek: false,
  lastY: 0,
  _t: null,

  start() {
    if (this.started) return;
    this.started = true;
    window.addEventListener("location-changed", () => { this.sidebarPeek = false; this.schedule(0); });
    window.addEventListener("popstate", () => this.schedule(0));
    window.addEventListener("resize", () => this.schedule(60));
    document.addEventListener("scroll", (e) => this.onScroll(e), { capture: true, passive: true });
    setInterval(() => this.schedule(0), 1000);
    this.schedule(0);
  },

  getHass() { return haRoot()?.hass || this.hass; },
  setHass(h) { this.hass = h; },

  schedule(delay = 250) {
    if (this._t) { if (delay === 0) { clearTimeout(this._t); } else return; }
    this._t = setTimeout(() => { this._t = null; try { this.update(); } catch (e) { console.error("[fusion-navbar]", e); } }, delay);
  },

  onScroll(e) {
    if (e.target?.localName === BAR_TAG) return;
    const t = e.target;
    const y = t === document || t === document.documentElement || !t ? window.scrollY : t.scrollTop || 0;
    const dy = y - this.lastY;
    this.lastY = y;
    if (Math.abs(dy) < 6) return;
    const hide = dy > 0 && y > 60;
    if (hide !== this.scrollHidden) {
      this.scrollHidden = hide;
      for (const b of this.bars.values()) b.setScrollHidden(hide);
    }
  },

  key(urlPath) { return urlPath ?? "__default__"; },

  getConfig(urlPath, force = false) {
    const hass = this.getHass();
    const k = this.key(urlPath);
    let e = this.cache.get(k);
    if (!e) { e = { data: null, loading: null, stale: true }; this.cache.set(k, e); }
    if ((e.stale || force) && !e.loading && hass) {
      e.loading = hass.callWS({ type: "lovelace/config", url_path: urlPath ?? null })
        .then((conf) => {
          const views = Array.isArray(conf?.views) ? conf.views : [];
          const cards = [];
          views.forEach((v, i) => {
            const walk = (n) => {
              if (!n || typeof n !== "object") return;
              if (Array.isArray(n)) return n.forEach(walk);
              if (n.type === `custom:${CARD_TAG}`) cards.push({ cfg: n, viewIndex: i });
              ["cards", "card", "sections", "elements"].forEach((kk) => n[kk] && walk(n[kk]));
            };
            walk(v.cards); walk(v.sections); walk(v.header?.card);
          });
          e.data = { views, cards, strs: new Set(cards.map((c) => JSON.stringify(c.cfg))) };
        })
        .catch(() => { e.data = e.data || { views: [], cards: [], strs: new Set() }; })
        .finally(() => { e.loading = null; e.stale = false; this.schedule(0); });
    }
    return e.data;
  },

  /* une carte a reçu une config : si elle n'est pas dans le cache, on relit */
  notifyConfig(cfg) {
    const dash = location.pathname.split("/").filter(Boolean)[0];
    if (!dash) return;
    const urlPath = dash === "lovelace" ? null : dash;
    const e = this.cache.get(this.key(urlPath));
    if (!e?.data || e.data.strs.has(JSON.stringify(cfg))) return;
    clearTimeout(this._refetch);
    this._refetch = setTimeout(() => { e.stale = true; this.getConfig(urlPath); }, 1200);
  },

  current() {
    const hass = this.getHass();
    const seg = location.pathname.split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    const dash = seg[0] || "";
    const panel = hass?.panels?.[dash];
    const isLovelace = panel?.component_name === "lovelace";
    const urlPath = dash === "lovelace" ? null : dash;
    const entry = isLovelace ? this.getConfig(urlPath) : null;
    const views = entry?.views || null;
    const viewIndex = viewIndexFor(views, seg[1] ?? "") ?? 0;
    return { hass, seg, dash, isLovelace, entry, views, viewIndex, path: location.pathname.replace(/\/+$/, "") || "/" };
  },

  makeCtx(cfg, cur, srcDash, srcViews) {
    return {
      hass: cur.hass, dash: cur.dash, views: cur.views, viewIndex: cur.viewIndex, path: cur.path,
      narrow: window.innerWidth < (cfg.breakpoint || 768),
      srcDash: srcDash || cur.dash, srcViews: srcViews || cur.views,
    };
  },

  /* config effective (gère « from ») */
  resolve(raw, cur) {
    if (!raw.from) return { cfg: raw, srcDash: cur.dash, srcViews: cur.views };
    const from = String(raw.from).replace(/^\/+/, "").split("/")[0];
    const src = this.getConfig(from === "lovelace" ? null : from);
    if (!src) return null;
    const master = src.cards.find((x) => ["dashboard", "dashboard_main"].includes(x.cfg.scope || "dashboard") && !x.cfg.from && (!raw.from_id || x.cfg.id === raw.from_id));
    if (!master) return null;
    const local = { ...raw };
    ["type", "from", "from_id", "routes", "scope", "id"].forEach((k) => delete local[k]);
    return { cfg: { ...master.cfg, ...local, routes: master.cfg.routes || [] }, srcDash: from, srcViews: src.views };
  },

  update() {
    const cur = this.current();
    const hass = cur.hass;
    if (!hass) return;
    this.hass = hass;
    if (!this._sub && hass.connection) {
      this._sub = hass.connection.subscribeEvents(() => this.schedule(300), "state_changed").catch(() => { this._sub = null; });
    }
    const root = findHuiRoot();
    if (!root || !cur.isLovelace) { this.unmountAll(); return; }
    if (root !== this.root) { this.unmountAll(); this.root = root; }
    if (!cur.entry) return;
    this.editMode = !!root.lovelace?.editMode;

    // Barres applicables à cette vue
    const list = [];
    const seen = new Set();
    for (const c of cur.entry.cards) {
      const scope = c.cfg.scope || "dashboard";
      if (scope === "view" && c.viewIndex !== cur.viewIndex) continue;
      const isSubview = !!cur.views?.[cur.viewIndex]?.subview;
      const r = this.resolve(c.cfg, cur);
      if (!r) continue;
      // Portée « toutes les vues sauf les sous-vues » (sur la carte, ou héritée de la barre reprise)
      if (isSubview && scope !== "view" && (c.cfg.scope || r.cfg.scope) === "dashboard_main") continue;
      const key = JSON.stringify(r.cfg);
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ key, scope: scope === "view" ? "view" : "dashboard", order: Number(r.cfg.order) || 0, ...r });
    }
    list.sort((a, b) => (a.scope === b.scope ? a.order - b.order : a.scope === "dashboard" ? -1 : 1));

    const sr = root.shadowRoot;
    const keep = new Set(list.map((l) => l.key));
    for (const [k, el] of this.bars) if (!keep.has(k)) { el.remove(); this.bars.delete(k); }

    // Thème de la vue (thème par tableau de bord / vue)
    const themeVars = {};
    [sr.querySelector("#view"), sr.querySelector("#view > *")].forEach((el) => {
      if (!el?.style) return;
      for (let i = 0; i < el.style.length; i++) {
        const p = el.style[i];
        if (p.startsWith("--")) themeVars[p] = el.style.getPropertyValue(p);
      }
    });

    const shown = [];
    for (const l of list) {
      let el = this.bars.get(l.key);
      if (!el) { el = document.createElement(BAR_TAG); this.bars.set(l.key, el); }
      if (el.getRootNode() !== sr || !el.isConnected) sr.appendChild(el);
      const cfg = normalize(l.cfg);
      el.applyTheme(themeVars);
      if (el.update({ hass, cfg, ctx: this.makeCtx(cfg, cur, l.srcDash, l.srcViews), edit: this.editMode })) shown.push(el);
    }

    // Sidebar native de HA
    this.applySidebar(!this.editMode && !this.sidebarPeek && shown.some((b) => b.wantsHide("hide_sidebar")));

    // Header + marges
    const hideHeader = !this.editMode && shown.some((b) => b.wantsHideHeader());
    const header = sr.querySelector(".header");
    // Pas d'écriture intermédiaire du style : elle retirait un instant la marge du haut,
    // la page raccourcissait et le navigateur remontait le défilement à 0.
    const rect = root.getBoundingClientRect();
    const hRect = header && !hideHeader ? header.getBoundingClientRect() : null;
    const headerBottom = hRect && hRect.height ? hRect.bottom : rect.top;
    const geo = { left: rect.left, width: rect.width, top: headerBottom, headerHidden: hideHeader || !hRect?.height };
    const off = { top: 0, bottom: 0, left: 0, right: 0 };
    const pad = { top: false, bottom: false, left: false, right: false };
    for (const b of shown) {
      const s = b.side;
      off[s] += b.place(geo, off[s]);
      if (b.cfg.auto_padding) pad[s] = true;
    }
    this.applyRootStyle(sr, hideHeader, { off, pad, headerH: Math.max(0, headerBottom - rect.top), headerHidden: geo.headerHidden });
  },

  applyRootStyle(sr, hideHeader, lay) {
    let st = sr.querySelector("style#fusion-navbar-root");
    if (!st) { st = document.createElement("style"); st.id = "fusion-navbar-root"; sr.appendChild(st); }
    let css = hideHeader ? `.header{display:none !important;}\n` : "";
    if (lay) {
      const v = [];
      const { off, pad } = lay;
      if (pad.top && off.top) v.push(`padding-top: calc(${lay.headerH + off.top + 6}px${lay.headerHidden ? " + env(safe-area-inset-top, 0px)" : ""}) !important;`);
      else if (hideHeader) v.push(`padding-top: env(safe-area-inset-top, 0px) !important;`);
      if (pad.bottom && off.bottom) v.push(`padding-bottom: calc(${off.bottom + 6}px + env(safe-area-inset-bottom, 0px)) !important;`);
      if (pad.left && off.left) v.push(`padding-left: ${off.left + 4}px !important;`);
      if (pad.right && off.right) v.push(`padding-right: ${off.right + 4}px !important;`);
      if (hideHeader) v.push(`min-height: 100vh !important;`);
      if (v.length) css += `#view{${v.join("")}}\n`;
    } else if (hideHeader) {
      css += `#view{padding-top: env(safe-area-inset-top, 0px) !important;}\n`;
    }
    if (st.textContent !== css) st.textContent = css;
  },

  /* Masquage de la sidebar native : mêmes cibles que kiosk-mode (ha-sidebar, wa-drawer, .sidebar-shell) */
  applySidebar(on) {
    const main = haRoot()?.shadowRoot?.querySelector("home-assistant-main");
    const msr = main?.shadowRoot;
    if (!msr) return;
    const drawer = msr.querySelector("ha-drawer");
    // application mobile : attendre que le tiroir modal soit fermé avant de le masquer
    if (on && drawer && drawer.type === "modal" && drawer.open) on = false;
    const put = (root, id, css) => {
      if (!root) return;
      let st = root.querySelector(`style#${id}`);
      if (!css) { st?.remove(); return; }
      if (!st) { st = document.createElement("style"); st.id = id; root.appendChild(st); }
      if (st.textContent !== css) st.textContent = css;
    };
    put(msr, "fusion-navbar-sidebar", on
      ? `:host { --ha-sidebar-width: 0px !important; --mdc-drawer-width: 0px !important; }
         partial-panel-resolver { --mdc-top-app-bar-width: 100% !important; }
         ha-drawer > ha-sidebar { display: none !important; }`
      : "");
    put(drawer?.shadowRoot, "fusion-navbar-sidebar", on ? `wa-drawer, .sidebar-shell { display: none !important; }` : "");
    this.sidebarHidden = on;
    if (!this._menuBlock && main) {
      // bloque l'ouverture de la sidebar masquée (bouton menu natif, glissement de l'appli), sauf depuis la barre
      main.addEventListener("hass-toggle-menu", (e) => {
        if (this.sidebarHidden && !e.__fnb) { e.stopImmediatePropagation(); e.preventDefault(); }
      }, true);
      this._menuBlock = true;
    }
  },

  unmountAll() {
    this.applySidebar(false);
    for (const el of this.bars.values()) el.remove();
    this.bars.clear();
    if (this.root?.shadowRoot) this.root.shadowRoot.querySelector("style#fusion-navbar-root")?.remove();
    this.root = null;
  },
};

/* ------------------------------------------------------------------ */
/* Carte Lovelace (porteuse de config + aperçu en édition)             */
/* ------------------------------------------------------------------ */

class FusionNavbarCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR_TAG); }
  static getStubConfig() { return { auto_views: true, hide_header: "never", routes: [] }; }

  constructor() { super(); this.attachShadow({ mode: "open" }); this._preview = false; }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration / Configuration invalide");
    if (config.routes !== undefined && !Array.isArray(config.routes)) throw new Error("\"routes\" must be a list / « routes » doit être une liste");
    this._config = config;
    Ctl.start();
    Ctl.notifyConfig(config);
    this._render();
  }

  set hass(h) { this._hass = h; Ctl.setHass(h); Ctl.start(); this._render(); }
  get hass() { return this._hass; }
  set preview(v) { this._preview = !!v; this._render(); }
  get preview() { return this._preview; }
  set editMode(v) { this._editMode = !!v; this._render(); }

  connectedCallback() { this._inDialog = this._detectDialog(); this._render(); }

  _detectDialog() {
    let n = this;
    for (let i = 0; i < 30 && n; i++) {
      const name = n.localName || "";
      if (name === "hui-dialog-edit-card" || name === "hui-card-preview" || name === "hui-card-picker") return true;
      n = n.parentNode || n.host || (n.getRootNode && n.getRootNode() !== n ? n.getRootNode().host : null);
    }
    return false;
  }

  getCardSize() { return this._showing ? 1 : 0; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  getLayoutOptions() { return { grid_columns: "full", grid_rows: "auto" }; }

  _render() {
    if (!this._config || !this._hass) return;
    const show = this._preview || this._editMode || this._inDialog || Ctl.editMode;
    if (!show) {
      if (this._showing !== false) {
        this._showing = false;
        this.shadowRoot.innerHTML = "";
        this.hidden = true;
        fire(this, "card-visibility-changed", { value: false });
      }
      return;
    }
    if (this._showing !== true) {
      this._showing = true;
      this.hidden = false;
      this.shadowRoot.innerHTML = `<style>
        ha-card{padding:4px 8px;overflow:visible}
        .hint{font-size:12px;color:var(--secondary-text-color);display:flex;align-items:center;gap:6px;padding:4px 4px 0}
        .hint ha-icon{--mdc-icon-size:16px}
      </style><ha-card><div class="hint"><ha-icon icon="mdi:dock-bottom"></ha-icon><span></span></div><${BAR_TAG} inline></${BAR_TAG}></ha-card>`;
      this._bar = this.shadowRoot.querySelector(BAR_TAG);
      this._bar.inline = true;
      fire(this, "card-visibility-changed", { value: true });
    }
    const cur = Ctl.current();
    const r = Ctl.resolve(this._config, cur) || { cfg: this._config, srcDash: cur.dash, srcViews: cur.views };
    const cfg = normalize(r.cfg);
    const fr = String(this._hass.locale?.language || this._hass.language || "fr").startsWith("fr");
    const scope = cfg.scope === "view" ? (fr ? "cette vue" : "this view")
      : cfg.scope === "dashboard_main" ? (fr ? "toutes les vues sauf sous-vues" : "all views except subviews")
      : (fr ? "toutes les vues" : "all views");
    const pos = window.innerWidth < cfg.breakpoint ? cfg.mobile_position : cfg.desktop_position;
    this.shadowRoot.querySelector(".hint span").textContent =
      `Fusion Navbar v${VERSION} · ${scope} · ${pos}${this._config.from ? ` · ← ${this._config.from}` : ""}`;
    const ctx = Ctl.makeCtx(cfg, cur, r.srcDash, r.srcViews);
    this._bar.side = pos;
    this._bar.update({ hass: this._hass, cfg: { ...cfg, desktop_position: cfg.desktop_position === "hidden" ? "bottom" : cfg.desktop_position, mobile_style: "floating" }, ctx, edit: false });
  }
}
customElements.get(CARD_TAG) || customElements.define(CARD_TAG, FusionNavbarCard);

/* ------------------------------------------------------------------ */
/* Éditeur visuel                                                      */
/* ------------------------------------------------------------------ */

const I18N = {
  fr: {
    general: "Général", appearance: "Apparence", colors: "Couleurs", position: "Position & comportement", routes: "Onglets",
    scope: "Portée", from: "Reprendre la barre du tableau de bord", from_id: "Identifiant de la barre source", id: "Identifiant de cette barre",
    hide_header: "Masquer le header natif", hide_sidebar: "Masquer la sidebar de HA", auto_views: "Générer les onglets depuis les vues", subview_back: "Bouton retour sur les sous-vues",
    auto_padding: "Marge automatique du contenu", hide_in_edit: "Masquer la barre en mode édition",
    style: "Style", shape: "Forme", size: "Taille", labels: "Libellés", desktop_labels: "Libellés (ordinateur)", accent: "Couleur d'accent",
    label_position: "Position des libellés", bubble_width: "Largeur des bulles", bubble_width_px: "Largeur des bulles (px)", glass_tone: "Teinte du verre", animation: "Animations",
    sidebar_title: "Titre de la barre latérale", sidebar_width: "Largeur de la barre latérale", sidebar_collapsed: "Barre latérale réduite par défaut",
    disable_kiosk_mode: "Désactiver kiosk-mode pendant l'édition",
    neu_color: "Couleur de base (neumorphisme)", neu_depth: "Profondeur du relief", width: "Largeur", width_px: "Largeur fixe (px)", align: "Alignement",
    panel_width: "Largeur des sous-menus", styles: "CSS personnalisé",
    mobile_position: "Position (mobile)", mobile_style: "Style (mobile)", desktop_position: "Position (ordinateur)", breakpoint: "Seuil mobile / ordinateur (px)",
    auto_hide: "Masquer au défilement (mobile)", haptic: "Retour haptique",
    kind: "Type", label: "Libellé", icon: "Icône", url: "Vue / lien", color: "Couleur", image: "Image (au lieu de l'icône)",
    entity: "Entité", active_icon: "Icône si active", active_color: "Couleur si active", active_state: "États considérés actifs (optionnel)",
    stateSection: "État d'une entité", badge: "Pastille", badge_color: "Couleur de la pastille", entities: "Compter les entités actives", template: "Template (Jinja)",
    actions: "Actions", tap_action: "Appui", hold_action: "Appui long", double_tap_action: "Double appui",
    admin_only: "Administrateurs uniquement", show_state: "Afficher l'état", search_mode: "Mode de recherche",
    customColor: "Couleur personnalisée", reset: "Effacer",
    add: "Onglet", sub: "Sous-menu", subEmpty: "Aucune tuile. Un sous-menu s'ouvre par un appui long sur l'onglet (ou par un appui court si l'onglet n'a pas de lien).",
    subHelp: "Appui long sur l'onglet pour ouvrir (appui court si l'onglet n'a pas de lien). Une tuile avec entité s'allume / s'éteint d'un appui ; une tuile « Dossier » ouvre un sous-niveau.",
    tiles: "tuile(s)", addTileEntity: "Tuile entité", addTileLink: "Tuile lien", addTileFolder: "Dossier (sous-niveau)",
    noRoutes: "Aucun onglet. Ajoute-en un, ou active « Générer les onglets depuis les vues ».",
    cardsNote: "Cartes Lovelace dans un sous-menu : clé popup_cards en YAML.",
    up: "Monter", down: "Descendre", dup: "Dupliquer", del: "Supprimer",
    o: {
      scope: { dashboard: "Toutes les vues du tableau de bord", dashboard_main: "Toutes les vues sauf les sous-vues", view: "Cette vue uniquement (barre secondaire)" },
      hide_header: { never: "Jamais", always: "Toujours", mobile: "Sur mobile", desktop: "Sur ordinateur" },
      hide_sidebar: { never: "Jamais", always: "Toujours", mobile: "Sur mobile", desktop: "Sur ordinateur" },
      style: { theme: "Thème HA", glass: "Verre poli", neumorphism: "Neumorphisme (relief)", neumorphism_flat: "Neumorphisme (creusé)", solid: "Plein (couleur d'accent)", outline: "Contour", minimal: "Minimal" },
      shape: { rounded: "Arrondie (thème)", pill: "Pilule", square: "Carrée" },
      size: { small: "Petite", normal: "Normale", large: "Grande", xlarge: "Très grande" },
      labels: { active: "Onglet actif", all: "Tous", none: "Aucun" },
      label_position: { below: "Sous l'icône", right: "À droite de l'icône" },
      desktop_labels: { "": "Comme mobile", active: "Onglet actif", all: "Tous", none: "Aucun" },
      width: { auto: "Automatique (contenu)", full: "Pleine largeur", fixed: "Fixe" },
      align: { center: "Centrée sur le contenu", start: "Début", end: "Fin" },
      glass_tone: { auto: "Auto (d'après le thème)", dark: "Sombre", light: "Clair" },
      bubble_width: { auto: "Automatique (autour de l'icône)", item: "Onglet entier", custom: "Personnalisée" },
      animation: { spring: "Ressort (bulle qui glisse)", smooth: "Fluide", none: "Aucune" },
      panel_width: { narrow: "Étroite", normal: "Normale", large: "Large", xlarge: "Très large", full: "Plein écran" },
      mobile_position: { bottom: "En bas", top: "En haut" },
      mobile_style: { floating: "Flottante", docked: "Ancrée" },
      desktop_position: { bottom: "En bas", top: "En haut", left: "À gauche (flottante)", right: "À droite (flottante)", sidebar_left: "Barre latérale gauche (façon HA)", sidebar_right: "Barre latérale droite (façon HA)", hidden: "Masquée" },
      kind: { link: "Vue / lien / sous-menu", menu: "Menu latéral HA", search: "Recherche", assist: "Assist", edit: "Modifier le tableau de bord", back: "Retour" },
      search_mode: { entity: "Entités", command: "Commandes", device: "Appareils" },
    },
    tpl: { menu: "Menu", search: "Recherche", assist: "Assist", edit: "Modifier" },
  },
  en: {
    general: "General", appearance: "Appearance", colors: "Colors", position: "Position & behaviour", routes: "Tabs",
    scope: "Scope", from: "Reuse the bar of dashboard", from_id: "Source bar id", id: "This bar id",
    hide_header: "Hide native header", hide_sidebar: "Hide the HA sidebar", auto_views: "Generate tabs from views", subview_back: "Back button on subviews",
    auto_padding: "Automatic content padding", hide_in_edit: "Hide bar in edit mode",
    style: "Style", shape: "Shape", size: "Size", labels: "Labels", desktop_labels: "Labels (desktop)", accent: "Accent color",
    label_position: "Label position", bubble_width: "Bubble width", bubble_width_px: "Bubble width (px)", glass_tone: "Glass tint", animation: "Animations",
    sidebar_title: "Sidebar title", sidebar_width: "Sidebar width", sidebar_collapsed: "Sidebar collapsed by default",
    disable_kiosk_mode: "Disable kiosk-mode while editing",
    neu_color: "Base color (neumorphism)", neu_depth: "Relief depth", width: "Width", width_px: "Fixed width (px)", align: "Alignment",
    panel_width: "Sub-menu width", styles: "Custom CSS",
    mobile_position: "Position (mobile)", mobile_style: "Style (mobile)", desktop_position: "Position (desktop)", breakpoint: "Mobile / desktop breakpoint (px)",
    auto_hide: "Hide on scroll (mobile)", haptic: "Haptic feedback",
    kind: "Type", label: "Label", icon: "Icon", url: "View / link", color: "Color", image: "Image (instead of icon)",
    entity: "Entity", active_icon: "Icon when active", active_color: "Color when active", active_state: "Active states (optional)",
    stateSection: "Entity state", badge: "Badge", badge_color: "Badge color", entities: "Count active entities", template: "Template (Jinja)",
    actions: "Actions", tap_action: "Tap", hold_action: "Hold", double_tap_action: "Double tap",
    admin_only: "Admins only", show_state: "Show state", search_mode: "Search mode",
    customColor: "Custom color", reset: "Clear",
    add: "Tab", sub: "Sub-menu", subEmpty: "No tiles. A sub-menu opens with a long press on the tab (or a short press if the tab has no link).",
    subHelp: "Long press the tab to open (short press if the tab has no link). An entity tile toggles on tap; a “Folder” tile opens a sub-level.",
    tiles: "tile(s)", addTileEntity: "Entity tile", addTileLink: "Link tile", addTileFolder: "Folder (sub-level)",
    noRoutes: "No tabs. Add one, or enable “Generate tabs from views”.",
    cardsNote: "Lovelace cards in a sub-menu: popup_cards key in YAML.",
    up: "Move up", down: "Move down", dup: "Duplicate", del: "Delete",
    o: {
      scope: { dashboard: "All views of the dashboard", dashboard_main: "All views except subviews", view: "This view only (secondary bar)" },
      hide_header: { never: "Never", always: "Always", mobile: "On mobile", desktop: "On desktop" },
      hide_sidebar: { never: "Never", always: "Always", mobile: "On mobile", desktop: "On desktop" },
      style: { theme: "HA theme", glass: "Polished glass", neumorphism: "Neumorphism (raised)", neumorphism_flat: "Neumorphism (inset)", solid: "Solid (accent color)", outline: "Outline", minimal: "Minimal" },
      shape: { rounded: "Rounded (theme)", pill: "Pill", square: "Square" },
      size: { small: "Small", normal: "Normal", large: "Large", xlarge: "Extra large" },
      labels: { active: "Active tab", all: "All", none: "None" },
      label_position: { below: "Below the icon", right: "Right of the icon" },
      desktop_labels: { "": "Same as mobile", active: "Active tab", all: "All", none: "None" },
      width: { auto: "Automatic (content)", full: "Full width", fixed: "Fixed" },
      align: { center: "Centered on content", start: "Start", end: "End" },
      glass_tone: { auto: "Auto (from theme)", dark: "Dark", light: "Light" },
      bubble_width: { auto: "Automatic (around the icon)", item: "Whole tab", custom: "Custom" },
      animation: { spring: "Spring (sliding bubble)", smooth: "Smooth", none: "None" },
      panel_width: { narrow: "Narrow", normal: "Normal", large: "Large", xlarge: "Extra large", full: "Full screen" },
      mobile_position: { bottom: "Bottom", top: "Top" },
      mobile_style: { floating: "Floating", docked: "Docked" },
      desktop_position: { bottom: "Bottom", top: "Top", left: "Left (floating)", right: "Right (floating)", sidebar_left: "Left sidebar (HA style)", sidebar_right: "Right sidebar (HA style)", hidden: "Hidden" },
      kind: { link: "View / link / sub-menu", menu: "HA sidebar menu", search: "Search", assist: "Assist", edit: "Edit dashboard", back: "Back" },
      search_mode: { entity: "Entities", command: "Commands", device: "Devices" },
    },
    tpl: { menu: "Menu", search: "Search", assist: "Assist", edit: "Edit" },
  },
};

function toHex(v) {
  const s = String(v || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(s)) return "#" + s.slice(1).split("").map((c) => c + c).join("").toLowerCase();
  const m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (m) return "#" + [m[1], m[2], m[3]].map((n) => Math.max(0, Math.min(255, +n)).toString(16).padStart(2, "0")).join("");
  return "";
}

const ROUTE_COLOR_KEYS = ["color", "active_color"];

class FusionNavbarCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._open = new Set(); }

  get _t() {
    const l = String(this._hass?.locale?.language || this._hass?.language || "fr");
    return l.startsWith("fr") ? I18N.fr : I18N.en;
  }

  _opts(name, keys) { const o = this._t.o[name]; return keys.map((k) => ({ value: k, label: o[k] ?? k })); }

  setConfig(config) {
    const s = JSON.stringify(config);
    if (s === this._cfgStr) return;
    this._cfgStr = s;
    this._config = clone(config) || {};
    if (!Array.isArray(this._config.routes)) this._config.routes = [];
    this._build();
  }

  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    this.shadowRoot.querySelectorAll("ha-form, ha-selector").forEach((f) => (f.hass = h));
    if (first) this._build();
  }

  _label = (s) => this._t[s.name] || s.name;

  _emit() {
    const cfg = clone(this._config);
    for (const [k, v] of Object.entries(cfg)) {
      if (k === "type" || k === "routes") continue;
      if (v === "" || v === undefined || v === null || (k in DEFAULTS && JSON.stringify(DEFAULTS[k]) === JSON.stringify(v))) delete cfg[k];
    }
    cfg.routes = (cfg.routes || []).map(cleanRoute);
    this._cfgStr = JSON.stringify(cfg);
    fire(this, "config-changed", { config: cfg });
  }

  /* Champ couleur : sélecteur HA (couleurs du thème) + pipette pour une couleur personnalisée */
  _colorField(label, value, onChange) {
    const t = this._t;
    const wrap = document.createElement("div");
    wrap.className = "cf";
    const sel = document.createElement("ha-selector");
    sel.hass = this._hass;
    sel.selector = { ui_color: { include_none: true } };
    sel.label = label;
    sel.value = value || "";
    const pickWrap = document.createElement("label");
    pickWrap.className = "pick";
    pickWrap.title = t.customColor;
    const pick = document.createElement("input");
    pick.type = "color";
    pick.value = toHex(cssColor(value) && value) || "#26c6da";
    const sw = document.createElement("span");
    sw.className = "sw";
    const paint = (v) => { sw.style.background = cssColor(v) || "transparent"; sw.classList.toggle("empty", !cssColor(v)); };
    paint(value);
    pickWrap.append(sw, pick);
    const clear = document.createElement("button");
    clear.className = "b";
    clear.title = t.reset;
    clear.innerHTML = `<ha-icon icon="mdi:close"></ha-icon>`;
    sel.addEventListener("value-changed", (e) => {
      e.stopPropagation();
      const v = e.detail.value || "";
      const hx = toHex(v); if (hx) pick.value = hx;
      paint(v); onChange(v);
    });
    pick.addEventListener("input", () => { sel.value = pick.value; paint(pick.value); });
    pick.addEventListener("change", () => { sel.value = pick.value; paint(pick.value); onChange(pick.value); });
    clear.addEventListener("click", () => { sel.value = ""; paint(""); onChange(""); });
    wrap.append(sel, pickWrap, clear);
    return wrap;
  }

  _globalSchema() {
    const t = this._t;
    const dashOptions = Object.values(this._hass?.panels || {})
      .filter((p) => p.component_name === "lovelace")
      .map((p) => ({ value: p.url_path, label: p.title ? `${p.title} (${p.url_path})` : p.url_path }));
    const sel = (name, keys) => ({ name, selector: { select: { mode: "dropdown", options: this._opts(name, keys) } } });
    return [
      { type: "expandable", flatten: true, title: t.general, icon: "mdi:cog-outline", expanded: true, schema: [
        sel("scope", ["dashboard", "dashboard_main", "view"]),
        sel("hide_header", ["never", "always", "mobile", "desktop"]),
        sel("hide_sidebar", ["never", "always", "mobile", "desktop"]),
        { type: "grid", name: "", schema: [
          { name: "auto_views", selector: { boolean: {} } },
          { name: "subview_back", selector: { boolean: {} } },
          { name: "auto_padding", selector: { boolean: {} } },
          { name: "hide_in_edit", selector: { boolean: {} } },
        ] },
        { name: "from", selector: { select: { mode: "dropdown", custom_value: true, options: [{ value: "", label: "—" }, ...dashOptions] } } },
        { type: "grid", name: "", schema: [{ name: "id", selector: { text: {} } }, { name: "from_id", selector: { text: {} } }] },
      ] },
      { type: "expandable", flatten: true, title: t.appearance, icon: "mdi:palette-outline", schema: [
        { type: "grid", name: "", schema: [
          sel("style", ["theme", "glass", "neumorphism", "neumorphism_flat", "solid", "outline", "minimal"]),
          sel("shape", ["rounded", "pill", "square"]),
          sel("size", ["small", "normal", "large", "xlarge"]),
          sel("glass_tone", ["auto", "dark", "light"]),
          sel("labels", ["active", "all", "none"]),
          sel("label_position", ["below", "right"]),
          sel("desktop_labels", ["", "active", "all", "none"]),
          sel("width", ["auto", "full", "fixed"]),
          { name: "width_px", selector: { number: { min: 200, max: 2000, step: 10, mode: "box", unit_of_measurement: "px" } } },
          sel("align", ["center", "start", "end"]),
          sel("animation", ["spring", "smooth", "none"]),
          sel("bubble_width", ["auto", "item", "custom"]),
          { name: "bubble_width_px", selector: { number: { min: 8, max: 400, step: 2, mode: "box", unit_of_measurement: "px" } } },
          { name: "neu_depth", selector: { number: { min: 2, max: 16, step: 1, mode: "slider", unit_of_measurement: "px" } } },
          sel("panel_width", ["narrow", "normal", "large", "xlarge", "full"]),
        ] },
        { name: "styles", selector: { text: { multiline: true } } },
      ] },
      { type: "expandable", flatten: true, title: t.position, icon: "mdi:dock-bottom", schema: [
        { type: "grid", name: "", schema: [
          sel("mobile_position", ["bottom", "top"]),
          sel("mobile_style", ["floating", "docked"]),
          sel("desktop_position", ["bottom", "top", "left", "right", "sidebar_left", "sidebar_right", "hidden"]),
          { name: "breakpoint", selector: { number: { min: 300, max: 2000, step: 1, mode: "box", unit_of_measurement: "px" } } },
          { name: "auto_hide", selector: { boolean: {} } },
          { name: "haptic", selector: { boolean: {} } },
          { name: "sidebar_title", selector: { text: {} } },
          { name: "sidebar_width", selector: { number: { min: 160, max: 400, step: 4, mode: "box", unit_of_measurement: "px" } } },
          { name: "sidebar_collapsed", selector: { boolean: {} } },
        ] },
      ] },
    ];
  }

  _routeSchema(kind, depth) {
    const t = this._t;
    const top = depth === 0;
    const s = [];
    if (top) s.push({ name: "kind", selector: { select: { mode: "dropdown", options: this._opts("kind", ["link", "menu", "search", "assist", "edit", "back"]) } } });
    s.push({ type: "grid", name: "", schema: [{ name: "label", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] });
    if (kind === "edit") s.push({ name: "disable_kiosk_mode", selector: { boolean: {} } });
    if (kind === "search") s.push({ name: "search_mode", selector: { select: { mode: "dropdown", options: this._opts("search_mode", ["entity", "command", "device"]) } } });
    if (kind === "link") {
      if (!top) s.push({ name: "entity", selector: { entity: {} } });
      s.push({ name: "url", selector: { navigation: {} } });
      s.push({ name: "image", selector: { text: {} } });
      s.push({ type: "expandable", flatten: true, title: t.stateSection, icon: "mdi:toggle-switch-outline", schema: [
        ...(top ? [{ name: "entity", selector: { entity: {} } }] : []),
        { name: "active_icon", selector: { icon: {} } },
        ...(top ? [] : [{ name: "show_state", selector: { boolean: {} } }]),
      ] });
      if (top) s.push({ type: "expandable", name: "badge", title: t.badge, icon: "mdi:numeric-1-circle-outline", schema: [
        { name: "entities", selector: { entity: { multiple: true } } },
        { name: "entity", selector: { entity: {} } },
        { name: "template", selector: { template: {} } },
      ] });
      s.push({ type: "expandable", flatten: true, title: t.actions, icon: "mdi:gesture-tap", schema: [
        { name: "tap_action", selector: { ui_action: {} } },
        { name: "hold_action", selector: { ui_action: {} } },
        ...(top ? [{ name: "double_tap_action", selector: { ui_action: {} } }] : []),
      ] });
    }
    s.push({ name: "admin_only", selector: { boolean: {} } });
    return s;
  }

  _build() {
    if (!this._hass || !this._config) return;
    const t = this._t;
    const sr = this.shadowRoot;
    sr.innerHTML = `<style>
      .ver{font-size:11px;color:var(--secondary-text-color);text-align:right;margin:-4px 0 6px}
      h3{font-size:15px;font-weight:600;margin:18px 0 8px;display:flex;align-items:center;gap:6px}
      .box{border:1px solid var(--divider-color);border-radius:10px;padding:8px 10px;margin:8px 0}
      .box h4{margin:2px 0 8px;font-size:14px;font-weight:600;display:flex;align-items:center;gap:6px}
      .box h4 ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color)}
      .row{border:1px solid var(--divider-color);border-radius:10px;margin:6px 0;background:var(--card-background-color)}
      .rh{display:flex;align-items:center;gap:6px;padding:4px 4px 4px 10px;cursor:pointer;min-height:40px}
      .rh .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
      .rh .t small{color:var(--secondary-text-color);margin-left:6px}
      .rh .chip{font-size:11px;padding:2px 8px;border-radius:10px;background:color-mix(in srgb,var(--primary-color) 14%,transparent);color:var(--primary-color);white-space:nowrap}
      .rh ha-icon.main{--mdc-icon-size:20px;color:var(--secondary-text-color)}
      .b{all:unset;cursor:pointer;width:32px;height:32px;flex:0 0 32px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--secondary-text-color)}
      .b:hover{background:var(--secondary-background-color)}
      .b ha-icon{--mdc-icon-size:18px}
      .b[disabled]{opacity:.3;pointer-events:none}
      .body{padding:4px 10px 10px}
      .cf{display:flex;align-items:center;gap:6px;margin:6px 0}
      .cf ha-selector{flex:1;min-width:0}
      .pick{position:relative;width:36px;height:36px;flex:0 0 36px;border-radius:50%;cursor:pointer;
        background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);display:flex;align-items:center;justify-content:center}
      .pick .sw{width:24px;height:24px;border-radius:50%;border:2px solid var(--card-background-color);box-sizing:border-box}
      .pick .sw.empty{background:repeating-conic-gradient(#bbb 0 25%,#fff 0 50%) 50%/10px 10px !important}
      .pick input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;border:0;padding:0}
      .sub{margin-top:10px;border:1px dashed color-mix(in srgb,var(--primary-color) 45%,var(--divider-color));border-radius:10px;padding:8px 10px;
        background:color-mix(in srgb,var(--primary-color) 4%,transparent)}
      .sub .lbl{font-size:14px;font-weight:600;display:flex;align-items:center;gap:6px;margin:2px 0 4px}
      .sub .lbl ha-icon{--mdc-icon-size:18px;color:var(--primary-color)}
      .sub .help{font-size:12px;color:var(--secondary-text-color);margin:0 0 6px}
      .adds{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
      .add{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:6px 10px;border-radius:16px;font-size:13px;border:1px solid var(--divider-color);color:var(--primary-color)}
      .add:hover{background:var(--secondary-background-color)}
      .add ha-icon{--mdc-icon-size:16px}
      .empty,.note{font-size:13px;color:var(--secondary-text-color);margin:6px 2px}
    </style>
    <div class="ver">Fusion Navbar Card v${VERSION}</div>
    <ha-form class="global"></ha-form>
    <div class="box gcolors"><h4><ha-icon icon="mdi:palette"></ha-icon>${esc(t.colors)}</h4></div>
    <h3><ha-icon icon="mdi:tab"></ha-icon>${esc(t.routes)}</h3>
    <div class="routes"></div>
    <div class="note">${esc(t.cardsNote)}</div>`;
    const g = sr.querySelector("ha-form.global");
    g.hass = this._hass;
    g.schema = this._globalSchema();
    g.data = { ...DEFAULTS, ...this._config };
    g.computeLabel = this._label;
    g.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const v = { ...ev.detail.value };
      delete v.routes;
      this._config = { ...this._config, ...v, accent: this._config.accent, neu_color: this._config.neu_color, routes: this._config.routes };
      g.data = { ...DEFAULTS, ...this._config };
      this._emit();
    });
    const gc = sr.querySelector(".gcolors");
    for (const key of ["accent", "neu_color"]) {
      gc.appendChild(this._colorField(t[key], this._config[key], (v) => {
        this._config = { ...this._config, [key]: v };
        g.data = { ...DEFAULTS, ...this._config };
        this._emit();
      }));
    }
    this._rootList = sr.querySelector(".routes");
    this._renderList(this._rootList, [], 0);
  }

  /* Re-rendu depuis la racine (compteurs des parents à jour), en gardant les panneaux ouverts */
  _refreshAll() { if (this._rootList) this._renderList(this._rootList, [], 0); }

  /* Liste au chemin donné (routes, puis popup des onglets / tuiles) */
  _list(path, create = false) {
    let arr = this._config.routes;
    for (const i of path) {
      const r = arr[i];
      if (!r) return [];
      if (!Array.isArray(r.popup)) { if (!create) return []; r.popup = []; }
      arr = r.popup;
    }
    return arr;
  }

  _renderList(container, path, depth) {
    const t = this._t;
    const list = this._list(path, true);
    container.innerHTML = "";
    if (!list.length && depth === 0) container.insertAdjacentHTML("beforeend", `<div class="empty">${esc(t.noRoutes)}</div>`);
    list.forEach((r0, i) => {
      const p = [...path, i];
      const pk = p.join(".");
      const kind = r0.kind || "link";
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `<div class="rh">
          <ha-icon class="main ic"></ha-icon>
          <span class="t"></span>
          <span class="chip" hidden></span>
          <button class="b up" ${i === 0 ? "disabled" : ""} title="${esc(t.up)}"><ha-icon icon="mdi:arrow-up"></ha-icon></button>
          <button class="b down" ${i === list.length - 1 ? "disabled" : ""} title="${esc(t.down)}"><ha-icon icon="mdi:arrow-down"></ha-icon></button>
          <button class="b dup" title="${esc(t.dup)}"><ha-icon icon="mdi:content-copy"></ha-icon></button>
          <button class="b del" title="${esc(t.del)}"><ha-icon icon="mdi:delete-outline"></ha-icon></button>
          <ha-icon class="main chev" icon="${this._open.has(pk) ? "mdi:chevron-up" : "mdi:chevron-down"}"></ha-icon>
        </div>`;
      const title = row.querySelector(".t");
      const chip = row.querySelector(".chip");
      const setTitle = () => {
        const rr = list[i];
        const k = rr.kind || "link";
        const st = rr.entity ? this._hass.states[rr.entity] : null;
        const name = rr.label || st?.attributes?.friendly_name || rr.entity || rr.icon || "—";
        const info = k === "link" ? (rr.url || (rr.entity && rr.label ? rr.entity : "")) : t.o.kind[k] || k;
        title.innerHTML = `${esc(name)}<small>${esc(info)}</small>`;
        row.querySelector(".ic").setAttribute("icon", rr.icon || st?.attributes?.icon || (hasPopup(rr) ? "mdi:folder-outline" : k === "link" ? (rr.entity ? "mdi:toggle-switch-outline" : "mdi:link-variant") : "mdi:cog"));
        const n = Array.isArray(rr.popup) ? rr.popup.length : 0;
        chip.hidden = !n;
        chip.textContent = `${t.sub} · ${n}`;
      };
      setTitle();
      const rerender = () => { this._emit(); if (depth > 0) this._refreshAll(); else this._renderList(container, path, depth); };
      row.querySelector(".rh").addEventListener("click", (e) => {
        if (e.target.closest(".b")) return;
        this._open.has(pk) ? this._open.delete(pk) : this._open.add(pk);
        this._renderList(container, path, depth);
      });
      const reopen = () => { this._open = new Set([...this._open].filter((k) => !k.startsWith(path.join(".")) || k.split(".").length <= path.length)); };
      row.querySelector(".up").addEventListener("click", () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; reopen(); rerender(); });
      row.querySelector(".down").addEventListener("click", () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; reopen(); rerender(); });
      row.querySelector(".dup").addEventListener("click", () => { list.splice(i + 1, 0, clone(list[i])); reopen(); rerender(); });
      row.querySelector(".del").addEventListener("click", () => { list.splice(i, 1); reopen(); rerender(); });

      if (this._open.has(pk)) {
        const body = document.createElement("div");
        body.className = "body";
        const f = document.createElement("ha-form");
        f.hass = this._hass;
        f.schema = this._routeSchema(kind, depth);
        f.data = { kind, ...list[i] };
        f.computeLabel = this._label;
        f.addEventListener("value-changed", (ev) => {
          ev.stopPropagation();
          const cur = list[i];
          const v = { ...ev.detail.value };
          // Clés gérées hors du formulaire : on garde toujours la valeur courante
          v.popup = cur.popup; v.popup_cards = cur.popup_cards;
          for (const k of ROUTE_COLOR_KEYS) v[k] = cur[k];
          if (v.badge || cur.badge) v.badge = { ...(v.badge || {}), color: cur.badge?.color };
          const kindChanged = (v.kind || "link") !== (cur.kind || "link");
          list[i] = v;
          f.data = { kind: v.kind || "link", ...v };
          this._emit();
          if (kindChanged) this._renderList(container, path, depth); else setTitle();
        });
        body.appendChild(f);

        if (kind === "link") {
          const cbox = document.createElement("div");
          cbox.className = "box";
          cbox.innerHTML = `<h4><ha-icon icon="mdi:palette"></ha-icon>${esc(t.colors)}</h4>`;
          const setColor = (mut) => { const nv = { ...list[i] }; mut(nv); list[i] = nv; f.data = { kind, ...nv }; this._emit(); };
          cbox.appendChild(this._colorField(t.color, list[i].color, (v) => setColor((o) => (o.color = v))));
          cbox.appendChild(this._colorField(t.active_color, list[i].active_color, (v) => setColor((o) => (o.active_color = v))));
          if (depth === 0) cbox.appendChild(this._colorField(t.badge_color, list[i].badge?.color, (v) => setColor((o) => (o.badge = { ...(o.badge || {}), color: v }))));
          body.appendChild(cbox);
        }

        if (kind === "link" && depth < 2) {
          const sub = document.createElement("div");
          sub.className = "sub";
          const n = this._list(p).length;
          sub.innerHTML = `<div class="lbl"><ha-icon icon="mdi:folder-open-outline"></ha-icon>${esc(t.sub)} — ${n} ${esc(t.tiles)}</div>
            <div class="help">${esc(n ? t.subHelp : t.subEmpty)}</div><div class="sl"></div>`;
          body.appendChild(sub);
          this._renderList(sub.querySelector(".sl"), p, depth + 1);
        }
        row.appendChild(body);
      }
      container.appendChild(row);
    });

    const adds = document.createElement("div");
    adds.className = "adds";
    const mk = (icon, text, tpl) => {
      const b = document.createElement("button");
      b.className = "add";
      b.innerHTML = `<ha-icon icon="${icon}"></ha-icon>${esc(text)}`;
      b.addEventListener("click", () => {
        list.push(clone(tpl));
        this._open.add([...path, list.length - 1].join("."));
        this._emit();
        if (depth > 0) this._refreshAll(); else this._renderList(container, path, depth);
      });
      adds.appendChild(b);
    };
    if (depth === 0) {
      mk("mdi:plus", t.add, { icon: "mdi:view-dashboard-outline", label: "", url: "" });
      mk("mdi:menu", t.tpl.menu, { kind: "menu", icon: "mdi:menu", label: t.tpl.menu });
      mk("mdi:magnify", t.tpl.search, { kind: "search", icon: "mdi:magnify", label: t.tpl.search });
      mk("mdi:microphone", t.tpl.assist, { kind: "assist", icon: "mdi:microphone", label: t.tpl.assist });
      mk("mdi:pencil", t.tpl.edit, { kind: "edit", icon: "mdi:pencil", label: t.tpl.edit, admin_only: true, disable_kiosk_mode: !!document.querySelector("kiosk-mode") || location.search.includes("disable_km") });
    } else {
      mk("mdi:toggle-switch-outline", t.addTileEntity, { entity: "" });
      mk("mdi:link-variant", t.addTileLink, { icon: "mdi:link-variant", label: "", url: "" });
      if (depth < 2) mk("mdi:folder-plus-outline", t.addTileFolder, { icon: "mdi:folder-outline", label: "", popup: [] });
    }
    container.appendChild(adds);
  }
}

function cleanRoute(r) {
  if (!r || typeof r !== "object") return r;
  const o = {};
  for (const [k, v] of Object.entries(r)) {
    if (v === "" || v === undefined || v === null) continue;
    if (k === "kind" && v === "link") continue;
    if (k === "admin_only" && v === false) continue;
    if (k === "show_state" && v === true) continue;
    if (k === "disable_kiosk_mode" && v === false) continue;
    if (k === "popup") { if (Array.isArray(v) && v.length) o.popup = v.map(cleanRoute); continue; }
    if (k === "badge" && typeof v === "object") {
      const b = {};
      for (const [bk, bv] of Object.entries(v)) if (bv !== "" && bv !== undefined && bv !== null && !(Array.isArray(bv) && !bv.length)) b[bk] = bv;
      if (Object.keys(b).length) o.badge = b;
      continue;
    }
    o[k] = v;
  }
  return o;
}

customElements.get(EDITOR_TAG) || customElements.define(EDITOR_TAG, FusionNavbarCardEditor);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "Fusion Navbar Card",
    description: String(navigator.language || "").startsWith("fr")
      ? "Barre de navigation qui remplace le header : onglets, sous-menus, pastilles, états d'entités. Une seule carte par tableau de bord."
      : "Navigation bar that replaces the header: tabs, sub-menus, badges, entity states. One card per dashboard.",
    preview: false,
  });
}

Ctl.start();

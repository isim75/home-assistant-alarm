// alarme-moderne.js — Home Assistant custom cards for an Alarmo alarm panel
// Cartes personnalisées Home Assistant pour un tableau d'alarme Alarmo
//
//  - custom:alarme-etat    : big coloured status banner (alarm state, cameras, open doors/windows)
//                            grand bandeau coloré (état de l'alarme, caméras, ouvertures)
//  - custom:alarme-cameras : camera-mode banner (Eufy HomeBase or any select entity)
//                            bandeau du mode des caméras
//  - custom:alarme-modes   : 4 big buttons Away / Home / Night / Disarmed (+ keypad when a code is needed)
//                            4 gros boutons Absent / Partiel / Nuit / Désarmé (+ pavé si code)
//  - custom:alarme-rappel  : what each mode does, current mode highlighted
//                            rappel de ce que fait chaque mode, mode en cours encadré
//
// Language / langue : option `langue: fr | en` (default: Home Assistant user language).
// Config keys are French; English aliases are accepted (entity, exclude, open_link, show_cameras,
// cameras_display, cameras_real, title, door_pattern, lang).
//
// License: MIT

const AM_STYLE_BASE = `
  :host { display: block; }
  * { box-sizing: border-box; }
  ha-icon { display: inline-flex; }
`;

/* ------------------------------------------------------------------ */
/* Textes / texts                                                     */
/* ------------------------------------------------------------------ */
const AM_TXT = {
  fr: {
    etiquette: "Alarme de la maison",
    disarmed: ["Alarme désarmée", "La maison n’est pas surveillée"],
    armed_away: ["Alarme activée", "Mode Absent"],
    armed_home: ["Alarme activée", "Mode Partiel"],
    armed_night: ["Alarme activée", "Mode Nuit"],
    arming: ["Activation…", ""],
    pending: ["Entrée détectée", "Désarmez vite !"],
    triggered: ["Alarme déclenchée", "Désarmez pour arrêter"],
    inconnu: "Alarme : ",
    sortez: "sortez maintenant",
    nuit_arming: "n’ouvrez plus de porte ni de fenêtre",
    modes: { armed_away: "Absent", armed_home: "Partiel", armed_night: "Nuit", disarmed: "Désarmé" },
    mode: "Mode",
    cameras: "Caméras",
    cam_mode: "Mode des caméras",
    cam: {
      away: ["Absent", "Toutes surveillent et sonnent"],
      schedule_day: ["Programme", "À la maison"],
      schedule_away: ["Programme", "Absent en cours, surveillent et sonnent"],
      schedule_night: ["Programme", "Nuit en cours"],
      custom1: ["Facteur", "Seulement garage et porte d’entrée"],
      custom2: ["Nuit", "Surveillent sans sonner"],
      disarmed: ["Désarmées", "Ne surveillent rien"],
    },
    ouvertures: "Portes et fenêtres",
    tout_ferme: "Tout est fermé",
    ouvertes: (n) => `${n} ouverte${n > 1 ? "s" : ""}`,
    dont_porte: "Dont une porte",
    fenetres_seules: "Fenêtres seulement",
    rien: "Rien d’ouvert",
    ouvert_maintenant: "Ouvert en ce moment",
    detail: "Détail ›",
    ouvert_depuis: "Ouvert depuis",
    duree: (d, h, m) => d > 0 ? `${d} jour${d > 1 ? "s" : ""}${h > 0 ? ` ${h} h` : ""}` : h > 0 ? `${h} h ${String(m).padStart(2, "0")}` : m > 0 ? `${m} min` : "moins d’une minute",
    changer: "Changer de mode",
    actif: "✓ Actif",
    activation: "Activation…",
    alerte: "Alerte !",
    desarmee_ok: "Alarme désarmée ✓",
    envoye: "Demande envoyée ✓",
    code_refuse: "Code refusé, réessayez",
    erreur: "Erreur, réessayez",
    annuler: "Annuler",
    rappel_titre: "Ce que fait chaque mode",
    en_cours: "En cours",
  },
  en: {
    etiquette: "Home alarm",
    disarmed: ["Alarm disarmed", "The house is not monitored"],
    armed_away: ["Alarm armed", "Away mode"],
    armed_home: ["Alarm armed", "Home mode"],
    armed_night: ["Alarm armed", "Night mode"],
    arming: ["Arming…", ""],
    pending: ["Entry detected", "Disarm now!"],
    triggered: ["Alarm triggered", "Disarm to stop"],
    inconnu: "Alarm: ",
    sortez: "leave now",
    nuit_arming: "do not open any door or window",
    modes: { armed_away: "Away", armed_home: "Home", armed_night: "Night", disarmed: "Disarmed" },
    mode: "Mode",
    cameras: "Cameras",
    cam_mode: "Camera mode",
    cam: {
      away: ["Away", "All cameras watch and sound"],
      schedule_day: ["Schedule", "Home"],
      schedule_away: ["Schedule", "Away now, watching and sounding"],
      schedule_night: ["Schedule", "Night now"],
      custom1: ["Delivery", "Garage and front door only"],
      custom2: ["Night", "Watching, no siren"],
      disarmed: ["Disarmed", "Not watching"],
    },
    ouvertures: "Doors and windows",
    tout_ferme: "All closed",
    ouvertes: (n) => `${n} open`,
    dont_porte: "Including a door",
    fenetres_seules: "Windows only",
    rien: "Nothing open",
    ouvert_maintenant: "Open right now",
    detail: "Details ›",
    ouvert_depuis: "Open for",
    duree: (d, h, m) => d > 0 ? `${d} day${d > 1 ? "s" : ""}${h > 0 ? ` ${h} h` : ""}` : h > 0 ? `${h} h ${String(m).padStart(2, "0")}` : m > 0 ? `${m} min` : "less than a minute",
    changer: "Change mode",
    actif: "✓ Active",
    activation: "Arming…",
    alerte: "Alert!",
    desarmee_ok: "Alarm disarmed ✓",
    envoye: "Request sent ✓",
    code_refuse: "Wrong code, try again",
    erreur: "Error, try again",
    annuler: "Cancel",
    rappel_titre: "What each mode does",
    en_cours: "Current",
  },
};

const AM_ALIAS = {
  entity: "entite", exclude: "exclure", open_link: "lien_ouvertures", show_cameras: "afficher_cameras",
  cameras_display: "cameras_affiche", cameras_real: "cameras_reel", title: "titre", door_pattern: "motif_portes", lang: "langue",
};
function amNormaliser(c) {
  const r = Object.assign({}, c || {});
  for (const [en, fr] of Object.entries(AM_ALIAS)) if (r[en] !== undefined && r[fr] === undefined) r[fr] = r[en];
  return r;
}
function amLangue(c, h) {
  const l = c.langue || h?.locale?.language || h?.language || "fr";
  return String(l).toLowerCase().startsWith("fr") ? AM_TXT.fr : AM_TXT.en;
}
function amDuree(T, t) {
  const s = Math.max(0, Math.floor((Date.now() - new Date(t).getTime()) / 1000));
  return T.duree(Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60));
}
function amEchap(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
function amNaviguer(chemin) {
  history.pushState(null, "", chemin);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}
function amPlusInfo(el, entityId) {
  el.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
}

/* ------------------------------------------------------------------ */
/* 1. Bandeau d'état / status banner                                  */
/* ------------------------------------------------------------------ */
const AM_COULEURS = {
  disarmed:    { c1: "#22c55e", c2: "#0f766e", icone: "mdi:shield-check" },
  armed_away:  { c1: "#ef4444", c2: "#9f1239", icone: "mdi:shield-lock" },
  armed_home:  { c1: "#ef4444", c2: "#9f1239", icone: "mdi:shield-home" },
  armed_night: { c1: "#ef4444", c2: "#9f1239", icone: "mdi:shield-moon" },
  arming:      { c1: "#f59e0b", c2: "#c2410c", icone: "mdi:shield-sync", pulse: true },
  pending:     { c1: "#ef4444", c2: "#7f1d1d", icone: "mdi:shield-alert", pulse: true },
  triggered:   { c1: "#ef4444", c2: "#7f1d1d", icone: "mdi:alarm-light", pulse: true },
};

class AlarmeEtat extends HTMLElement {
  setConfig(c) {
    this._c = Object.assign({
      entite: "alarm_control_panel.alarmo",
      cameras_affiche: "input_select.homebase_mode_affiche",
      cameras_reel: "select.homebase_arming_mode",
      exclure: [],
      lien_ouvertures: null,
      afficher_cameras: true,
      motif_portes: "porte|door|baie_vitree|sliding",
    }, amNormaliser(c));
    this._cle = null;
  }
  set hass(h) {
    this._hass = h;
    const c = this._c;
    const ouv = this._ouvertures();
    const cle = JSON.stringify([
      h.states[c.entite]?.state, h.states[c.entite]?.attributes?.arm_mode,
      h.states[c.cameras_affiche]?.state, h.states[c.cameras_reel]?.state,
      ouv.map((o) => o.entity_id + o.last_changed), Math.floor(Date.now() / 30000),
    ]);
    if (cle !== this._cle) { this._cle = cle; this._rendu(); }
  }
  connectedCallback() { this._t = setInterval(() => { if (this._hass) this.hass = this._hass; }, 30000); }
  disconnectedCallback() { clearInterval(this._t); }

  _ouvertures() {
    const h = this._hass; if (!h) return [];
    const excl = new Set(this._c.exclure || []);
    return Object.values(h.states).filter((s) =>
      s.entity_id.startsWith("binary_sensor.") && /_contact$/.test(s.entity_id) && !excl.has(s.entity_id) && s.state === "on");
  }
  _camerasPresentes() {
    const h = this._hass, c = this._c;
    return !!(h.states[c.cameras_affiche] || h.states[c.cameras_reel]);
  }
  _cameras() {
    const h = this._hass, c = this._c, T = amLangue(c, h);
    const e = h.states[c.cameras_affiche]?.state ?? h.states[c.cameras_reel]?.state;
    const r = h.states[c.cameras_reel]?.state;
    const rouge = "#ef4444", vert = "#22c55e", orange = "#f59e0b";
    if (e === "schedule") {
      if (r === "custom2") return [rouge, ...T.cam.schedule_night];
      if (r === "away") return [rouge, ...T.cam.schedule_away];
      return [vert, ...T.cam.schedule_day];
    }
    const k = { away: [rouge, ...T.cam.away], custom1: [orange, ...T.cam.custom1], custom2: [rouge, ...T.cam.custom2], disarmed: [vert, ...T.cam.disarmed] };
    return k[e] || ["#9ca3af", e || "?", ""];
  }

  _rendu() {
    const h = this._hass, c = this._c;
    if (!h) return;
    const T = amLangue(c, h);
    const st = h.states[c.entite];
    const s = st?.state;
    const base = AM_COULEURS[s] || { c1: "#64748b", c2: "#334155", icone: "mdi:shield-alert-outline" };
    const E = Object.assign({}, base, T[s] ? { titre: T[s][0], sous: T[s][1] } : { titre: T.inconnu + s, sous: "" });
    if (s === "arming") {
      const mode = T.modes[st.attributes.arm_mode] || "";
      E.sous = (mode ? `${T.mode} ${mode} · ` : "") + (st.attributes.arm_mode === "armed_night" ? T.nuit_arming : T.sortez);
    }
    const voirCam = c.afficher_cameras && this._camerasPresentes();
    const cam = voirCam ? this._cameras() : null;
    const ouv = this._ouvertures().sort((a, b) => (a.attributes.friendly_name || "").localeCompare(b.attributes.friendly_name || ""));
    const motif = new RegExp(c.motif_portes, "i");
    const estPorte = (o) => motif.test(o.entity_id);
    const portes = ouv.filter(estPorte);
    const coulOuv = portes.length ? "#ef4444" : ouv.length ? "#f59e0b" : "#22c55e";
    const txtOuv = !ouv.length ? T.tout_ferme : T.ouvertes(ouv.length);

    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${AM_STYLE_BASE}
      ha-card { overflow: hidden; border: none; border-radius: 24px; }
      .hero { position: relative; padding: 22px 20px 18px; color: #fff;
        background: radial-gradient(120% 140% at 100% 0%, rgba(255,255,255,.18) 0%, transparent 55%),
                    linear-gradient(135deg, ${E.c1} 0%, ${E.c2} 100%); }
      .haut { display: flex; align-items: center; gap: 16px; }
      .rond { flex: 0 0 auto; width: 68px; height: 68px; border-radius: 22px; display: flex; align-items: center; justify-content: center;
        background: rgba(255,255,255,.22); backdrop-filter: blur(6px); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35); }
      .rond ha-icon { --mdc-icon-size: 40px; color: #fff; }
      .pulse .rond { animation: pulse 1.2s ease-in-out infinite; }
      @keyframes pulse { 0%,100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255,255,255,.55); } 50% { transform: scale(1.06); box-shadow: 0 0 0 12px rgba(255,255,255,0); } }
      .etiq { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; opacity: .85; font-weight: 600; }
      .titre { font-size: 26px; font-weight: 800; line-height: 1.1; margin-top: 2px; }
      .sous { font-size: 15px; opacity: .92; margin-top: 4px; }
      .pastilles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
      .pastilles.une { grid-template-columns: 1fr; }
      .pas { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px; min-width: 0;
        background: rgba(255,255,255,.16); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); cursor: pointer; }
      .pas:active { transform: scale(.98); }
      .pas > ha-icon { --mdc-icon-size: 24px; color: #fff; flex: 0 0 auto; width: 40px; height: 40px; border-radius: 12px; background: rgba(255,255,255,.18); align-items: center; justify-content: center; }
      .pas .t { display: flex; flex-direction: column; min-width: 0; }
      .pas .l { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; opacity: .8; font-weight: 600; }
      .pas .v { font-size: 17px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
      .pas .d { font-size: 12px; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .pt { width: 16px; height: 16px; border-radius: 50%; flex: 0 0 auto; background: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,.18); }
      .pt i { width: 9px; height: 9px; border-radius: 50%; display: block; }
      .liste { padding: 6px 12px 10px; background: var(--ha-card-background, var(--card-background-color)); }
      .liste .ent { display: flex; align-items: center; justify-content: space-between; padding: 8px 4px 4px;
        font-size: 13px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
      .liste .ent a { color: var(--primary-color); text-transform: none; letter-spacing: 0; font-size: 14px; cursor: pointer; }
      .item { display: flex; align-items: center; gap: 12px; padding: 8px 4px; border-radius: 14px; cursor: pointer; }
      .item:hover { background: rgba(127,127,127,.08); }
      .ic { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex: 0 0 auto; }
      .ic ha-icon { --mdc-icon-size: 22px; }
      .item .n { font-size: 16px; font-weight: 700; color: var(--primary-text-color); }
      .item .q { font-size: 13px; color: var(--secondary-text-color); display: flex; align-items: center; gap: 4px; }
      .item .q ha-icon { --mdc-icon-size: 14px; }
      @media (max-width: 380px) { .pastilles { grid-template-columns: 1fr; } .titre { font-size: 23px; } }
    </style>
    <ha-card>
      <div class="hero ${E.pulse ? "pulse" : ""}">
        <div class="haut">
          <div class="rond"><ha-icon icon="${E.icone}"></ha-icon></div>
          <div>
            <div class="etiq">${amEchap(T.etiquette)}</div>
            <div class="titre">${amEchap(E.titre)}</div>
            ${E.sous ? `<div class="sous">${amEchap(E.sous)}</div>` : ""}
          </div>
        </div>
        <div class="pastilles ${voirCam ? "" : "une"}">
          ${voirCam ? `<div class="pas" id="cam">
            <ha-icon icon="mdi:cctv"></ha-icon>
            <div class="t"><span class="l">${amEchap(T.cameras)}</span>
              <span class="v"><span class="pt"><i style="background:${cam[0]}"></i></span>${amEchap(cam[1])}</span>
              <span class="d">${amEchap(cam[2])}</span></div>
          </div>` : ""}
          <div class="pas" id="ouv">
            <ha-icon icon="${ouv.length ? "mdi:window-open-variant" : "mdi:window-closed-variant"}"></ha-icon>
            <div class="t"><span class="l">${amEchap(T.ouvertures)}</span>
              <span class="v"><span class="pt"><i style="background:${coulOuv}"></i></span>${amEchap(txtOuv)}</span>
              <span class="d">${amEchap(ouv.length ? (portes.length ? T.dont_porte : T.fenetres_seules) : T.rien)}</span></div>
          </div>
        </div>
      </div>
      ${ouv.length ? `<div class="liste">
        <div class="ent"><span>${amEchap(T.ouvert_maintenant)}</span>${c.lien_ouvertures ? `<a id="voir">${amEchap(T.detail)}</a>` : ""}</div>
        ${ouv.map((o) => {
          const p = estPorte(o), col = p ? "#ef4444" : "#f59e0b";
          return `<div class="item" data-e="${o.entity_id}">
            <div class="ic" style="background:${col}22;color:${col}"><ha-icon icon="${p ? "mdi:door-open" : "mdi:window-open-variant"}"></ha-icon></div>
            <div><div class="n">${amEchap(o.attributes.friendly_name || o.entity_id)}</div>
            <div class="q"><ha-icon icon="mdi:clock-outline"></ha-icon>${amEchap(T.ouvert_depuis)} ${amEchap(amDuree(T, o.last_changed))}</div></div></div>`;
        }).join("")}
      </div>` : ""}
    </ha-card>`;
    const r = this.shadowRoot;
    r.querySelector("#cam")?.addEventListener("click", () => amPlusInfo(this, c.cameras_reel));
    r.querySelector("#ouv").addEventListener("click", () => c.lien_ouvertures && amNaviguer(c.lien_ouvertures));
    r.querySelector("#voir")?.addEventListener("click", () => amNaviguer(c.lien_ouvertures));
    r.querySelectorAll(".item").forEach((el) => el.addEventListener("click", () => amPlusInfo(this, el.dataset.e)));
  }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("alarme-etat")) customElements.define("alarme-etat", AlarmeEtat);

/* 1 bis. Bandeau du mode des caméras / camera-mode banner */
class AlarmeCameras extends AlarmeEtat {
  _rendu() {
    const h = this._hass, c = this._c;
    if (!h) return;
    const T = amLangue(c, h);
    const cam = this._cameras();
    const coul = cam[0];
    const fonce = coul === "#22c55e" ? "#0f766e" : coul === "#ef4444" ? "#9f1239" : coul === "#f59e0b" ? "#c2410c" : "#475569";
    const e = h.states[c.cameras_affiche]?.state ?? h.states[c.cameras_reel]?.state;
    const ic = { away: "mdi:shield-lock", schedule: "mdi:calendar-clock", custom1: "mdi:package-variant-closed", custom2: "mdi:weather-night", disarmed: "mdi:shield-off" }[e] || "mdi:cctv";
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${AM_STYLE_BASE}
      ha-card { overflow: hidden; border: none; border-radius: 20px; cursor: pointer; }
      .b { display: flex; align-items: center; gap: 14px; padding: 14px 16px; color: #fff;
        background: radial-gradient(120% 140% at 100% 0%, rgba(255,255,255,.18) 0%, transparent 55%), linear-gradient(135deg, ${coul} 0%, ${fonce} 100%); }
      .rond { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 16px; display: flex; align-items: center; justify-content: center;
        background: rgba(255,255,255,.22); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35); }
      .rond ha-icon { --mdc-icon-size: 30px; color: #fff; }
      .l { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; opacity: .85; font-weight: 600; }
      .v { font-size: 20px; font-weight: 800; line-height: 1.15; }
      .d { font-size: 14px; opacity: .92; }
      ha-card:active { transform: scale(.99); }
    </style>
    <ha-card><div class="b">
      <div class="rond"><ha-icon icon="${ic}"></ha-icon></div>
      <div><div class="l">${amEchap(T.cam_mode)}</div><div class="v">${amEchap(cam[1])}</div>${cam[2] ? `<div class="d">${amEchap(cam[2])}</div>` : ""}</div>
    </div></ha-card>`;
    this.shadowRoot.querySelector("ha-card").addEventListener("click", () => amPlusInfo(this, c.cameras_reel));
  }
  getCardSize() { return 2; }
}
if (!customElements.get("alarme-cameras")) customElements.define("alarme-cameras", AlarmeCameras);

/* ------------------------------------------------------------------ */
/* 2. Boutons de mode / mode buttons                                  */
/* ------------------------------------------------------------------ */
const AM_MODES = [
  { etat: "armed_away",  svc: "alarm_arm_away",  icone: "mdi:shield-lock",   coul: "#ef4444" },
  { etat: "armed_home",  svc: "alarm_arm_home",  icone: "mdi:home-lock",     coul: "#f59e0b" },
  { etat: "armed_night", svc: "alarm_arm_night", icone: "mdi:weather-night", coul: "#6366f1" },
  { etat: "disarmed",    svc: "alarm_disarm",    icone: "mdi:shield-off",    coul: "#10b981" },
];

class AlarmeModes extends HTMLElement {
  setConfig(c) { this._c = Object.assign({ entite: "alarm_control_panel.alarmo" }, amNormaliser(c)); this._cle = null; this._msg = ""; this._code = null; }
  set hass(h) {
    this._hass = h;
    const st = h.states[this._c.entite];
    const cle = JSON.stringify([st?.state, st?.attributes?.arm_mode, st?.attributes?.code_format, this._msg, this._code]);
    if (cle !== this._cle) { this._cle = cle; this._rendu(); }
  }
  _actuel() {
    const st = this._hass.states[this._c.entite]; if (!st) return {};
    if (st.state === "arming") return { cible: st.attributes.arm_mode, enCours: true };
    if (["pending", "triggered"].includes(st.state)) return { cible: st.attributes.arm_mode, alerte: true };
    return { cible: st.state };
  }
  _rendu() {
    const h = this._hass; if (!h) return;
    const T = amLangue(this._c, h);
    const a = this._actuel();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${AM_STYLE_BASE}
      ha-card { padding: 14px; border-radius: 24px; }
      .ent { font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--secondary-text-color); margin: 0 4px 10px; }
      .grille { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
      @media (max-width: 360px) { .grille { grid-template-columns: repeat(2, 1fr); } }
      .b { position: relative; border-radius: 20px; padding: 14px 6px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px;
        cursor: pointer; user-select: none; -webkit-user-select: none; transition: transform .12s ease, box-shadow .2s ease;
        background: color-mix(in srgb, var(--c) 10%, var(--ha-card-background, var(--card-background-color)));
        border: 2px solid color-mix(in srgb, var(--c) 30%, transparent); }
      .b:active { transform: scale(.95); }
      .b .r { width: 54px; height: 54px; border-radius: 18px; display: flex; align-items: center; justify-content: center;
        background: color-mix(in srgb, var(--c) 18%, transparent); }
      .b ha-icon { --mdc-icon-size: 32px; color: var(--c); }
      .b .n { font-size: 16px; font-weight: 800; color: var(--primary-text-color); }
      .b .s { font-size: 12px; font-weight: 700; min-height: 15px; color: var(--c); }
      .b.on { background: linear-gradient(145deg, var(--c), color-mix(in srgb, var(--c) 70%, #000)) border-box; background-origin: border-box; background-clip: border-box; border-color: transparent;
        box-shadow: 0 8px 22px color-mix(in srgb, var(--c) 45%, transparent); }
      .b.on .r { background: rgba(255,255,255,.22); }
      .b.on ha-icon, .b.on .n, .b.on .s { color: #fff; }
      .b.att { animation: att 1.2s ease-in-out infinite; }
      @keyframes att { 50% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--c) 0%, transparent), 0 8px 22px color-mix(in srgb, var(--c) 55%, transparent); transform: scale(1.03); } }
      .msg { margin: 10px 4px 0; font-size: 14px; font-weight: 600; color: var(--secondary-text-color); text-align: center; }
      .msg:empty { display: none; }
      .pave { margin-top: 12px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .pave .ecran { grid-column: 1 / -1; text-align: center; font-size: 26px; letter-spacing: .4em; height: 44px; line-height: 44px;
        border-radius: 14px; background: rgba(127,127,127,.1); color: var(--primary-text-color); }
      .pave button { font: inherit; font-size: 22px; font-weight: 700; height: 52px; border: none; border-radius: 14px; cursor: pointer;
        background: rgba(127,127,127,.12); color: var(--primary-text-color); }
      .pave button.ok { background: #10b981; color: #fff; }
      .pave button.x { font-size: 15px; }
    </style>
    <ha-card>
      <div class="ent">${amEchap(T.changer)}</div>
      <div class="grille">
        ${AM_MODES.map((m) => {
          const on = a.cible === m.etat;
          const s = on ? (a.enCours ? T.activation : a.alerte ? T.alerte : T.actif) : "";
          return `<div class="b ${on ? "on" : ""} ${on && (a.enCours || a.alerte) ? "att" : ""}" style="--c:${m.coul}" data-m="${m.etat}" role="button" tabindex="0">
            <div class="r"><ha-icon icon="${m.icone}"></ha-icon></div>
            <div class="n">${amEchap(T.modes[m.etat])}</div><div class="s">${amEchap(s)}</div></div>`;
        }).join("")}
      </div>
      ${this._code !== null ? `<div class="pave">
        <div class="ecran">${"•".repeat(this._code.length) || "&nbsp;"}</div>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join("")}
        <button class="x" data-k="annuler">${amEchap(T.annuler)}</button><button data-k="0">0</button><button class="ok" data-k="ok">OK</button>
      </div>` : ""}
      <div class="msg">${amEchap(this._msg)}</div>
    </ha-card>`;
    this.shadowRoot.querySelectorAll(".b").forEach((el) => el.addEventListener("click", () => this._choisir(el.dataset.m)));
    this.shadowRoot.querySelectorAll(".pave button").forEach((el) => el.addEventListener("click", () => this._touche(el.dataset.k)));
  }
  _info(t) { this._msg = t; this.hass = this._hass; clearTimeout(this._tm); this._tm = setTimeout(() => { this._msg = ""; this.hass = this._hass; }, 5000); }
  async _appel(svc, donnees) {
    const T = amLangue(this._c, this._hass);
    try {
      await this._hass.callService("alarm_control_panel", svc, Object.assign({ entity_id: this._c.entite }, donnees || {}));
      this._info(svc === "alarm_disarm" ? T.desarmee_ok : T.envoye);
    } catch (e) { this._info(svc === "alarm_disarm" ? T.code_refuse : T.erreur); }
  }
  _choisir(etat) {
    const st = this._hass.states[this._c.entite]; if (!st) return;
    const m = AM_MODES.find((x) => x.etat === etat);
    if (st.state === etat) return;
    if (etat === "disarmed") {
      if (st.attributes.code_format) { this._code = ""; this.hass = this._hass; return; }
      return this._appel("alarm_disarm");
    }
    this._appel(m.svc);
  }
  _touche(k) {
    if (k === "annuler") { this._code = null; }
    else if (k === "ok") { const code = this._code; this._code = null; this._appel("alarm_disarm", { code }); }
    else if (this._code.length < 8) { this._code += k; }
    this.hass = this._hass;
  }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("alarme-modes")) customElements.define("alarme-modes", AlarmeModes);

/* ------------------------------------------------------------------ */
/* 3. Rappel des modes / mode reminder                                */
/* ------------------------------------------------------------------ */
class AlarmeRappel extends HTMLElement {
  setConfig(c) {
    c = amNormaliser(c);
    if (!Array.isArray(c.modes)) throw new Error("alarme-rappel : « modes » est requis / 'modes' is required");
    this._c = Object.assign({ entite: "alarm_control_panel.alarmo" }, c);
    this._cle = null;
  }
  set hass(h) {
    this._hass = h;
    const st = h.states[this._c.entite];
    const cle = (st?.state === "arming" || st?.state === "pending" || st?.state === "triggered") ? st.attributes.arm_mode : st?.state;
    if (cle !== this._cle) { this._cle = cle; this._rendu(); }
  }
  _rendu() {
    const c = this._c;
    const T = amLangue(c, this._hass);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${AM_STYLE_BASE}
      ha-card { padding: 14px; border-radius: 24px; }
      .ent { font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--secondary-text-color); margin: 0 4px 10px; }
      .mode { border-radius: 18px; padding: 12px 14px; margin-top: 10px; position: relative;
        background: color-mix(in srgb, var(--c) 7%, var(--ha-card-background, var(--card-background-color)));
        border: 1px solid color-mix(in srgb, var(--c) 22%, transparent); }
      .mode:first-of-type { margin-top: 0; }
      .mode.actif { border: 2px solid var(--c); box-shadow: 0 6px 18px color-mix(in srgb, var(--c) 25%, transparent); }
      .tete { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .r { width: 36px; height: 36px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: var(--c); flex: 0 0 auto; }
      .r ha-icon { --mdc-icon-size: 22px; color: #fff; }
      .nom { font-size: 17px; font-weight: 800; color: var(--primary-text-color); letter-spacing: .02em; }
      .puces { display: flex; gap: 6px; flex-wrap: wrap; margin-left: auto; }
      .puce { font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 999px; color: var(--c);
        background: color-mix(in srgb, var(--c) 14%, transparent); white-space: nowrap; }
      .encours { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; color: #fff; background: var(--c);
        padding: 3px 8px; border-radius: 999px; }
      ul { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 6px; }
      li { display: flex; align-items: flex-start; gap: 10px; font-size: 15px; line-height: 1.35; color: var(--primary-text-color); }
      li ha-icon { --mdc-icon-size: 18px; color: var(--c); margin-top: 1px; flex: 0 0 auto; }
      li u { text-decoration: none; font-weight: 700; color: var(--c); }
    </style>
    <ha-card>
      <div class="ent">${amEchap(c.titre || T.rappel_titre)}</div>
      ${c.modes.map((m) => `<div class="mode ${m.etat === this._cle ? "actif" : ""}" style="--c:${m.couleur}">
        <div class="tete">
          <div class="r"><ha-icon icon="${m.icone}"></ha-icon></div>
          <span class="nom">${amEchap(m.nom)}</span>
          ${m.etat === this._cle ? `<span class="encours">${amEchap(T.en_cours)}</span>` : ""}
          <span class="puces">${(m.puces || []).map((p) => `<span class="puce">${amEchap(p)}</span>`).join("")}</span>
        </div>
        <ul>${(m.lignes || []).map((l) => `<li><ha-icon icon="${l.icone || "mdi:circle-small"}"></ha-icon><span>${l.texte}</span></li>`).join("")}</ul>
      </div>`).join("")}
    </ha-card>`;
  }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("alarme-rappel")) customElements.define("alarme-rappel", AlarmeRappel);

window.customCards = window.customCards || [];
window.customCards.push(
  { type: "alarme-etat", name: "Alarme – état / Alarm status", description: "Bandeau d'état Alarmo / Alarmo status banner" },
  { type: "alarme-cameras", name: "Alarme – caméras / Camera mode", description: "Mode des caméras / Camera mode banner" },
  { type: "alarme-modes", name: "Alarme – modes / Alarm modes", description: "4 gros boutons / 4 big buttons" },
  { type: "alarme-rappel", name: "Alarme – rappel / Mode reminder", description: "Ce que fait chaque mode / What each mode does" },
);

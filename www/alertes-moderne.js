// alertes-moderne.js — Home Assistant custom cards for an alerts dashboard (intrusion, smoke, water leak)
// Cartes personnalisées Home Assistant pour un tableau des alertes (intrusion, fumée, fuite d'eau)
//
//  - custom:alertes-derniere   : big coloured banner with the latest alert + one tile per alert type
//                                grand bandeau de la dernière alerte + une vignette par type d'alerte
//  - custom:alertes-historique : timeline of past alerts, read from Home Assistant's history (recorder)
//                                historique des alertes passées, lu dans l'historique de Home Assistant
//
// Same look as alarme-moderne.js. Each alert type is an input_text helper that an automation fills with
// "DD/MM/YYYY HH:MM|text" when the alert happens (see docs/guide).
// Même style que alarme-moderne.js. Chaque type d'alerte est un input_text qu'une automatisation
// remplit avec « JJ/MM/AAAA HH:MM|texte » au moment de l'alerte (voir docs/guide).
//
// Options (both cards / les deux cartes) :
//   types:   list of { entite, nom, icone, couleur }   (default: intrusion, smoke, water leak)
//   alarme:  alarm_control_panel entity, to show an alarm in progress (alarme-derniere only)
//   en_cours: entities (binary_sensor) whose "on" state means an alert is happening now (smoke, leak…)
//   recent_heures: the banner stays coloured this many hours after an alert (default 24)
//   jours:   days of history to read (alertes-historique, default 10 = recorder default)
//   ignorer: regular expression of alert texts to hide (default "^TEST")
//   langue:  fr | en (default: user language)
// English aliases: types[].entity/name/icon/color, alarm, active, recent_hours, days, ignore, lang.
//
// License: MIT

const AL_STYLE_BASE = `
  :host { display: block; }
  * { box-sizing: border-box; }
  ha-icon { display: inline-flex; }
`;

const AL_TXT = {
  fr: {
    etiquette: "Alertes de la maison",
    rien: ["Aucune alerte", "Rien à signaler"],
    calme: "Tout est calme",
    derniere: "Dernière alerte",
    il_y_a: (d) => `il y a ${d}`,
    le: (j, h) => `le ${j} à ${h}`,
    aucune: "Aucune alerte",
    en_cours: "Alerte en cours",
    alarme_declenchee: ["Alarme déclenchée", "Désarmez pour arrêter la sirène"],
    alarme_entree: ["Entrée détectée", "Désarmez vite !"],
    par_type: "Dernière alerte de chaque type",
    historique: "Historique des alertes",
    vide: (j) => `Aucune alerte ces ${j} derniers jours`,
    note: (j) => `Home Assistant garde l’historique ${j} jours. La dernière alerte de chaque type, elle, reste affichée sans limite.`,
    chargement: "Chargement…",
    erreur: "Historique indisponible pour le moment",
    aujourdhui: "Aujourd’hui",
    hier: "Hier",
    duree: (d, h, m) => d > 0 ? `${d} jour${d > 1 ? "s" : ""}` : h > 0 ? `${h} h` : m > 0 ? `${m} min` : "moins d’une minute",
    defauts: ["Intrusion", "Fumée", "Fuite d’eau"],
  },
  en: {
    etiquette: "Home alerts",
    rien: ["No alert", "Nothing to report"],
    calme: "All quiet",
    derniere: "Latest alert",
    il_y_a: (d) => `${d} ago`,
    le: (j, h) => `on ${j} at ${h}`,
    aucune: "No alert",
    en_cours: "Alert in progress",
    alarme_declenchee: ["Alarm triggered", "Disarm to stop the siren"],
    alarme_entree: ["Entry detected", "Disarm now!"],
    par_type: "Latest alert of each type",
    historique: "Alert history",
    vide: (j) => `No alert in the last ${j} days`,
    note: (j) => `Home Assistant keeps ${j} days of history. The latest alert of each type stays shown with no limit.`,
    chargement: "Loading…",
    erreur: "History not available right now",
    aujourdhui: "Today",
    hier: "Yesterday",
    duree: (d, h, m) => d > 0 ? `${d} day${d > 1 ? "s" : ""}` : h > 0 ? `${h} h` : m > 0 ? `${m} min` : "less than a minute",
    defauts: ["Intrusion", "Smoke", "Water leak"],
  },
};

const AL_ALIAS = { alarm: "alarme", active: "en_cours", recent_hours: "recent_heures", days: "jours", ignore: "ignorer", lang: "langue" };
const AL_ALIAS_TYPE = { entity: "entite", name: "nom", icon: "icone", color: "couleur" };

function alLangue(c, h) {
  const l = c.langue || h?.locale?.language || h?.language || "fr";
  return String(l).toLowerCase().startsWith("fr") ? AL_TXT.fr : AL_TXT.en;
}
function alEchap(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
function alConfig(c, defauts) {
  const r = Object.assign({}, defauts, c || {});
  for (const [en, fr] of Object.entries(AL_ALIAS)) if (r[en] !== undefined && (c || {})[fr] === undefined) r[fr] = r[en];
  r.types = (r.types || []).map((t) => {
    const u = Object.assign({}, t);
    for (const [en, fr] of Object.entries(AL_ALIAS_TYPE)) if (u[en] !== undefined && u[fr] === undefined) u[fr] = u[en];
    return u;
  });
  return r;
}
const AL_TYPES_DEFAUT = [
  { entite: "input_text.derniere_alerte_intrusion", icone: "mdi:shield-alert", couleur: "#ef4444", fonce: "#9f1239" },
  { entite: "input_text.derniere_alerte_fumee", icone: "mdi:fire-alert", couleur: "#f97316", fonce: "#9a3412" },
  { entite: "input_text.derniere_alerte_fuite_d_eau", icone: "mdi:water-alert", couleur: "#3b82f6", fonce: "#1e3a8a" },
];
function alTypes(c, T) {
  const src = c.types && c.types.length ? c.types : AL_TYPES_DEFAUT;
  return src.map((t, i) => {
    const d = AL_TYPES_DEFAUT[i] || AL_TYPES_DEFAUT[0];
    const coul = t.couleur || d.couleur;
    return { entite: t.entite || d.entite, nom: t.nom || T.defauts[i] || t.entite, icone: t.icone || d.icone, couleur: coul,
      fonce: t.fonce || (t.couleur ? `color-mix(in srgb, ${coul} 60%, #000)` : d.fonce) };
  });
}
// "31/12/2026 18:27|Porte d'entrée" -> { date: Date, jour: "31/12/2026", heure: "18:27", texte }
function alLire(valeur) {
  if (typeof valeur !== "string" || !valeur.includes("|")) return null;
  const i = valeur.indexOf("|");
  const quand = valeur.slice(0, i).trim(), texte = valeur.slice(i + 1).trim();
  const m = quand.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})/);
  if (!m) return { date: null, jour: quand, heure: "", texte };
  const date = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
  return { date, jour: `${m[1].padStart(2, "0")}/${m[2].padStart(2, "0")}/${m[3]}`, heure: `${m[4].padStart(2, "0")}:${m[5]}`, texte };
}
function alIlYa(T, date) {
  const s = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  return T.il_y_a(T.duree(Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60)));
}
function alIgnorer(c, texte) {
  if (!c.ignorer) return false;
  try { return new RegExp(c.ignorer, "i").test(texte || ""); } catch (e) { return false; }
}

/* ------------------------------------------------------------------ */
/* 1. Dernière alerte + vignettes / latest alert + tiles              */
/* ------------------------------------------------------------------ */
class AlertesDerniere extends HTMLElement {
  setConfig(c) {
    this._c = alConfig(c, { alarme: "alarm_control_panel.alarmo", en_cours: [], recent_heures: 24, ignorer: "^TEST" });
    this._cle = null;
  }
  set hass(h) {
    this._hass = h;
    const c = this._c, T = alLangue(c, h);
    const cle = JSON.stringify([
      alTypes(c, T).map((t) => h.states[t.entite]?.state), h.states[c.alarme]?.state,
      (c.en_cours || []).map((e) => h.states[e]?.state), Math.floor(Date.now() / 60000),
    ]);
    if (cle !== this._cle) { this._cle = cle; this._rendu(); }
  }
  connectedCallback() { this._t = setInterval(() => { if (this._hass) this.hass = this._hass; }, 60000); }
  disconnectedCallback() { clearInterval(this._t); }

  _rendu() {
    const h = this._hass, c = this._c; if (!h) return;
    const T = alLangue(c, h);
    const types = alTypes(c, T).map((t) => {
      const a = alLire(h.states[t.entite]?.state);
      return Object.assign({}, t, { a: a && !alIgnorer(c, a.texte) ? a : null });
    });
    const avec = types.filter((t) => t.a && t.a.date).sort((x, y) => y.a.date - x.a.date);
    const der = avec[0] || null;

    // Bandeau / banner
    let B;
    const alarme = h.states[c.alarme]?.state;
    const actifs = (c.en_cours || []).filter((e) => h.states[e]?.state === "on");
    if (alarme === "triggered" || alarme === "pending") {
      const t = alarme === "triggered" ? T.alarme_declenchee : T.alarme_entree;
      B = { c1: "#ef4444", c2: "#7f1d1d", icone: "mdi:alarm-light", etiq: T.en_cours, titre: t[0], sous: t[1], pulse: true };
    } else if (actifs.length) {
      const noms = actifs.map((e) => h.states[e].attributes.friendly_name || e).join(", ");
      B = { c1: "#f97316", c2: "#7f1d1d", icone: "mdi:alert", etiq: T.en_cours, titre: T.en_cours, sous: noms, pulse: true };
    } else if (der && Date.now() - der.a.date.getTime() < (c.recent_heures || 24) * 3600000) {
      B = { c1: der.couleur, c2: der.fonce, icone: der.icone, etiq: T.derniere, titre: der.nom, sous: der.a.texte,
        quand: `${T.le(der.a.jour, der.a.heure)} · ${alIlYa(T, der.a.date)}` };
    } else {
      B = { c1: "#22c55e", c2: "#0f766e", icone: "mdi:shield-check", etiq: T.etiquette,
        titre: der ? T.calme : T.rien[0],
        sous: der ? `${T.derniere} : ${der.nom.toLowerCase()} ${alIlYa(T, der.a.date)}` : T.rien[1] };
    }

    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${AL_STYLE_BASE}
      .pile { display: flex; flex-direction: column; gap: 12px; }
      ha-card.hero-c { overflow: hidden; border: none; border-radius: 24px; }
      .hero { position: relative; padding: 22px 20px 20px; color: #fff;
        background: radial-gradient(120% 140% at 100% 0%, rgba(255,255,255,.18) 0%, transparent 55%),
                    linear-gradient(135deg, ${B.c1} 0%, ${B.c2} 100%); }
      .haut { display: flex; align-items: center; gap: 16px; }
      .rond { flex: 0 0 auto; width: 68px; height: 68px; border-radius: 22px; display: flex; align-items: center; justify-content: center;
        background: rgba(255,255,255,.22); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35); }
      .rond ha-icon { --mdc-icon-size: 40px; color: #fff; }
      .pulse .rond { animation: pulse 1.2s ease-in-out infinite; }
      @keyframes pulse { 0%,100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255,255,255,.55); } 50% { transform: scale(1.06); box-shadow: 0 0 0 12px rgba(255,255,255,0); } }
      .etiq { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; opacity: .85; font-weight: 600; }
      .titre { font-size: 26px; font-weight: 800; line-height: 1.1; margin-top: 2px; }
      .sous { font-size: 16px; opacity: .95; margin-top: 4px; font-weight: 600; }
      .quand { display: inline-flex; align-items: center; gap: 6px; margin-top: 14px; padding: 7px 12px; border-radius: 12px;
        font-size: 14px; font-weight: 600; background: rgba(255,255,255,.16); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
      .quand ha-icon { --mdc-icon-size: 16px; }
      ha-card.types { padding: 14px; border-radius: 24px; }
      .ent { font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--secondary-text-color); margin: 0 4px 10px; }
      .grille { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      @media (max-width: 420px) { .grille { grid-template-columns: 1fr; } .titre { font-size: 23px; } }
      .t { border-radius: 20px; padding: 14px 12px; display: flex; flex-direction: column; gap: 10px; min-width: 0;
        background: color-mix(in srgb, var(--c) 8%, var(--ha-card-background, var(--card-background-color)));
        border: 2px solid color-mix(in srgb, var(--c) 25%, transparent); }
      @media (max-width: 420px) { .t { flex-direction: row; align-items: center; } }
      .t .r { flex: 0 0 auto; width: 48px; height: 48px; border-radius: 16px; display: flex; align-items: center; justify-content: center;
        background: color-mix(in srgb, var(--c) 18%, transparent); }
      .t .r ha-icon { --mdc-icon-size: 28px; color: var(--c); }
      .t .n { font-size: 16px; font-weight: 800; color: var(--primary-text-color); }
      .t .d { font-size: 13px; font-weight: 600; color: var(--secondary-text-color); margin-top: 2px; }
      .t .x { font-size: 14px; font-weight: 700; color: var(--c); margin-top: 2px; overflow-wrap: anywhere; }
      .t.ok { --c: #22c55e; }
    </style>
    <div class="pile">
      <ha-card class="hero-c"><div class="hero ${B.pulse ? "pulse" : ""}">
        <div class="haut">
          <div class="rond"><ha-icon icon="${B.icone}"></ha-icon></div>
          <div>
            <div class="etiq">${alEchap(B.etiq)}</div>
            <div class="titre">${alEchap(B.titre)}</div>
            ${B.sous ? `<div class="sous">${alEchap(B.sous)}</div>` : ""}
          </div>
        </div>
        ${B.quand ? `<div class="quand"><ha-icon icon="mdi:clock-outline"></ha-icon>${alEchap(B.quand)}</div>` : ""}
      </div></ha-card>
      <ha-card class="types">
        <div class="ent">${alEchap(T.par_type)}</div>
        <div class="grille">
          ${types.map((t) => `<div class="t ${t.a ? "" : "ok"}" style="${t.a ? `--c:${t.couleur}` : ""}">
            <div class="r"><ha-icon icon="${t.a ? t.icone : t.icone.replace("-alert", "")}"></ha-icon></div>
            <div style="min-width:0">
              <div class="n">${alEchap(t.nom)}</div>
              ${t.a ? `<div class="d">${alEchap(T.le(t.a.jour, t.a.heure))}</div><div class="x">${alEchap(t.a.texte)}</div>`
                    : `<div class="x">${alEchap(T.aucune)}</div>`}
            </div>
          </div>`).join("")}
        </div>
      </ha-card>
    </div>`;
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("alertes-derniere")) customElements.define("alertes-derniere", AlertesDerniere);

/* ------------------------------------------------------------------ */
/* 2. Historique / history                                            */
/* ------------------------------------------------------------------ */
class AlertesHistorique extends HTMLElement {
  setConfig(c) {
    this._c = alConfig(c, { jours: 10, ignorer: "^TEST" });
    this._cle = null; this._liste = null; this._err = false; this._dernierChargement = 0;
  }
  set hass(h) {
    this._hass = h;
    const T = alLangue(this._c, h);
    const cle = JSON.stringify(alTypes(this._c, T).map((t) => h.states[t.entite]?.state));
    if (cle !== this._cle) { this._cle = cle; this._charger(); }
    else if (Date.now() - this._dernierChargement > 10 * 60000) this._charger();
  }
  connectedCallback() {
    // Recharge au retour de l'appli au premier plan (même souci que le journal vide sur mobile)
    this._vis = () => { if (document.visibilityState === "visible" && this._hass) this._charger(); };
    document.addEventListener("visibilitychange", this._vis);
    if (this._hass) this._charger();
  }
  disconnectedCallback() { document.removeEventListener("visibilitychange", this._vis); }

  async _charger() {
    const h = this._hass, c = this._c; if (!h) return;
    this._dernierChargement = Date.now();
    const T = alLangue(c, h);
    const types = alTypes(c, T);
    if (!this._liste) this._rendu();
    try {
      const debut = new Date(Date.now() - (c.jours || 10) * 86400000).toISOString();
      const r = await h.callWS({ type: "history/history_during_period", start_time: debut, entity_ids: types.map((t) => t.entite),
        minimal_response: true, no_attributes: true, significant_changes_only: false });
      const vus = new Set(), liste = [];
      for (const t of types) {
        for (const e of r[t.entite] || []) {
          const a = alLire(e.s ?? e.state);
          if (!a || alIgnorer(c, a.texte)) continue;
          const k = t.entite + "|" + a.jour + a.heure + a.texte;
          if (vus.has(k)) continue; vus.add(k);
          liste.push(Object.assign({ t }, a));
        }
      }
      // L'alerte actuelle même si elle est plus vieille que l'historique / the current one even if older than history
      for (const t of types) {
        const a = alLire(h.states[t.entite]?.state);
        if (a && !alIgnorer(c, a.texte) && !vus.has(t.entite + "|" + a.jour + a.heure + a.texte)) liste.push(Object.assign({ t }, a));
      }
      liste.sort((x, y) => (y.date?.getTime() || 0) - (x.date?.getTime() || 0));
      this._liste = liste; this._err = false;
    } catch (e) { this._err = true; if (!this._liste) this._liste = []; }
    this._rendu();
  }

  _rendu() {
    const h = this._hass, c = this._c; if (!h) return;
    const T = alLangue(c, h);
    const j = c.jours || 10;
    const auj = new Date(); auj.setHours(0, 0, 0, 0);
    const libJour = (a) => {
      if (!a.date) return a.jour;
      const d = new Date(a.date); d.setHours(0, 0, 0, 0);
      const n = Math.round((auj - d) / 86400000);
      return n === 0 ? T.aujourdhui : n === 1 ? T.hier : a.jour;
    };
    let corps;
    if (!this._liste) corps = `<div class="vide">${alEchap(T.chargement)}</div>`;
    else if (!this._liste.length) corps = `<div class="vide"><ha-icon icon="mdi:shield-check"></ha-icon>${alEchap(this._err ? T.erreur : T.vide(j))}</div>`;
    else {
      let jourPrec = null;
      corps = this._liste.map((a) => {
        const lj = libJour(a);
        const ent = lj !== jourPrec ? `<div class="jour">${alEchap(lj)}</div>` : "";
        jourPrec = lj;
        return `${ent}<div class="item" style="--c:${a.t.couleur}">
          <div class="heure">${alEchap(a.heure)}</div>
          <div class="ic"><ha-icon icon="${a.t.icone}"></ha-icon></div>
          <div class="txt"><div class="n">${alEchap(a.t.nom)}</div><div class="q">${alEchap(a.texte)}</div></div>
        </div>`;
      }).join("");
    }
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${AL_STYLE_BASE}
      ha-card { padding: 14px; border-radius: 24px; }
      .ent { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: var(--secondary-text-color); margin: 0 4px 6px; }
      .ent ha-icon { --mdc-icon-size: 18px; }
      .jour { font-size: 13px; font-weight: 800; color: var(--primary-text-color); margin: 12px 4px 4px; }
      .item { display: flex; align-items: center; gap: 12px; padding: 8px 4px; position: relative; }
      .heure { flex: 0 0 auto; width: 46px; font-size: 14px; font-weight: 700; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
      .ic { flex: 0 0 auto; width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
        background: color-mix(in srgb, var(--c) 15%, transparent); color: var(--c); }
      .ic ha-icon { --mdc-icon-size: 22px; }
      .txt { min-width: 0; }
      .n { font-size: 16px; font-weight: 700; color: var(--primary-text-color); }
      .q { font-size: 14px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
      .vide { display: flex; align-items: center; gap: 10px; padding: 14px 6px; font-size: 16px; font-weight: 600; color: var(--secondary-text-color); }
      .vide ha-icon { --mdc-icon-size: 26px; color: #22c55e; }
      .note { margin: 12px 4px 0; padding-top: 10px; border-top: 1px solid var(--divider-color, rgba(127,127,127,.2));
        font-size: 12px; color: var(--secondary-text-color); display: flex; gap: 6px; }
      .note ha-icon { --mdc-icon-size: 16px; flex: 0 0 auto; }
    </style>
    <ha-card>
      <div class="ent"><ha-icon icon="mdi:history"></ha-icon>${alEchap(T.historique)}</div>
      ${corps}
      <div class="note"><ha-icon icon="mdi:information-outline"></ha-icon><span>${alEchap(T.note(j))}</span></div>
    </ha-card>`;
  }
  getCardSize() { return 5; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("alertes-historique")) customElements.define("alertes-historique", AlertesHistorique);

window.customCards = window.customCards || [];
window.customCards.push(
  { type: "alertes-derniere", name: "Alertes – dernière alerte", description: "Bandeau de la dernière alerte + une vignette par type" },
  { type: "alertes-historique", name: "Alertes – historique", description: "Historique des alertes (intrusion, fumée, fuite d'eau)" },
);

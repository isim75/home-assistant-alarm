// volets-moderne.js — Home Assistant custom cards for a roller-shutter dashboard
// Cartes personnalisées Home Assistant pour un tableau des volets roulants
//
//  - custom:volets-etat  : big banner (how many shutters are open / closed, sunrise and sunset)
//                          + "Open all" / "Close all" buttons ("Stop all" while a shutter moves)
//                          grand bandeau (combien d'ouverts / fermés, lever et coucher du soleil)
//                          + boutons Tout ouvrir / Tout fermer (Tout arrêter pendant un mouvement)
//  - custom:volets-piece : one card per room, each shutter with its state, "since" time and ▲ ■ ▼;
//                          the room badge is a button (all closed → opens the room, otherwise closes it)
//                          une carte par pièce, chaque volet avec son état, depuis quand, et ▲ ■ ▼ ;
//                          la pastille de la pièce est un bouton (tout fermé → ouvre la pièce, sinon la ferme)
//
// Colours: purple = night (closed), yellow = morning (open). Soft tints, only the 2 big buttons are bright.
// Couleurs : violet = nuit (fermé), jaune = réveil (ouvert). Teintes douces, seuls les 2 gros boutons sont vifs.
//
// Options
//   volets-etat : volets (list of cover entities, required), lever (default sensor.sun_next_rising),
//                 coucher (default sensor.sun_next_setting), langue
//   volets-piece: nom, icone, volets (list of entity ids, or of { entite, nom }), langue
//   langue: fr | en (default: user language)
// English aliases: shutters, sunrise, sunset, name, icon, entity, lang.
//
// License: MIT

const VM_STYLE_BASE = `
  :host { display: block; }
  * { box-sizing: border-box; }
  ha-icon { display: inline-flex; }
`;
const VM_JAUNE = "#f59e0b", VM_JAUNE_CLAIR = "#fde047", VM_VIOLET = "#7c3aed";
// Teintes douces pour les volets (lignes, pastilles, bandeau)
const VM_DOUX_OUVERT = "#fbb41f", VM_DOUX_FERME = "#9469f5", VM_DOUX_MIXTE = "#fbb41f";
// Bandeau : mêmes teintes que les boutons, en un peu plus clair
const VM_FOND_OUVERT = "linear-gradient(135deg, #fde676 0%, #f9b233 100%)", VM_FOND_FERME = "linear-gradient(135deg, #9d75f7 0%, #6d35cf 100%)";
const VM_ICONES = { ferme: "mdi:window-shutter", ouvert: "mdi:window-shutter-open", mi: "mdi:window-shutter-open",
  monte: "mdi:window-shutter-open", descend: "mdi:window-shutter", hs: "mdi:window-shutter-alert" };

const VM_TXT = {
  fr: {
    loc: "fr-FR",
    hs: "Ne répond pas", monte: "Ouverture…", descend: "Fermeture…", ferme: "Fermé", ouvert: "Ouvert",
    mi: (p) => `Ouvert à ${p} %`,
    depuis: (h) => `depuis ${h}`, depuis_hier: (h) => `depuis hier ${h}`, depuis_le: (j) => `depuis le ${j}`,
    etiquette: "Volets de la maison",
    bougent: ["Volets en mouvement", (n) => `${n} volet${n > 1 ? "s" : ""} en route`],
    tous_fermes: ["Tous les volets sont fermés", "La maison est fermée pour la nuit"],
    tous_ouverts: ["Tous les volets sont ouverts", "La lumière entre partout"],
    mixte: [(o, f) => `${o} ouvert${o > 1 ? "s" : ""}, ${f} fermé${f > 1 ? "s" : ""}`, "Certains volets sont ouverts"],
    ne_repond: (n) => ` · ${n} ne répond${n > 1 ? "ent" : ""} pas`,
    lever: "Lever du soleil", coucher: "Coucher du soleil",
    tout_ouvrir: ["Tout ouvrir", (n) => `Réveil, ${n} volets`], tout_fermer: ["Tout fermer", (n) => `Nuit, ${n} volets`],
    tout_arreter: "Tout arrêter",
    msg_ouvrir: "Ouverture en cours ✓", msg_fermer: "Fermeture en cours ✓", msg_stop: "Arrêt demandé ✓",
    piece: "Pièce", en_mouvement: "En mouvement", partiel: "Partiel",
    ouvrir: "Ouvrir", fermer: "Fermer", arreter: "Arrêter",
    titre_piece: (o) => `${o ? "Ouvrir" : "Fermer"} tous les volets de la pièce`,
    msg_piece: (o) => o ? "Ouverture ✓" : "Fermeture ✓",
  },
  en: {
    loc: "en-GB",
    hs: "Not responding", monte: "Opening…", descend: "Closing…", ferme: "Closed", ouvert: "Open",
    mi: (p) => `${p} % open`,
    depuis: (h) => `since ${h}`, depuis_hier: (h) => `since yesterday ${h}`, depuis_le: (j) => `since ${j}`,
    etiquette: "Home shutters",
    bougent: ["Shutters moving", (n) => `${n} shutter${n > 1 ? "s" : ""} on the way`],
    tous_fermes: ["All shutters are closed", "The house is closed for the night"],
    tous_ouverts: ["All shutters are open", "Daylight in every room"],
    mixte: [(o, f) => `${o} open, ${f} closed`, "Some shutters are open"],
    ne_repond: (n) => ` · ${n} not responding`,
    lever: "Sunrise", coucher: "Sunset",
    tout_ouvrir: ["Open all", (n) => `Morning, ${n} shutters`], tout_fermer: ["Close all", (n) => `Night, ${n} shutters`],
    tout_arreter: "Stop all",
    msg_ouvrir: "Opening ✓", msg_fermer: "Closing ✓", msg_stop: "Stopping ✓",
    piece: "Room", en_mouvement: "Moving", partiel: "Partly open",
    ouvrir: "Open", fermer: "Close", arreter: "Stop",
    titre_piece: (o) => `${o ? "Open" : "Close"} every shutter in the room`,
    msg_piece: (o) => o ? "Opening ✓" : "Closing ✓",
  },
};
const VM_ALIAS = { shutters: "volets", sunrise: "lever", sunset: "coucher", name: "nom", icon: "icone", lang: "langue" };
function vmConfig(c) {
  const r = Object.assign({}, c || {});
  for (const [en, fr] of Object.entries(VM_ALIAS)) if (r[en] !== undefined && r[fr] === undefined) r[fr] = r[en];
  return r;
}
function vmLangue(c, h) {
  const l = c.langue || h?.locale?.language || h?.language || "fr";
  return String(l).toLowerCase().startsWith("fr") ? VM_TXT.fr : VM_TXT.en;
}
function vmEchap(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
function vmPlusInfo(el, entityId) {
  el.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
}
function vmHeure(iso, T) {
  if (!iso || iso === "unknown" || iso === "unavailable") return "–";
  const d = new Date(iso);
  return isNaN(d) ? "–" : d.toLocaleTimeString(T.loc, { hour: "2-digit", minute: "2-digit" });
}
function vmDepuis(t, T) {
  const d = new Date(t), auj = new Date();
  const h = d.toLocaleTimeString(T.loc, { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === auj.toDateString()) return T.depuis(h);
  const hier = new Date(auj); hier.setDate(auj.getDate() - 1);
  if (d.toDateString() === hier.toDateString()) return T.depuis_hier(h);
  return T.depuis_le(d.toLocaleDateString(T.loc, { day: "2-digit", month: "2-digit" }));
}
// État lisible d'un volet : { cle, pos, texte, coul }
function vmEtat(st, T) {
  if (!st || st.state === "unavailable" || st.state === "unknown")
    return { cle: "hs", pos: null, texte: T.hs, coul: "#9ca3af" };
  const pos = typeof st.attributes.current_position === "number" ? st.attributes.current_position : (st.state === "open" ? 100 : 0);
  if (st.state === "opening") return { cle: "monte", pos, texte: T.monte, coul: VM_DOUX_OUVERT };
  if (st.state === "closing") return { cle: "descend", pos, texte: T.descend, coul: VM_DOUX_FERME };
  if (pos <= 0 || st.state === "closed") return { cle: "ferme", pos: 0, texte: T.ferme, coul: VM_DOUX_FERME };
  if (pos >= 100) return { cle: "ouvert", pos: 100, texte: T.ouvert, coul: VM_DOUX_OUVERT };
  return { cle: "mi", pos, texte: T.mi(pos), coul: VM_DOUX_OUVERT };
}
/* ------------------------------------------------------------------ */
/* 1. Bandeau d'état + boutons Réveil / Nuit                          */
/* ------------------------------------------------------------------ */
class VoletsEtat extends HTMLElement {
  setConfig(c) {
    c = vmConfig(c);
    if (!Array.isArray(c.volets) || !c.volets.length) throw new Error("volets: liste des volets requise / list of shutters required");
    this._c = Object.assign({ lever: "sensor.sun_next_rising", coucher: "sensor.sun_next_setting" }, c);
    this._cle = null; this._msg = null;
  }
  set hass(h) {
    this._hass = h;
    const c = this._c;
    const cle = JSON.stringify([c.volets.map((v) => [h.states[v]?.state, h.states[v]?.attributes?.current_position]),
      h.states[c.lever]?.state, h.states[c.coucher]?.state, this._msg]);
    if (cle !== this._cle) { this._cle = cle; this._rendu(); }
  }
  _appel(svc, msg) {
    this._hass.callService("cover", svc, { entity_id: this._c.volets });
    this._msg = msg; this.hass = this._hass;
    clearTimeout(this._tm);
    this._tm = setTimeout(() => { this._msg = null; this.hass = this._hass; }, 4000);
  }
  _rendu() {
    const h = this._hass, c = this._c;
    if (!h) return;
    const T = vmLangue(c, h);
    const etats = c.volets.map((v) => vmEtat(h.states[v], T));
    const n = (k) => etats.filter((e) => k.includes(e.cle)).length;
    const ouverts = n(["ouvert", "mi"]), fermes = n(["ferme"]), bougent = n(["monte", "descend"]), hs = n(["hs"]);
    const total = etats.length;
    let E;
    if (bougent) E = { fond: ouverts || etats.some((e) => e.cle === "monte") ? VM_FOND_OUVERT : VM_FOND_FERME, clair: ouverts > 0 || etats.some((e) => e.cle === "monte"), icone: "mdi:swap-vertical-bold",
      titre: T.bougent[0], sous: T.bougent[1](bougent), pulse: true };
    else if (fermes === total - hs && fermes > 0) E = { fond: VM_FOND_FERME,
      icone: "mdi:weather-night", titre: T.tous_fermes[0], sous: T.tous_fermes[1] };
    else if (ouverts === total - hs && ouverts > 0) E = { fond: VM_FOND_OUVERT,
      icone: "mdi:weather-sunny", titre: T.tous_ouverts[0], sous: T.tous_ouverts[1], clair: true };
    else E = { fond: ouverts ? VM_FOND_OUVERT : VM_FOND_FERME, clair: ouverts > 0, icone: "mdi:weather-sunset",
      titre: T.mixte[0](ouverts, fermes), sous: T.mixte[1] };
    if (hs) E.sous += T.ne_repond(hs);
    const txt = E.clair ? "#422006" : "#fff";

    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${VM_STYLE_BASE}
      ha-card { overflow: hidden; border: none; border-radius: 24px; }
      .hero { position: relative; padding: 22px 20px 18px; color: ${txt};
        background: radial-gradient(120% 140% at 100% 0%, rgba(255,255,255,.10) 0%, transparent 55%), ${E.fond}; }
      .haut { display: flex; align-items: center; gap: 16px; }
      .rond { flex: 0 0 auto; width: 68px; height: 68px; border-radius: 22px; display: flex; align-items: center; justify-content: center;
        background: rgba(255,255,255,.22); backdrop-filter: blur(6px); box-shadow: inset 0 0 0 1px rgba(255,255,255,.35); }
      .rond ha-icon { --mdc-icon-size: 40px; color: ${txt}; }
      .pulse .rond { animation: pulse 1.2s ease-in-out infinite; }
      @keyframes pulse { 0%,100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255,255,255,.55); } 50% { transform: scale(1.06); box-shadow: 0 0 0 12px rgba(255,255,255,0); } }
      .etiq { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; opacity: .85; font-weight: 600; }
      .titre { font-size: 26px; font-weight: 800; line-height: 1.1; margin-top: 2px; }
      .sous { font-size: 15px; opacity: .92; margin-top: 4px; }
      .pastilles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
      .pas { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px; min-width: 0;
        background: rgba(255,255,255,.18); box-shadow: inset 0 0 0 1px rgba(255,255,255,.28); }
      .pas > ha-icon { --mdc-icon-size: 24px; color: ${txt}; flex: 0 0 auto; width: 40px; height: 40px; border-radius: 12px; background: rgba(255,255,255,.2); align-items: center; justify-content: center; }
      .pas .t { display: flex; flex-direction: column; min-width: 0; }
      .pas .l { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; opacity: .8; font-weight: 600; }
      .pas .v { font-size: 17px; font-weight: 800; }
      .boutons { padding: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: var(--ha-card-background, var(--card-background-color)); }
      .bt { border: none; font: inherit; cursor: pointer; border-radius: 20px; padding: 16px 12px; display: flex; align-items: center; gap: 12px;
        text-align: left; transition: transform .1s; color: #fff; }
      .bt:active { transform: scale(.97); }
      .bt .ib { width: 48px; height: 48px; border-radius: 15px; background: rgba(255,255,255,.25); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; }
      .bt .ib ha-icon { --mdc-icon-size: 28px; }
      .bt .n { font-size: 18px; font-weight: 800; line-height: 1.1; }
      .bt .s { font-size: 13px; opacity: .9; margin-top: 2px; }
      .bt.reveil { background: linear-gradient(135deg, ${VM_JAUNE_CLAIR} 0%, ${VM_JAUNE} 100%); color: #422006; box-shadow: 0 3px 10px ${VM_JAUNE}33; }
      .bt.nuit { background: linear-gradient(135deg, #8b5cf6 0%, #5b21b6 100%); box-shadow: 0 3px 10px ${VM_VIOLET}33; }
      .bt.stop { grid-column: 1 / -1; justify-content: center; background: rgba(127,127,127,.14); color: var(--primary-text-color); padding: 12px; }
      .msg { grid-column: 1 / -1; text-align: center; font-weight: 700; font-size: 15px; color: var(--primary-text-color); padding: 2px 0 0; }
      @media (max-width: 420px) { .titre { font-size: 23px; } .bt { flex-direction: column; text-align: center; gap: 8px; } .bt .n { font-size: 17px; } }
    </style>
    <ha-card>
      <div class="hero ${E.pulse ? "pulse" : ""}">
        <div class="haut">
          <div class="rond"><ha-icon icon="${E.icone}"></ha-icon></div>
          <div>
            <div class="etiq">${T.etiquette}</div>
            <div class="titre">${vmEchap(E.titre)}</div>
            <div class="sous">${vmEchap(E.sous)}</div>
          </div>
        </div>
        <div class="pastilles">
          <div class="pas"><ha-icon icon="mdi:weather-sunset-up"></ha-icon>
            <div class="t"><span class="l">${T.lever}</span><span class="v">${vmHeure(h.states[c.lever]?.state, T)}</span></div></div>
          <div class="pas"><ha-icon icon="mdi:weather-sunset-down"></ha-icon>
            <div class="t"><span class="l">${T.coucher}</span><span class="v">${vmHeure(h.states[c.coucher]?.state, T)}</span></div></div>
        </div>
      </div>
      <div class="boutons">
        <button class="bt reveil" id="ouvrir"><span class="ib"><ha-icon icon="mdi:weather-sunny"></ha-icon></span>
          <span><div class="n">${T.tout_ouvrir[0]}</div><div class="s">${T.tout_ouvrir[1](total)}</div></span></button>
        <button class="bt nuit" id="fermer"><span class="ib"><ha-icon icon="mdi:weather-night"></ha-icon></span>
          <span><div class="n">${T.tout_fermer[0]}</div><div class="s">${T.tout_fermer[1](total)}</div></span></button>
        ${bougent ? `<button class="bt stop" id="stop"><ha-icon icon="mdi:stop"></ha-icon><span class="n" style="font-size:16px">${T.tout_arreter}</span></button>` : ""}
        ${this._msg ? `<div class="msg">${vmEchap(this._msg)}</div>` : ""}
      </div>
    </ha-card>`;
    const r = this.shadowRoot;
    r.querySelector("#ouvrir").addEventListener("click", () => this._appel("open_cover", T.msg_ouvrir));
    r.querySelector("#fermer").addEventListener("click", () => this._appel("close_cover", T.msg_fermer));
    r.querySelector("#stop")?.addEventListener("click", () => this._appel("stop_cover", T.msg_stop));
  }
  getCardSize() { return 5; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("volets-etat")) customElements.define("volets-etat", VoletsEtat);

/* ------------------------------------------------------------------ */
/* 2. Une carte par pièce                                             */
/* ------------------------------------------------------------------ */
class VoletsPiece extends HTMLElement {
  setConfig(c) {
    c = vmConfig(c);
    if (!Array.isArray(c.volets) || !c.volets.length) throw new Error("volets: liste requise / list required");
    this._c = Object.assign({ icone: "mdi:home" }, c);
    this._c.volets = c.volets.map((v) => typeof v === "string" ? { entite: v } : Object.assign({}, v, { entite: v.entite || v.entity, nom: v.nom || v.name }));
    this._cle = null;
  }
  set hass(h) {
    this._hass = h;
    const cle = JSON.stringify(this._c.volets.map((v) => { const s = h.states[v.entite]; return [s?.state, s?.attributes?.current_position, s?.last_changed]; }).concat([this._msg]));
    if (cle !== this._cle) { this._cle = cle; this._rendu(); }
  }
  _rendu() {
    const h = this._hass, c = this._c;
    if (!h) return;
    const T = vmLangue(c, h);
    const lignes = c.volets.map((v) => {
      const st = h.states[v.entite];
      return { v, st, e: vmEtat(st, T), nom: v.nom || st?.attributes?.friendly_name || v.entite };
    });
    const tousFermes = lignes.every((l) => l.e.cle === "ferme"), tousOuverts = lignes.every((l) => l.e.cle === "ouvert");
    const resume = tousFermes ? [T.ferme, VM_DOUX_FERME, "mdi:window-shutter"] : tousOuverts ? [T.ouvert, VM_DOUX_OUVERT, "mdi:window-shutter-open"]
      : lignes.some((l) => l.e.cle === "monte" || l.e.cle === "descend") ? [T.en_mouvement, VM_DOUX_MIXTE, "mdi:swap-vertical"]
      : [T.partiel, VM_DOUX_MIXTE, "mdi:window-shutter-settings"];
    const coulPiece = "var(--secondary-text-color)";

    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${VM_STYLE_BASE}
      ha-card { border-radius: 24px; padding: 14px 14px 8px; height: 100%; }
      .ent { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
      .ent .ip { width: 40px; height: 40px; border-radius: 13px; display: flex; align-items: center; justify-content: center;
        background: rgba(127,127,127,.12); color: ${coulPiece}; flex: 0 0 auto; }
      .ent .ip ha-icon { --mdc-icon-size: 22px; }
      .ent .nm { font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--secondary-text-color); flex: 1; }
      .chip { display: inline-flex; align-items: center; gap: 5px; font: inherit; font-size: 13px; font-weight: 700; padding: 6px 12px; border-radius: 999px;
        border: none; cursor: pointer; transition: transform .1s; }
      .chip:active { transform: scale(.95); }
      .chip ha-icon { --mdc-icon-size: 15px; }
      .chip .act { display: inline-flex; align-items: center; gap: 3px; margin-left: 4px; padding-left: 8px; border-left: 1px solid currentColor; opacity: .95; }
      .vol { display: flex; align-items: center; gap: 12px; padding: 8px 2px; border-top: 1px solid rgba(127,127,127,.12); }
      .vol:first-of-type { border-top: none; }
      .info { flex: 1; min-width: 0; cursor: pointer; display: flex; align-items: center; gap: 12px; }
      .n { font-size: 16px; font-weight: 700; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .q { font-size: 13px; display: flex; flex-wrap: wrap; align-items: center; column-gap: 6px; margin-top: 2px; }
      .q b, .q span { white-space: nowrap; }
      .q b { font-weight: 700; }
      .q span { color: var(--secondary-text-color); }
      .cmd { display: flex; gap: 6px; flex: 0 0 auto; }
      .cmd button { width: 42px; height: 42px; border: none; border-radius: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center;
        transition: transform .1s; padding: 0; }
      .cmd button:active { transform: scale(.92); }
      .cmd button ha-icon { --mdc-icon-size: 26px; }
      .cmd button { background: rgba(127,127,127,.22); color: var(--primary-text-color); box-shadow: inset 0 0 0 1px rgba(127,127,127,.28); }
      .cmd button.inutile { opacity: .3; }
      .cmd button.on.up { background: ${VM_DOUX_OUVERT}33; color: ${VM_DOUX_OUVERT}; }
      .cmd button.on.dn { background: ${VM_DOUX_FERME}33; color: ${VM_DOUX_FERME}; }
      .ico { width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex: 0 0 auto; }
      .ico ha-icon { --mdc-icon-size: 28px; }
      .ico.anime { animation: vmclign 1s ease-in-out infinite; }
      @keyframes vmclign { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.35); } }
      .cmd button:disabled { opacity: .35; cursor: default; }
      @media (max-width: 380px) { .cmd button { width: 38px; height: 38px; } }
    </style>
    <ha-card>
      <div class="ent">
        <div class="ip"><ha-icon icon="${c.icone}"></ha-icon></div>
        <div class="nm">${vmEchap(c.nom || T.piece)}</div>
        <button class="chip" id="piece" title="${T.titre_piece(tousFermes)}" style="background:${resume[1]}22;color:${resume[1]}">${this._msg
          ? vmEchap(this._msg)
          : `<ha-icon icon="${resume[2]}"></ha-icon>${resume[0]}<span class="act"><ha-icon icon="${tousFermes ? "mdi:arrow-up-bold" : "mdi:arrow-down-bold"}"></ha-icon>${tousFermes ? T.ouvrir : T.fermer}</span>`}</button>
      </div>
      ${lignes.map((l, i) => {
        const hs = l.e.cle === "hs";
        const detail = hs ? "" : (l.e.cle === "monte" || l.e.cle === "descend") ? `${l.e.pos} %` : vmDepuis(l.st.last_changed, T);
        return `<div class="vol">
          <div class="info" data-i="${i}">
            <div class="ico ${l.e.cle === "monte" || l.e.cle === "descend" ? "anime" : ""}" style="background:${l.e.coul}22;color:${l.e.coul}"><ha-icon icon="${VM_ICONES[l.e.cle]}"></ha-icon></div>
            <div style="min-width:0"><div class="n">${vmEchap(l.nom)}</div>
              <div class="q"><b style="color:${l.e.coul}">${l.e.texte}</b>${detail ? `<span>· ${detail}</span>` : ""}</div></div>
          </div>
          <div class="cmd">
            <button class="up ${l.e.cle === "monte" ? "on" : ""} ${l.e.cle === "ouvert" ? "inutile" : ""}" data-i="${i}" data-s="open_cover" title="${T.ouvrir}" ${hs ? "disabled" : ""}><ha-icon icon="mdi:arrow-up-bold"></ha-icon></button>
            <button class="st" data-i="${i}" data-s="stop_cover" title="${T.arreter}" ${hs ? "disabled" : ""}><ha-icon icon="mdi:stop"></ha-icon></button>
            <button class="dn ${l.e.cle === "descend" ? "on" : ""} ${l.e.cle === "ferme" ? "inutile" : ""}" data-i="${i}" data-s="close_cover" title="${T.fermer}" ${hs ? "disabled" : ""}><ha-icon icon="mdi:arrow-down-bold"></ha-icon></button>
          </div>
        </div>`;
      }).join("")}
    </ha-card>`;
    const r = this.shadowRoot;
    r.querySelectorAll(".info").forEach((el) => el.addEventListener("click", () => vmPlusInfo(this, lignes[+el.dataset.i].v.entite)));
    r.querySelector("#piece").addEventListener("click", () => {
      const ouvrir = tousFermes;
      this._hass.callService("cover", ouvrir ? "open_cover" : "close_cover", { entity_id: c.volets.map((v) => v.entite) });
      this._msg = T.msg_piece(ouvrir); this.hass = this._hass;
      clearTimeout(this._tm);
      this._tm = setTimeout(() => { this._msg = null; this.hass = this._hass; }, 3000);
    });
    r.querySelectorAll(".cmd button").forEach((el) => el.addEventListener("click", (ev) => {
      ev.stopPropagation();
      h.callService("cover", el.dataset.s, { entity_id: lignes[+el.dataset.i].v.entite });
    }));
  }
  getCardSize() { return 1 + this._c.volets.length; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("volets-piece")) customElements.define("volets-piece", VoletsPiece);

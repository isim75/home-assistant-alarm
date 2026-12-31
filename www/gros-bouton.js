// gros-bouton.js — big readable button for Home Assistant / grand bouton lisible
// Big icon in a coloured disc + bold text. Easy for everyone, at any age (large tap target, clear feedback).
// Grosse icône dans une pastille colorée + texte en gras. Facile à utiliser pour tout le monde, quel que soit l'âge.
//
//   type: custom:gros-bouton
//   nom: Tout fermer                 # title / titre
//   sous_titre: Tous les volets      # optional subtitle / sous-titre facultatif
//   icone: mdi:arrow-down-bold
//   couleur: "#4f46e5"               # any CSS colour / toute couleur CSS
//   action: cover.close_cover        # service to call / service à appeler (required)
//   cible: { entity_id: [cover.living_room, cover.kitchen] }
//   donnees: {}                      # optional service data
//   confirmation: "Sure?"            # optional confirm dialog / confirmation facultative
//   message_ok: "C'est parti ✓"      # text shown after the tap / texte après l'appui
//
// License: MIT

class GrosBouton extends HTMLElement {
  setConfig(c) {
    if (!c || !c.action) throw new Error("gros-bouton : « action » est requis / 'action' is required");
    this._c = c;
    this._rendu();
  }
  set hass(h) { this._hass = h; }
  _rendu() {
    const c = this._c;
    const coul = c.couleur || "#2196f3";
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>
      ha-card { cursor: pointer; height: 100%; box-sizing: border-box; display: flex; flex-direction: row;
        align-items: center; justify-content: flex-start; gap: 14px; padding: 10px 14px;
        background: color-mix(in srgb, ${coul} 14%, var(--ha-card-background, var(--card-background-color)));
        border: 2px solid color-mix(in srgb, ${coul} 45%, transparent);
        transition: transform .12s ease, filter .12s ease; user-select: none; -webkit-user-select: none; }
      ha-card:active { transform: scale(.96); filter: brightness(.92); }
      .rond { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 50%; background: ${coul};
        display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px color-mix(in srgb, ${coul} 45%, transparent); }
      ha-icon { --mdc-icon-size: 34px; color: #fff; }
      .txt { display: flex; flex-direction: column; min-width: 0; }
      .nom { font-size: 19px; font-weight: 700; color: var(--primary-text-color); line-height: 1.15; }
      .sous { font-size: 14px; color: var(--secondary-text-color); }
      .ok { font-size: 14px; font-weight: 600; color: ${coul}; }
      .ok:empty { display: none; }
      .ok:not(:empty) + .sous { display: none; }
    </style>
    <ha-card role="button" tabindex="0">
      <div class="rond"><ha-icon icon="${c.icone || "mdi:gesture-tap"}"></ha-icon></div>
      <div class="txt"><div class="nom">${c.nom || ""}</div>
      <div class="ok"></div>
      ${c.sous_titre ? `<div class="sous">${c.sous_titre}</div>` : ""}</div>
    </ha-card>`;
    const card = this.shadowRoot.querySelector("ha-card");
    card.addEventListener("click", () => this._agir());
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") this._agir(); });
  }
  async _agir() {
    if (!this._hass) return;
    const c = this._c;
    if (c.confirmation && !window.confirm(c.confirmation)) return;
    const [dom, svc] = c.action.split(".");
    const ok = this.shadowRoot.querySelector(".ok");
    const fr = String(this._hass?.locale?.language || this._hass?.language || "fr").startsWith("fr");
    try {
      await this._hass.callService(dom, svc, c.donnees || {}, c.cible || {});
      ok.textContent = c.message_ok || (fr ? "C'est parti ✓" : "Done ✓");
    } catch (e) {
      ok.textContent = fr ? "Erreur, réessayez" : "Error, try again";
    }
    clearTimeout(this._t);
    this._t = setTimeout(() => (ok.textContent = ""), 4000);
  }
  getCardSize() { return 2; }
  getGridOptions() { return { columns: 6, rows: 2 }; }
}
if (!customElements.get("gros-bouton")) customElements.define("gros-bouton", GrosBouton);

// carte-si-url.js — two small helper cards for Home Assistant / deux petites cartes utilitaires
//
// custom:carte-si-url : shows its child card only when the page address contains ?<parametre>=<valeur>
//   affiche la carte enfant seulement si l'adresse contient ?<parametre>=<valeur>
//   Example / exemple : a "Back to control centre" chip, visible only when you came from there.
//     type: custom:carte-si-url
//     parametre: depuis        # default "depuis"
//     valeur: centre           # default "centre"
//     card: { type: ... }
//
// custom:rangee-cartes : several cards on ONE line inside a single frame; the first takes the room,
//   the others (e.g. a Mushroom chip) sit on the right and wrap below only on narrow screens.
//   plusieurs cartes sur une seule ligne dans un seul cadre.
//     type: custom:rangee-cartes
//     cards: [ { type: markdown, ... }, { type: custom:mushroom-chips-card, ... } ]
//
// License: MIT

class CarteSiUrl extends HTMLElement {
  setConfig(c) {
    if (!c || !c.card) throw new Error("carte-si-url : « card » est requis / 'card' is required");
    this._c = c;
    this._el = null;
    this._build();
  }
  async _build() {
    const h = await window.loadCardHelpers();
    this._el = h.createCardElement(this._c.card);
    if (this._hass) this._el.hass = this._hass;
    this.innerHTML = "";
    this.appendChild(this._el);
    this._maj();
  }
  set hass(h) {
    this._hass = h;
    if (this._el) this._el.hass = h;
  }
  connectedCallback() {
    this._f = () => this._maj();
    window.addEventListener("location-changed", this._f);
    window.addEventListener("popstate", this._f);
    this._maj();
  }
  disconnectedCallback() {
    window.removeEventListener("location-changed", this._f);
    window.removeEventListener("popstate", this._f);
  }
  _visible() {
    if (!this._c) return false;
    const p = new URLSearchParams(window.location.search);
    return p.get(this._c.parametre || "depuis") === (this._c.valeur || "centre");
  }
  _maj() {
    const v = this._visible();
    this.style.display = v ? "" : "none";
    if (this.hidden !== !v) {
      this.hidden = !v;
      this.dispatchEvent(new CustomEvent("card-visibility-changed", { detail: { value: v }, bubbles: true, composed: true }));
    }
  }
  getCardSize() { return this._visible() ? 1 : 0; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
}
if (!customElements.get("carte-si-url")) customElements.define("carte-si-url", CarteSiUrl);

class RangeeCartes extends HTMLElement {
  setConfig(c) {
    if (!c || !Array.isArray(c.cards) || !c.cards.length) throw new Error("rangee-cartes : « cards » est requis / 'cards' is required");
    this._c = c;
    this._els = [];
    this._build();
  }
  async _build() {
    const h = await window.loadCardHelpers();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const s = this.shadowRoot;
    s.innerHTML = `<style>
      ha-card { display: flex; flex-wrap: wrap; align-items: center; column-gap: 12px; padding: 0 12px 0 0; }
      .p { flex: 1 1 auto; min-width: 0; padding: 8px 0 8px 16px; }
      .a { flex: 0 0 auto; margin-left: auto; padding: 4px 0 4px 12px; }
    </style><ha-card></ha-card>`;
    const card = s.querySelector("ha-card");
    this._els = this._c.cards.map((cc, i) => {
      const e = h.createCardElement(cc);
      if (this._hass) e.hass = this._hass;
      const d = document.createElement("div");
      d.className = i === 0 ? "p" : "a";
      d.appendChild(e);
      card.appendChild(d);
      return e;
    });
  }
  set hass(h) {
    this._hass = h;
    (this._els || []).forEach((e) => (e.hass = h));
  }
  getCardSize() { return 2; }
}
if (!customElements.get("rangee-cartes")) customElements.define("rangee-cartes", RangeeCartes);

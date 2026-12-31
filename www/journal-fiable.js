// journal-fiable.js — "reliable logbook": wraps a Logbook card and wakes it up when it becomes visible
// journal-fiable : enveloppe une carte Journal (logbook) et la « réveille » quand elle devient visible.
//
// Problem / problème : in the Companion mobile app the Logbook card often stays empty until a pull-to-refresh.
//  - the list is virtualised (lit-virtualizer): if the card was off screen or the app in the background,
//    the list may never redraw (data loaded, nothing shown) / liste virtualisée jamais redessinée ;
//  - after a long sleep the logbook subscription can come back without data / abonnement revenu vide.
// Fix / correctif : when the card enters the screen, when the app comes back to the foreground
// (visibilitychange, pageshow, focus) or when the connection returns, it checks:
//  - no data -> rebuild the card (new subscription), at most every 20 s / pas de données -> carte recréée ;
//  - data but list not drawn -> toggle virtualize off/on / données mais liste vide -> liste reconstruite.
//
//   type: custom:journal-fiable
//   grid_options: { columns: full, rows: 8 }   # on the wrapper / sur l'enveloppe
//   card:
//     type: logbook
//     hours_to_show: 48
//     target: { entity_id: [alarm_control_panel.alarmo, ...] }
//
// Note: relies on Home Assistant frontend internals (ha-logbook, _logbookEntries, ha-logbook-renderer);
// a future HA release may change them. If so the card simply behaves like a plain Logbook card.
// License: MIT

class JournalFiable extends HTMLElement {
  setConfig(c) {
    if (!c || !c.card) throw new Error("journal-fiable : « card » est requis / 'card' is required");
    this._c = c;
    this._build();
  }
  async _build() {
    const h = await window.loadCardHelpers();
    this._el = h.createCardElement(this._c.card);
    if (this._hass) this._el.hass = this._hass;
    this.innerHTML = "";
    this.appendChild(this._el);
  }
  set hass(h) {
    const avant = this._hass?.connection?.connected;
    this._hass = h;
    if (this._el) this._el.hass = h;
    if (avant === false && h?.connection?.connected) this._reveil();
  }
  connectedCallback() {
    this._io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) this._reveil(); });
    this._io.observe(this);
    this._vis = () => { if (!document.hidden) this._reveil(); };
    document.addEventListener("visibilitychange", this._vis);
    window.addEventListener("pageshow", this._vis);
    window.addEventListener("focus", this._vis);
    this._reveil();
  }
  disconnectedCallback() {
    this._io?.disconnect();
    document.removeEventListener("visibilitychange", this._vis);
    window.removeEventListener("pageshow", this._vis);
    window.removeEventListener("focus", this._vis);
    clearTimeout(this._t);
  }
  _trouver(nom, racine = this._el) {
    if (!racine) return null;
    const r = racine.shadowRoot || racine;
    for (const e of r.querySelectorAll("*")) {
      if (e.tagName.toLowerCase() === nom) return e;
      if (e.shadowRoot) { const x = this._trouver(nom, e); if (x) return x; }
    }
    return null;
  }
  _visible() {
    const r = this.getBoundingClientRect();
    return !document.hidden && r.height > 0 && r.bottom > 0 && r.top < (window.innerHeight || 0);
  }
  _reveil() {
    clearTimeout(this._t);
    this._t = setTimeout(() => this._reparer(1), 600);
  }
  _reparer(essai) {
    if (!this._visible()) return;
    const lg = this._trouver("ha-logbook");
    if (!lg) { if (essai < 5) this._t = setTimeout(() => this._reparer(essai + 1), 1000); return; }
    const n = lg._logbookEntries;
    if (n === undefined) { if (essai < 8) this._t = setTimeout(() => this._reparer(essai + 1), 1000); return; }
    if (n.length === 0) {
      // No data: rebuild the card (new subscription), at most every 20 s / aucune donnée : carte recréée
      if (!this._refait || Date.now() - this._refait > 20000) { this._refait = Date.now(); this._build(); }
      return;
    }
    const lr = this._trouver("ha-logbook-renderer");
    const v = this._trouver("lit-virtualizer");
    if (lr && lr.virtualize && v && v.children.length <= 1) {
      // Data present but list not drawn: rebuild the list / données là mais liste non dessinée
      lr.virtualize = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { lr.virtualize = true; }));
    }
  }
  getCardSize() { return this._el?.getCardSize ? this._el.getCardSize() : 8; }
}
if (!customElements.get("journal-fiable")) customElements.define("journal-fiable", JournalFiable);

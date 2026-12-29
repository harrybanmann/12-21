// Hinter der Mauer steht der Bunker des jeweiligen Zeitalters, nicht immer der aus Zeitalter 1
import assert from "node:assert/strict";
const flaechen = [];
const ctx = (el) => ({ el, gemalt: [], drawImage(b) { this.gemalt.push(b); }, fillRect() {} });
globalThis.document = { createElement: () => { const el = {}; el.c = ctx(el); el.getContext = () => el.c; flaechen.push(el); return el; } };
const { mauern } = await import("../js/mauer.js");
const bilder = {}, bild = (src) => (bilder[src] ??= { src, complete: true, naturalWidth: 1280 });
const c = ctx(), wall = mauern(c, bild, 300);
wall.schritt(0.02, 5);
for (const za of ["z03", "z11", "z03"]) {
  const grund = bild(za);
  c.gemalt = [];
  wall.hinten(grund), wall.hinten(grund);
  const vorn = c.gemalt.at(-1);
  assert.ok(flaechen.includes(vorn), "ausgeschnittener Bunker statt fertigem Bild");
  assert.equal(vorn.c.gemalt.at(-1), grund, "Bunker aus " + za);
  assert.equal(vorn.c.globalCompositeOperation, "source-in");
}
assert.equal(flaechen.at(-1).c.gemalt.length, 6, "nur beim Wechsel neu ausgeschnitten");
c.gemalt = [];
wall.hinten({ complete: false });
assert.equal(c.gemalt.length, 0, "ohne geladenes Hintergrundbild noch nichts");
console.log("ok");

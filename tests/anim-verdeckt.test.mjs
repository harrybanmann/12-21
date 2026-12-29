// Liegt eine Story-Karte oder ein Fenster offen, malen Level-Banner und Medaille nicht darüber
import assert from "node:assert/strict";
globalThis.window = { EFFEKTE: "voll" };
globalThis.Image = class { complete = true; naturalWidth = 600; naturalHeight = 100; };
const { levelAuf, medaille } = await import("../js/anim-belohnung.js");

let gemalt = 0, offen = true;
const bilder = [], g = new Proxy({}, { get: (_, k) => (k === "translate" ? () => gemalt++ : () => {}), set: () => true });
const cv = { style: {}, setAttribute() {}, getContext: () => g };
Object.assign(globalThis, {
  matchMedia: () => ({ matches: false }), requestAnimationFrame: (f) => bilder.push(f), innerWidth: 400, innerHeight: 800, devicePixelRatio: 1,
  document: { createElement: () => cv, body: { append() {} }, getElementById: () => null, querySelector: (s) => (assert.equal(s, ".fenster:not(.seite):not([hidden])"), offen ? {} : null) },
});
for (const zeigen of [() => levelAuf(2), medaille]) {
  for (const zu of [true, false]) {
    offen = zu;
    gemalt = 0;
    zeigen();
    const jetzt = performance.now();
    bilder.shift()(jetzt + 500);
    assert.equal(gemalt > 0, !zu, zu ? "malt über die Karte" : "malt nicht");
    bilder.shift()(jetzt + 5000);
    assert.equal(bilder.length, 0);
  }
}
console.log("anim verdeckt ok");

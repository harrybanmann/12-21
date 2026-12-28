// Fehlende Bilder kommen zurück, sobald wieder Netz da ist
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
let netz = false, takt;
const hoerer = {}, geladen = [];
class Bild {
  h = {};
  addEventListener(n, f) { this.h[n] = f; }
  get src() { return this.q; }
  set src(q) { this.q = q; geladen.push(q); this.h[netz && q !== "404" ? "load" : "error"](); }
}
const navigator = { onLine: true }, window = { Image: Bild, addEventListener: (n, f) => (hoerer[n] = f) };
const imSchatten = {};
class Element { attachShadow() { return { addEventListener: (n, f) => (imSchatten[n] = f) }; } }
new Function("window", "document", "navigator", "setInterval", "Element", readFileSync(new URL("../js/bild-neu.js", import.meta.url), "utf8"))(window, { addEventListener() {} }, navigator, (f) => (takt = f), Element);
const a = new window.Image();
assert.ok(a instanceof Bild && a instanceof window.Image);
a.src = "a";
navigator.onLine = false;
takt();
assert.deepEqual(geladen, ["a"]); // ohne Netz kein Versuch
navigator.onLine = netz = true;
hoerer.online();
takt();
assert.deepEqual(geladen, ["a", "a"]); // einmal geholt, dann Ruhe
new window.Image().src = "404";
for (let i = 0; i < 100; i++) takt();
assert.ok(geladen.length < 40); // fehlt die Datei wirklich, hört es auf
const bisher = geladen.length;
hoerer.online();
assert.equal(geladen.length, bisher); // und das Bild ist losgelassen
// Auch ein <img> im Shadow DOM wird nachgeholt
new Element().attachShadow({ mode: "open" });
const img = { tagName: "IMG", mal: 0, get src() { return "x"; }, set src(q) { this.mal++; } };
imSchatten.error({ target: img });
takt();
assert.equal(img.mal, 1);
imSchatten.load({ target: img });
takt();
assert.equal(img.mal, 1);

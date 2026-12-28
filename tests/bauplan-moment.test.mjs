// Bauplan-Moment: „danach“ läuft immer genau einmal, ob abgelaufen, übersprungen, ersetzt oder ganz ohne Karten.
import assert from "node:assert/strict";
const hoerer = {};
globalThis.window = { EFFEKTE: "aus" };
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = (n, f) => (hoerer[n] = f);
globalThis.removeEventListener = (n, f) => hoerer[n] === f && delete hoerer[n];
class E {
  constructor() { Object.assign(this, { kinder: [], dataset: {}, style: { setProperty() {} }, classList: { add() {} } }); }
  append(k) { this.kinder.push(k); k.oben = this; }
  remove() { this.oben.kinder.splice(this.oben.kinder.indexOf(this), 1); }
  setAttribute() {}
  get lastChild() { return this.kinder.at(-1); }
}
const body = new E();
globalThis.document = { hidden: false, body, createElement: () => new E(), addEventListener() {} };
let uhren = [];
globalThis.setTimeout = (f) => uhren.push(f);
globalThis.clearTimeout = () => (uhren = []);
const { bauplanMoment, linien } = await import("../js/bauplan-moment.js");
const karte = { plan: "a", farbe: "#fff", name: "Krit", zeile: "Selten" };
let n = 0;
const danach = () => n++;
bauplanMoment([], false, danach);
assert.equal(n, 1);
assert.equal(body.kinder.length, 0);
bauplanMoment([karte], false, danach);
assert.equal(n, 1);
const ablauf = uhren[0];
hoerer.click();
ablauf(); // späte Uhr nach dem Tippen
assert.equal(n, 2);
bauplanMoment([karte], false, danach);
bauplanMoment(Array(8).fill({ ...karte, geld: { bild: "g", text: "+5" } }), false, danach);
assert.equal(n, 3); // der erste wurde ersetzt
assert.equal(body.kinder.length, 1);
assert.equal(body.kinder[0].kinder[0].kinder.length, 5);
assert.equal(body.kinder[0].lastChild.textContent, "+3 weitere");
uhren[0]();
assert.equal(n, 4);
assert.equal(body.kinder.length, 0);
assert.deepEqual(hoerer, {});
// Umriss: ein helles Quadrat auf leerem Grund gibt nur Linien an seinem Rand, ein leeres Bild keine
const pixel = new Uint8ClampedArray(4 * 112 * 112);
assert.equal(linien(pixel).length, 0);
for (let y = 30; y < 80; y++) for (let x = 30; x < 80; x++) pixel.fill(255, 4 * (y * 112 + x), 4 * (y * 112 + x) + 4);
const rand = linien(pixel).flat();
assert.ok(rand.length > 150, rand.length + " Punkte");
for (const [x, y] of rand) assert.ok(Math.min(Math.abs(x - 29.5), Math.abs(x - 79.5), Math.abs(y - 29.5), Math.abs(y - 79.5)) < 2, x + "/" + y);
console.log("bauplan-moment ok");

// Zahlen laufen weich zum Ziel, der echte Wert steht sofort in dataset.wert; ruhig = sofort.
import assert from "node:assert/strict";
let bilder = [], still = false;
globalThis.window = {};
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.matchMedia = () => ({ matches: still });
globalThis.requestAnimationFrame = (f) => bilder.push(f);
globalThis.cancelAnimationFrame = () => (bilder = []);
const { zaehlen } = await import("../js/tipp.js");
const e = { dataset: {}, textContent: "" }, t = (n) => String(Math.round(n)), lauf = (ms) => { const b = bilder; bilder = []; b.forEach((f) => f(performance.now() + ms)); };
zaehlen(e, 100, t);
assert.equal(e.textContent, "100"); // erste Anzeige springt nicht von 0 hoch
zaehlen(e, 200, t);
assert.equal(e.dataset.wert, 200);
lauf(100);
assert.ok(+e.textContent > 100 && +e.textContent < 200);
zaehlen(e, 50, t); // neues Ziel mitten im Lauf
lauf(1000);
assert.equal(e.textContent, "50");
assert.equal(bilder.length, 0); // danach steht die Schleife
zaehlen(e, 5e9, t); // riesiger Sprung: sofort
assert.equal(e.textContent, "5000000000");
still = true;
zaehlen(e, 900, t);
assert.equal(e.textContent, "900");
console.log("tipp ok");

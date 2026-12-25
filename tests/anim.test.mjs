import assert from "node:assert/strict";
globalThis.window = {};
const { zahlWert, effekt } = await import("../js/anim.js");

// Geld-Anzeige lesen: daran erkennt anim.js einen Kauf (Geld sinkt)
assert.equal(zahlWert({ textContent: "1.234" }), 1234);
assert.equal(zahlWert({ textContent: "12,5 K $" }), 12500);
assert.equal(zahlWert({ textContent: "Geld 3 M" }), 3e6);
assert.equal(zahlWert({ textContent: "" }), 0);
assert.equal(zahlWert(null), 0);
// sehr grosse Zahlen: genau wie js/format.js sie schreibt
const { zahl } = await import("../js/format.js");
for (const n of [1.5e3, 2e12, 1e15, 3.25e18, 1e93]) assert.ok(Math.abs(zahlWert({ textContent: zahl(n) }) / n - 1) < 0.01, zahl(n));

// Effekte "aus": nichts wird gezeichnet (kein document noetig)
window.EFFEKTE = "aus";
effekt(1, () => assert.fail("darf nicht zeichnen"));
console.log("anim ok");

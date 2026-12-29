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
// Effekte haengen am Knopftext: jede englische Fassung muss genauso erkannt werden wie die deutsche
const { ZEITREISE, EINSAMMELN } = await import("../js/anim.js");
const { ERFOLG } = await import("../js/anim-belohnung.js");
const EN = (await import("../js/en.js")).default;
for (const [de, en] of [["Zeitreise starten", "Start Time Travel"], ["Alles einsammeln", "Collect all"], ["Verkaufen", "Sell"], ["Tag {0} abholen", "Claim day {0}"]]) {
  assert.equal(EN?.[de] ?? en, en, de);
  const muster = de.startsWith("Zeitreise") ? ZEITREISE : EINSAMMELN;
  assert.ok(muster.test(de) && muster.test(en), en);
}
for (const t of ["Erfolg: x", "Achievement: x", "2 neue Erfolge", "2 new achievements"]) assert.ok(ERFOLG.test(t), t);
for (const t of ["Collection", "Collection (3)", "Collector Drone", "Selling closes it"]) assert.ok(!EINSAMMELN.test(t), t);
// Wirft ein Effekt, fliegt nur er raus: die anderen laufen weiter, neue starten wieder, das Canvas geht zu
{
  const bilder = [], g = { setTransform() {}, clearRect() {}, save() {}, restore() {} }, cv = { style: {}, setAttribute() {}, getContext: () => g };
  Object.assign(globalThis, { matchMedia: () => ({ matches: false }), requestAnimationFrame: (f) => bilder.push(f), document: { createElement: () => cv, body: { append() {} } }, innerWidth: 400, innerHeight: 800, devicePixelRatio: 1 });
  window.EFFEKTE = "voll";
  const warn = console.warn;
  console.warn = () => {};
  let gemalt = 0;
  effekt(1, () => { throw new Error("kaputt"); });
  effekt(1, () => gemalt++);
  bilder.shift()(performance.now());
  assert.equal(gemalt, 1);
  bilder.shift()(performance.now() + 2000);
  assert.ok(cv.hidden && !bilder.length, "Canvas bleibt stehen");
  effekt(1, () => gemalt++);
  assert.equal(bilder.length, 1, "kein neues Bild angefordert");
  console.warn = warn;
}
console.log("anim ok");

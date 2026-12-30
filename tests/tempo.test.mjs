// Akku: Hinter Menü oder Story-Karte zeichnet nichts, ohne Wetter liegt keine leere Ebene über dem Bild.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const buehne = lies("buehne/index.html");

// Haupt-Schleife der Bühne: im Kampf jedes Bild, im Menü nur über den Zeitgeber, danach ohne Zeitsprung weiter
const zeile = buehne.split("\n").find((z) => z.startsWith("function loop(now)"));
const w = { window: { TEMPO: 1 }, bilder: 0, spaeter: 0, gemalt: [], KAPUTT: 0, TM: 0, KLS: 0, last: 0, takt: () => 30, flicken() {}, step() {}, sparen() {}, zoomSchritt() {}, draw() {}, zahlen() {}, melden() {} };
w.requestAnimationFrame = () => w.bilder++;
w.setTimeout = (f, ms) => (assert.equal(f, w.requestAnimationFrame), assert.equal(ms, 50), w.spaeter++);
w.sicher = (f, dt) => f === w.step && w.gemalt.push(dt);
runInNewContext(zeile, w);
w.loop(40);
assert.deepEqual([w.bilder, w.spaeter, w.gemalt.length], [1, 0, 1]);
w.window.NURMENUE = true;
for (let t = 100; t < 5000; t += 50) w.loop(t);
assert.equal(w.gemalt.length, 1, "im Menü wird nicht gemalt");
assert.equal(w.bilder, 1, "im Menü kein eigenes Bild angefordert");
w.window.NURMENUE = false;
w.loop(5030);
assert.ok(w.gemalt.length === 2 && w.gemalt[1] < 1.5, "danach kein Zeitsprung");

// Wetter: Ebene erst da, wenn ein Wetter läuft, und danach wieder weg
const flaechen = [];
const stift = (canvas) => new Proxy({ canvas }, { get: (o, k) => (k in o ? o[k] : k === "createRadialGradient" ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
const u = {
  window: { WETTER: "regen", WETTER_STUFE: "viel", EFFEKTE: "voll" },
  matchMedia: () => ({ matches: false }),
  document: { createElement: () => { const c = { style: {}, hidden: false, getContext: () => (c.g ||= stift(c)) }; flaechen.push(c); return c; }, getElementById: () => ({ after() {} }) },
};
u.globalThis = u;
runInNewContext(lies("buehne/wetter.js"), u);
const { malen } = u.WETTERTEST;
u.window.WETTER_STUFE = "keine";
malen(0.03, 1, 1);
assert.equal(flaechen.length, 0, "ohne Wetter keine Ebene");
u.window.WETTER_STUFE = "viel";
malen(0.03, 1, 1);
assert.ok(flaechen.length && !flaechen[0].hidden, "Regen ist zu sehen");
u.window.EFFEKTE = "aus";
malen(0.03, 1, 1);
assert.ok(flaechen[0].hidden, "Effekte aus: Ebene weg");
u.window.EFFEKTE = "voll";
malen(0.03, 1, 1);
assert.ok(!flaechen[0].hidden, "und wieder da");

// Höchstens 8 Funde hinter einem Menü, denn dort räumt niemand weg. Im Kampf fällt jeder Bauplan.
const js = lies("js/main.js"), kopf = js.slice(js.indexOf("function beuteZeigen("), js.indexOf('  const ei = el("div", ("ei-beute "'));
const faellt = (liegen, klasse, verdeckt) => new Function("document", "$", "window", "siegLaeuft", "kartenOffen", kopf + "return true }; return beuteZeigen({ x: 0.5 }, '', {}, " + JSON.stringify(klasse) + ")")(
  { hidden: false }, () => ({ querySelectorAll: () => ({ length: liegen }) }), { VERDECKT: verdeckt }, () => false, () => false) === true;
assert.ok(faellt(7, "plan", true) && !faellt(8, "plan", true), "Baupläne hinter dem Menü begrenzt");
assert.ok(faellt(30, "plan", false) && !faellt(8, "", false), "im Kampf wie vorher");

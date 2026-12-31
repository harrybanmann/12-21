// Harry 31.12.2026: farbige Portale ab dem ersten Boss (Zahlen Balancing)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
function kampf(stufe, za, geld = [], farbAb) {
  const seite = { kampf: { stufe, farbAb, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1e20, maxLeben: () => 1e30, schlagZeit: () => 0.1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => za,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 1 }),
    gutschreiben: (n) => geld.push(n), xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 1 }),
  });
  k.neuStarten();
  return { k, seite, geld };
}
const welle = (x) => x.k.zustand(true).gegner;
// Zeitalter 1: nie
assert.ok(!welle(kampf(33, 1, [], 33)).some((g) => g.farb));
// Zeitalter 3: Schiff und 15 Gegner aus Zeitalter 1 oder 2
const x = kampf(33, 3, [], 33), w = welle(x);
assert.equal(w.length, 16);
assert.ok(w[0].kreuzer && w.slice(1).every((g) => g.ausSchiff && !g.kreuzer));
assert.ok(w.every((g) => g.farb >= 1 && g.farb <= 2 && g.bild === g.farb));
assert.ok(x.seite.kampf.farbAb >= 45 && x.seite.kampf.farbAb <= 51);
// Geld: wie 2 normale Level
const normal = kampf(33, 3, [], 40), soll = welle(normal).reduce((s, g) => s + g.beute, 0) * 2, ist = w.reduce((s, g) => s + g.beute, 0);
assert.ok(ist > soll * 0.5 && ist < soll * 1.6, "Geld " + ist / soll);
// Zusatz-Welle: danach dasselbe Level noch einmal, ohne Farbe
for (let i = 0; i < 4000 && welle(x).some((g) => g.farb); i++) x.k.schritt(0.1);
assert.equal(x.seite.kampf.stufe, 33);
assert.ok(!welle(x).some((g) => g.farb));
// nie auf x8, x9, x0; alter hoher Merker nach Zeitreise wird neu gesetzt
for (const s of [28, 29, 30]) assert.ok(!welle(kampf(s, 3, [], 1)).some((g) => g.farb), "Level " + s);
const z = kampf(5, 3, [], 90);
assert.ok(z.seite.kampf.farbAb <= 23);
console.log("ok");
// Laden: der Merker fürs nächste Farb-Portal bleibt (Tester 31.12.), auch in den anderen Zeitaltern
const speicher = await import("../js/speicher.js");
const st = speicher.neuerStand("steinzeit"), seiten = Object.values(st.seiten || { x: st });
const s0 = seiten[0];
s0.kampf = { stufe: 33, farbAb: 47 };
s0.zaKampf = { 2: { stufe: 20, farbAb: 25 } };
assert.equal(speicher.pruefen(st), null);
assert.equal(s0.kampf.farbAb, 47);
assert.equal(s0.zaKampf[2].farbAb, 25);
console.log("ok Laden");

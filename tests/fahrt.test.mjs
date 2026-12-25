// Der Mech fährt zwischen den Wellen und steht, während er schießen kann (Harry 26.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner"), l = einst.kampf.lauf;
const seite = { kampf: { stufe: 2, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
const k = kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1, maxLeben: () => 1e9, schlagZeit: () => 1,
  einstellungen: () => einst, lauf: () => l, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
  kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 10, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
  gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
let fahrt = 0;
for (let i = 0; i < 100; i++) {
  k.schritt(0.1);
  const z = k.zustand(), nah = z.gegner.some((g) => g.leben > 0 && g.x <= l.mechReichweite);
  assert.ok(!(z.heldLaeuft && nah), "fährt, obwohl ein Gegner in Reichweite ist");
  if (z.heldLaeuft) fahrt += 0.1;
  else assert.ok(nah, "steht, obwohl kein Gegner in Reichweite ist");
}
assert.ok(fahrt > 2 && fahrt < 3.5, "Fahrt " + fahrt.toFixed(1) + " s");
console.log("ok");

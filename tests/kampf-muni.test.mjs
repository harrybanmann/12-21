// Jeder Gegner darf nur einmal Beute geben, auch bei Überschuss-Schaden und Munition mit mehreren Zielen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { MUNITION } from "../js/bauteile.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
einst.kampf.ueberschuss = true; // im Spiel seit V136 aus, die Regel selbst bleibt geprüft
for (const [i, muni] of MUNITION.entries()) {
  const siege = new Map();
  let schritte = 0;
  const seite = { kampf: { stufe: 5, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 60, maxLeben: () => 1e9, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: muni.werte, krit: 0.3, kritSchaden: 1, magazin: 10, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0.5 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }),
    ereignis: (art, g) => art === "sieg" && siege.set(g, (siege.get(g) || 0) + 1),
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0.5 }),
  });
  while (schritte++ < 3000) k.schritt(0.1);
  assert.ok(siege.size > 20, muni.name + ": " + siege.size);
  assert.equal(Math.max(...siege.values()), 1, "Evo " + (i + 1) + " zahlt doppelt");
}
console.log("ok");

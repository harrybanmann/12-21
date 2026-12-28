// Balancing 28.12.2026: In Zeitalter 2 bis 4 beginnen die Level-Gegner schwächer und enden stärker. Bosse bleiben gleich.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const gegner = json("gegner"), mit = json("einstellungen"), ohne = json("einstellungen");
delete ohne.kampf.gegnerJeZeitalter.verlauf;
const zeitalter = json("zeitalter").zeitalter || json("zeitalter");

// Leben des ersten Gegners in diesem Level, zufall fest
function leben(einst, za, stufe, boss) {
  Math.random = () => 0.5;
  const seite = { kampf: { stufe, welle: 1, raten: {}, rate: 0 }, traenke: 0 };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner[zeitalter[za - 1].id], schaden: () => 1, maxLeben: () => 1e12, schlagZeit: () => 1, zeitreisen: () => 0,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => za,
    kampfWerte: () => ({ art: "nah", muni: {}, krit: 0, raub: 0, regeneration: 0, magazin: 10, nachladen: 1 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {}, gegnerFaktor: () => 1,
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  if (boss) k.bossStarten();
  return k.zustand(true).gegner[0].maxLeben;
}
const mal = (za, stufe, boss) => leben(mit, za, stufe, boss) / leben(ohne, za, stufe, boss);
const nah = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.01, a + " statt " + b);
nah(mal(2, 1), 0.35);
nah(mal(2, 99), 1.6);
nah(mal(3, 1), 0.33);
nah(mal(3, 99), 2.7);
nah(mal(4, 1), 0.07);
nah(mal(4, 99), 1.5);
for (const za of [1, 5]) nah(mal(za, 1), 1);
for (const za of [2, 3, 4]) nah(mal(za, 99, true), 1);
console.log("ok balancing-verlauf-28-12");

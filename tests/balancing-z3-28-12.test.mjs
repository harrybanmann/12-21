// Balancing 28.12.2026: Der schwächste simulierte Mech direkt nach Boss 2 (ohne Raketen) schafft die Dungeons 1 bis 3 auf Stufe 1.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const einst = json("einstellungen"), gegner = json("gegner"), dungeons = json("dungeons");
let saat = 1;
Math.random = () => (saat = (saat * 16807) % 2147483647) / 2147483647;

function sieg(nr, leben = dungeons.kampf.lebenMal[nr - 1], schaden = dungeons.kampf.schadenMal[nr - 1]) {
  const seite = { kampf: { stufe: 1, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.bronzezeit, schaden: () => 1600, maxLeben: () => 7160, schlagZeit: () => 1, zeitreisen: () => 0, schutz: () => 0.967,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0.873, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 3,
    kampfWerte: () => ({ art: "nah", muni: { nachbar: [0, 0, 0], stoss: 0.029 }, krit: 0.367, kritSchaden: 0.11, tempo: 0.873, magazin: 10, nachladen: 1.2, ablenkung: 0.0275, raub: 0, regeneration: 0.0077, mehrfach: 0, durchschlag: 0, abpraller: 0, explosiv: 0, kaelte: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {}, gegnerFaktor: () => 1,
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  const el = gegner[dungeons.sets[nr - 1].zeitalter].typen.elite;
  let erg = null;
  k.dungeon({ nummer: nr, leben: el.leben * dungeons.gegner.lebenFaktor * leben, schaden: el.schaden * dungeons.gegner.schadenFaktor * schaden }, (g) => (erg = !!g));
  for (let t = 0; t < 300 && erg === null; t += 0.05) k.schritt(0.05);
  return erg;
}
for (const nr of [1, 2, 3]) assert.equal(sieg(nr), true, "Dungeon " + nr + " nicht geschafft");
assert.equal(sieg(2, 1600, 54), false, "Gegenprobe: mit den alten Werten war Dungeon 2 zu schwer");
assert.equal(sieg(3, 1000, 48), false, "Gegenprobe: mit den alten Werten war Dungeon 3 zu schwer");
console.log("ok balancing-z3-28-12");

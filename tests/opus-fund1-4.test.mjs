// Opus-Prüfung 24.12.: Mining wächst nicht mit dem Zeitalter; offline zählt jeder Gegner einmal.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { farmSystem } from "../js/farm.js";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const farm = (za) => farmSystem({
  daten: () => ({ farm: json("farm").farm }), seite: () => ({ farm: { rechner: { laptop: 2 }, teile: {} } }),
  zeitalterNummer: () => za, tech: () => 0, btcVerteilt: () => 0, maxBtc: () => 21e6,
}).btcProStunde();
assert.equal(farm(12), farm(1));

const einst = json("einstellungen"), gegner = json("gegner");
let siege = 0;
const seite = { kampf: { stufe: 90, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
const k = kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1e12, maxLeben: () => 1e18, schlagZeit: () => 1,
  einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
  kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
  gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }),
  ereignis: (art) => art === "sieg" && siege++,
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
for (let i = 0; i < 20000; i++) k.schritt(0.1);
const r = seite.kampf.raten, je = r.kopf * 2000 / siege;
assert.ok(siege > 100 && je > 0.6 && je < 1.6, "kopf " + r.kopf + ", echt " + siege / 2000);
console.log("ok: je Sekunde " + r.kopf.toFixed(3) + " gemessen, " + (siege / 2000).toFixed(3) + " echt");
assert.ok(einst.kampf.wellen.beuteJeLevel > 0, "Schätzung für alte Stände braucht diesen Wert");

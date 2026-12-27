// Balancing-Paket vom 27.12.2026, Teil B: Turm-Geld, Strom beim Mining, Combos.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { farmSystem } from "../js/farm.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");

// Turm: ein Stockwerk zahlt ähnlich viel wie ein normales Level derselben Stufe, der Wächter doppelt
const seite = { kampf: { stufe: 26, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
const k = kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1, maxLeben: () => 1e30, schlagZeit: () => 1,
  einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
  kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 0, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
  gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
const beute = () => k.zustand(true).gegner.reduce((s, g) => s + g.beute, 0);
k.neuStarten();
const level = beute();
k.kosmos(true);
const turm = beute();
assert.ok(turm > 0.5 * level && turm < 2 * level, "Turm " + turm + " gegen Level " + level);

// Mining: halber Vorrat = halber Strom
let btc = 0;
const s = { farm: { rechner: { [json("farm").farm.rechner[0].id]: 1 }, teile: {}, strom: 0 }, btc: { menge: 0 } };
const f = farmSystem({ daten: () => json("farm"), seite: () => s, zeitalterNummer: () => 12, tech: () => 0, btcVerteilt: () => btc, maxBtc: () => 21e6 });
const voll = f.stromProStunde();
btc = 10.5e6;
assert.ok(voll > 0 && Math.abs(f.stromProStunde() / voll - 0.5) < 1e-9);

// Combos: jede bewertet, genau eine für die Abwehr
const fusion = json("faehigkeiten").fusion;
assert.ok(fusion.every((c) => c.wertung > 0));
assert.deepEqual(fusion.filter((c) => c.abwehr).map((c) => c.name), ["Schutzschirm-Rakete"]);
assert.equal(fusion.toSorted((a, b) => b.wertung - a.wertung)[0].name, "Zielsucher-Rakete");
console.log("ok");

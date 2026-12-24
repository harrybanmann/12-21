// Überladung muss im echten Kampf doppelt so viele Schüsse bringen, auch mit Magazin und Nachladen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
const schuesse = (heiss) => {
  let n = 0;
  const seite = { kampf: { stufe: 5, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 0.001, maxLeben: () => 1e12, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, heiss: () => heiss, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 10, nachladen: 3, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  for (let i = 0; i < 1200; i++) (k.schritt(0.05), (n += k.zustand().effekte.filter((e) => e.art === "schlag" || e.art === "schuss").length));
  return n;
};
const kalt = schuesse(1), heiss = schuesse(2);
assert.ok(kalt > 10 && heiss / kalt > 1.7 && heiss / kalt < 2.2, "kalt " + kalt + ", heiß " + heiss);
console.log("ok: kalt " + kalt + ", heiß " + heiss);

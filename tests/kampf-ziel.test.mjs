// Ziel-Drohne im Kampf: bei Zielwahl 4 wird der stärkste Gegner in Reichweite markiert und härter getroffen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { zielSystem, zielPruefen } from "../js/zieldrohne.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
const lauf = (stufen) => {
  const seite = { kampf: { stufe: 10, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const st = { evo: 1, lv: Array(12).fill(0), alt: zielPruefen(stufen) }, zd = zielSystem({ stand: () => st, hoechstes: () => 12, kosten: () => 1, bezahlen: () => true });
  let siege = 0, markiert = 0, falsch = 0, schritte = 0;
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 8, maxLeben: () => 1e12, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 0, magazin: 10, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ziel: () => zd,
    ereignis: (art) => art === "sieg" && siege++,
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  while (schritte++ < 6000) {
    k.schritt(0.1);
    const z = k.zustand(true), m = z.marken;
    if (m.length) markiert++;
    for (const i of m) if (!z.gegner[i] || z.gegner[i].leben <= 0) falsch++;
  }
  return { siege, anteil: markiert / 6000, falsch };
};
const ohne = lauf([]), mit = lauf([4, 12, 12]);
assert.equal(ohne.anteil, 0);
assert.equal(mit.falsch, 0);
assert.ok(mit.anteil > 0.2, "markiert nur " + mit.anteil);
assert.ok(mit.siege >= ohne.siege, mit.siege + " < " + ohne.siege);
console.log("ok, markiert", Math.round(mit.anteil * 100) + " %, Siege", ohne.siege, "→", mit.siege);

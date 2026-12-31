// Nachtliste 15: Ereignisse jedes 7. Level, Gräber erst nach 3 s verwundbar, Schild fängt zuerst ab.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
const kampf = (stufe, schaden, halten = false) => {
  const seite = { kampf: { stufe, welle: 1, raten: {}, rate: 0, halten }, traenke: 0, dungeons: {} };
  return kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => 1e12, schlagZeit: () => 0.3,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 0, magazin: 10, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
};
const art = (s) => kampf(s, 1).zustand().ereignis?.art;
assert.deepEqual([art(6), art(7), art(14), art(21), art(49)], [undefined, "horde", "nachschub", "meteor", "horde"]);
assert.equal(art(35), undefined); // Anführer-Level

const k = kampf(13, 1e20), z = k.zustand();
const graeber = z.gegner.find((g) => g.art2 === "graeber"), schild = z.gegner.find((g) => g.art2 === "schild");
assert.ok(graeber && schild && schild.schild === 1);
for (let i = 0; i < 20; i++) k.schritt(0.1);
assert.ok(graeber.leben > 0, "Gräber nach 2 s noch unverwundbar");
for (let i = 0; i < 400; i++) k.schritt(0.1);
assert.ok(graeber.leben <= 0 && schild.leben <= 0);

const m = kampf(21, 0); // Meteorregen trifft auch ohne eigenen Schaden
const vorher = m.zustand().gegner;
for (let i = 0; i < 140; i++) m.schritt(0.1); // der Meteor kommt erst nach der Anfahrt
assert.ok(vorher.filter((g) => !g.art2).every((g) => Math.abs(g.leben / g.maxLeben - 0.7) < 1e-9));
assert.equal(kampf(14, 1, true).zustand().ereignis, null); // „Hier bleiben“: kein Farmen mit +50 %
console.log("ok");

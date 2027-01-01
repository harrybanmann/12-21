// Harry 01.01.: das Leben wird nach einem geschafften Level nicht mehr voll, auch nicht nach dem Neuladen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { neuerStand, alsText, ausText } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const einst = json("einstellungen"), gegner = json("gegner");
const neu = (seite) => kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1, maxLeben: () => 1000, schlagZeit: () => 1, zeitreisen: () => 0,
  einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
  kampfWerte: () => ({ muni: {}, krit: 0, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0 }),
  gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
const seite = { kampf: { stufe: 5, welle: 1, raten: {}, rate: 0, lebenAnteil: 0.4 } };
const k = neu(seite);
assert.equal(k.zustand(true).spielerLeben, 400, "Start mit dem gespeicherten Leben");
k.levelWaehlen(3);
assert.equal(k.zustand(true).spielerLeben, 400, "Level-Wechsel heilt nicht");
k.kosmos(true);
assert.equal(k.zustand(true).spielerLeben, 1000);
k.kosmos(false);
assert.equal(k.zustand(true).spielerLeben, 400, "Turm heilt den normalen Kampf nicht");
const stand = neuerStand("steinzeit");
stand.seiten.gut.kampf.lebenAnteil = 0.4;
assert.equal(ausText(alsText(stand)).stand.seiten.gut.kampf.lebenAnteil, 0.4);
console.log("ok leben");

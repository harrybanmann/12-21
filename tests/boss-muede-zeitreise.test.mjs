// Boss-Müdigkeit nach einer Zeitreise (Balancing-Prüfung 28.12.2026): Die zweite Regel in kampf.boss.muede griff nie,
// weil main.js dem Kampf die Zahl der Zeitreisen nicht mitgab.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { tagNummer } from "../js/forschung.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const json = (n) => JSON.parse(lies("data/" + n + ".json"));
const einst = json("einstellungen"), gegner = json("gegner");

const block = lies("js/main.js").match(/kampf = kampfSystem\(\{[\s\S]*?\n  \}\);/)[0];
assert.match(block, /\n    zeitreisen,/, "main.js gibt dem Kampf die Zeitreisen mit");

// Boss-Leben, wenn derselbe Boss seit `tage` Tagen wartet
const bossLeben = (reisen, tage) => {
  const seite = { kampf: { stufe: 100, welle: 1, raten: {}, rate: 0, bossSeit: tagNummer(Date.now()) - tage }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    zeitreisen: () => reisen,
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1, maxLeben: () => 1e30, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 0, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  k.bossStarten();
  return k.zustand(true).gegner[0].maxLeben;
};
const [erste, zweite] = einst.kampf.boss.muede, voll = bossLeben(0, 0), nah = (a, b, t) => assert.ok(Math.abs(a / b - 1) < 1e-9, t + ": " + a / voll);
assert.ok(voll > 0 && zweite.abTagen < erste.abTagen);
const tage = zweite.abTagen + 3; // noch vor der ersten Regel
nah(bossLeben(0, tage), voll, "ohne Zeitreise ist der Boss nach " + tage + " Tagen noch voll");
nah(bossLeben(1, tage), voll * (1 - 3 * zweite.jeTag), "nach einer Zeitreise ist er 3 Tage müde");
nah(bossLeben(2, 1000), voll * (1 - zweite.hoechstens), "Obergrenze der zweiten Regel");
nah(bossLeben(0, 1000), voll * (1 - erste.hoechstens), "Obergrenze der ersten Regel");
console.log("boss-muede-zeitreise ok");

// Harry 01.01.2027: Nach dem Tod fehlt der Mech 5 Sekunden, erst dann geht der Kampf weiter.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const einst = json("einstellungen"), gegner = json("gegner");
const seite = { kampf: { stufe: 25, welle: 1, raten: {}, rate: 0 } };
let tode = 0;
const k = kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 0, maxLeben: () => 1, schlagZeit: () => 1, zeitreisen: () => 0,
  einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
  kampfWerte: () => ({ muni: {}, krit: 0, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0 }),
  gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (n) => n === "niederlage" && tode++,
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
assert.equal(k.todRest(), 0);
for (let i = 0; i < 5000 && !tode; i++) k.schritt(0.1);
assert.equal(tode, 1);
const ort = k.zustand(true).gegner.map((g) => g.x);
assert.ok(k.todRest() > 4.8 && k.todRest() <= 5);
for (let i = 0; i < 48; i++) k.schritt(0.1);
assert.ok(k.todRest() > 0, "nach 4,8 s noch nicht zurück");
assert.equal(k.zustand(true).spielerLeben, 0);
assert.deepEqual(k.zustand(true).gegner.map((g) => g.x), ort, "der Kampf steht so lange");
for (let i = 0; i < 4; i++) k.schritt(0.1);
assert.equal(k.todRest(), 0);
assert.equal(k.zustand(true).spielerLeben, 1);
assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /kampf\.todRest\(\) > 0 \? 1 : spielTempo\(\)/, "echte Sekunden, auch bei doppeltem Tempo");
// Wrackteile: auch bei wenig Bildern pro Sekunde kommt jedes Teil zur Ruhe (Harry: „wackeln die irgendwie so blöde“)
const buehne = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const auf = buehne.match(/if\(q\.y>b\)\{(const f=.*?)q\.vx\*=/)[1].replace(/if\(f>7\)\{.*?\}/, "if(f>7)beben++;");
const bild = new Function("q", "dt", "b", "let beben=0;q.vy+=2.1*dt;q.y+=q.vy*dt;if(q.y>b){" + auf + "q.am=1}return beben");
for (const fps of [60, 30, 13]) {
  const q = { y: 0, vy: -33 }, dt = (1000 / fps / 70) * 11;
  for (let i = 0; i < 2 * fps; i++) bild(q, dt, 100);
  for (let i = 0; i < fps; i++) { assert.equal(bild(q, dt, 100), 0, "kein Beben mehr bei " + fps); assert.equal(q.y, 100, "liegt still bei " + fps); }
}
console.log("tod-uhr: ok");

// Dungeon: vor jeder der 3 Kammern fährt der Mech, kein Gegner stirbt außer Sicht, Sieg und Verlassen gehen (Harry 26.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner"), l = einst.kampf.lauf;
for (const schaden of [1e9, 1e30]) {
  const siege = [];
  const seite = { kampf: { stufe: 2, welle: 1, raten: {}, rate: 0, halten: true }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => 1e15, schlagZeit: () => 0.2,
    einstellungen: () => einst, lauf: () => l, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 1 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (art, g) => art === "sieg" && siege.push(g.x),
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 1 }),
  });
  k.schritt(0.05);
  let ende;
  const start = () => ((ende = undefined), k.dungeon({ nummer: 2, leben: 1e6, schaden: 1 }, (g) => (ende = g)));
  start();
  assert.ok(k.zustand(true).gegner.every((g) => g.bild === 2), "Gegner aus der Welt des Dungeons");
  siege.length = 0;
  const faehrt = new Set();
  let sekunden = 0;
  for (; sekunden < 120 && ende === undefined; sekunden += 0.05) {
    const d = k.imDungeon();
    k.schritt(0.05);
    if (d && k.imDungeon()?.kammer === d.kammer && k.zustand(true).heldLaeuft) faehrt.add(d.kammer);
    if (k.imDungeon()?.waechter && k.imDungeon().faehrt) assert.equal(k.zustand(true).gegner[0].leben, k.zustand(true).gegner[0].maxLeben, "Wächter getroffen, bevor er da ist");
  }
  assert.equal(ende, true);
  // Auch ein langer Takt hält genau dann an, wenn der Mech vor dem Wächter steht: unverletzt, für seinen Auftritt (main.js)
  start();
  for (let i = 0; i < 400 && !(k.imDungeon().waechter && !k.imDungeon().faehrt); i++) k.schritt(1);
  assert.equal(k.zustand(true).gegner[0].leben, k.zustand(true).gegner[0].maxLeben);
  assert.equal(k.zustand(true).heldLaeuft, false);
  k.dungeonVerlassen();
  assert.deepEqual([...faehrt], [1, 2, 3], "Fahrt vor jeder Kammer");
  assert.ok(sekunden > 3 * l.dungeonFahrtSekunden * 0.6, "zu schnell: " + sekunden);
  assert.ok(siege.length >= 6 && siege.every((x) => x <= 1.1), "Gegner stirbt außer Sicht: " + siege);
  start();
  k.schritt(0.05);
  k.dungeonVerlassen();
  assert.equal(ende, null);
  assert.equal(k.imDungeon(), null);
  k.schritt(0.05);
  assert.ok(k.zustand(true).gegner.length > 0);
}
console.log("ok");

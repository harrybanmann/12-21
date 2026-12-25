// Aufruf: node tests/level-134.test.mjs — glatte Level, Elite, Boss mit 30 Sekunden, Rückfall (Q42 bis Q44, Q55).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
function kampf(stufe, schaden, leben = 1e30) {
  const e = [], seite = { kampf: { stufe, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => leben, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis: (t) => e.push(["text", t]), tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (art, g) => e.push([art, g]),
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  return { k, e, seite };
}
for (let s = 1; s <= 99; s++) {
  const g = kampf(s, 0).k.zustand().gegner, el = g.filter((x) => x.typ === "elite").length;
  assert.equal(el, s % 10 === 0 ? 5 : s % 5 === 0 ? Math.ceil(s / 10) : 0, "Elite " + s);
  const horde = s % 7 === 0 && s % 5 !== 0 && (s / 7 - 1) % 3 === 0 ? 2 : 1; // Nachtliste 15b
  assert.ok(g.length >= 3 && g.length <= (el > 6 ? 10 : 6 * horde), "Anzahl " + s + ": " + g.length);
}
// Tod: zurück zum letzten 10er-Level.
for (const [von, nach] of [[47, 40], [40, 30], [10, 1], [9, 1]]) {
  const { k, seite } = kampf(von, 0, 0.001);
  for (let i = 0; i < 100 && seite.kampf.stufe === von; i++) k.schritt(0.1);
  assert.equal(seite.kampf.stufe, nach);
}
{
  // Nach Level 99 kommt der Boss von selbst; nach 30 Sekunden geht es auf 99 zurück, danach nur per Knopf.
  const { k, e, seite } = kampf(99, 1e20);
  while (!k.istBoss()) k.schritt(0.1);
  assert.equal(seite.kampf.stufe, 100);
}
{
  const { k, e, seite } = kampf(99, 0);
  k.bossStarten();
  let zeit = 0;
  while (k.istBoss()) k.schritt(0.1), (zeit += 0.1);
  assert.ok(Math.abs(zeit - 30) < 0.3, "Zeit " + zeit);
  assert.ok(e.some((x) => x[1] === "Wut-Angriff!"));
  assert.ok(e.some((x) => x[0] === "bossNiederlage" && x[1].zeitUm));
  assert.equal(seite.kampf.stufe, 99);
  assert.equal(k.zustand().bossWartet, true);
}
{
  // „Hier bleiben“ hält das Level und zeigt es an; ausgeschaltet geht es weiter.
  const { k, seite } = kampf(1, 1e20);
  seite.kampf.halten = true;
  for (let i = 0; i < 300; i++) k.schritt(0.1);
  assert.equal(seite.kampf.stufe, 1);
  assert.equal(k.zustand().haelt, true);
  seite.kampf.halten = false;
  for (let i = 0; i < 300; i++) k.schritt(0.1);
  assert.ok(seite.kampf.stufe > 1);
  assert.equal(k.zustand().haelt, false);
}
console.log("ok");

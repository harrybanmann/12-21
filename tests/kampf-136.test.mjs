// Aufruf: node tests/kampf-136.test.mjs — ein Gegner nach dem anderen, Farmen auf gewähltem Level (TASK-202 Teil 1).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
function kampf(stufe, schaden, werte = {}) {
  const seite = { kampf: { stufe, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => 1e30, schlagZeit: () => 0.5,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: { stoss: 0.2 }, mehrfach: 1, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0, ...werte }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  return { k, seite };
}
{
  // Auch mit Rückstoß und Zusatz-Schüssen ist nie mehr als ein lebender Gegner angeschlagen.
  const { k } = kampf(50, 1);
  const g = k.zustand().gegner;
  for (const x of g) x.leben = x.maxLeben = 40;
  for (let i = 0; i < 4000 && g.filter((x) => x.leben > 0).length > 1; i++) {
    k.schritt(0.1);
    const an = g.filter((x) => x.leben > 0 && x.leben < x.maxLeben);
    assert.ok(an.length <= 1, "angeschlagen: " + an.length);
    if (an.length && k.zustand(true).gegner === g) assert.equal(k.zustand(true).ziel, an[0]);
  }
  assert.equal(g.filter((x) => x.leben > 0).length, 1);
}
{
  // Farmen: das gewählte Level bleibt, das höchste ist gemerkt, ohne „hier bleiben“ geht es weiter.
  const { k, seite } = kampf(50, 1e25);
  assert.ok(k.levelWaehlen(20));
  seite.kampf.halten = true;
  for (let i = 0; i < 600; i++) k.schritt(0.1);
  assert.equal(seite.kampf.stufe, 20);
  assert.ok(seite.kampf.rate > 0);
  assert.equal(k.weit(), 50);
  k.levelWaehlen(80);
  assert.equal(seite.kampf.stufe, 50);
  k.levelWaehlen(-5);
  assert.equal(seite.kampf.stufe, 1);
  seite.kampf.halten = false;
  for (let i = 0; i < 300; i++) k.schritt(0.1);
  assert.ok(seite.kampf.stufe > 1);
  seite.kampf.bossWartet = true;
  k.levelWaehlen(99);
  assert.equal(k.zustand().bossWartet, true);
}
console.log("ok");

// Aufruf: node tests/tester-lauf-8.test.mjs — Funde 1, 3 und 5 aus Tester-Lauf 8 (27.12.2026)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { bauplanSystem, bauplaenePruefen } from "../js/bauplaene.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const daten = JSON.parse(readFileSync(new URL("../data/einstellungen.json", import.meta.url), "utf8")).bauplaene;
// Harry 30.12.: im Spiel gibt es nach der Grenze kein Geld mehr; die Geld-Stufe selbst wird hier weiter geprüft
assert.equal(daten.dungeonGeldJeTag, 0);
daten.dungeonGeldJeTag = 48;

// Alles gefunden: Geld kommt als „doppelt“ an, nach dem Tageslimit und bei ausgeschalteter Quelle ohne das Wort
function sieg(d, anzahl) {
  const stand = bauplaenePruefen(undefined, {}, { stufen: [] }, 0);
  const s = bauplanSystem({ stand: () => stand, daten: () => d, baum: () => 99, zeitalter: () => 3, geldJeMinute: () => 10, geldGeben() {}, skills: { suche: () => [] }, zufall: () => 0.99 });
  let r;
  for (let i = 0; i < anzahl; i++) r = s.dungeon(1, 5);
  return r;
}
assert.ok(sieg(daten, 1).geld > 0 && sieg(daten, 1).doppelt);
assert.ok(sieg(daten, daten.dungeonJeTag + 1).geld > 0 && !sieg(daten, daten.dungeonJeTag + 1).doppelt);
assert.ok(!sieg({ ...daten, quellen: { ...daten.quellen, dungeon: false } }, 1).doppelt);
// Nur „läuft“ (1) übersteht das Laden. Alte Hinweis-Nummern (2, 3, 5) heißen: schon weiter, also kein Einstieg
for (const [vorher, nachher] of [[1, 1], [5, 4], [2, 4], [4, 4], [undefined, 4]]) {
  const stand = neuerStand("steinzeit");
  stand.gemeinsam.einfuehrung = vorher;
  assert.equal((pruefen(stand) || stand).gemeinsam.einfuehrung, nachher);
}
// Fund 1: Nach einer Boss-Niederlage heißt es „noch zu schwach“, bis die Stärke reicht; der Sieg räumt es auf
{
  const lies = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
  const einst = lies("einstellungen"), gegner = lies("gegner").steinzeit;
  let schaden = 1e-6, leben = 1e30;
  const seite = { kampf: { stufe: 99, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner, schaden: () => schaden, maxLeben: () => leben, bossKraft: () => schaden, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  const boss = () => { k.bossStarten(); for (let i = 0; i < 600 && k.istBoss(); i++) k.schritt(0.1); };
  assert.equal(k.zustand(true).bossSchwach, false);
  boss();
  assert.ok(k.zustand(true).bossWartet && k.zustand(true).bossSchwach);
  const stand = neuerStand("steinzeit");
  Object.assign(stand.seiten?.gut?.kampf ?? stand.gut.kampf, seite.kampf);
  const danach = pruefen(stand) || stand;
  assert.equal((danach.seiten?.gut ?? danach.gut).kampf.bossKraft, seite.kampf.bossKraft);
  leben = 1e40; // Zeit um: mehr Leben allein hilft nicht
  assert.equal(k.zustand(true).bossSchwach, true);
  schaden = seite.kampf.bossKraft;
  assert.equal(k.zustand(true).bossSchwach, false);
  schaden = 1e20;
  boss();
  assert.equal(seite.kampf.bossKraft, undefined);
  // Die Schätzung stimmt ungefähr: mit reichlich Reserve ist der Boss besiegt, egal wie wenig Leben der Mech hat
  schaden = 30;
  leben = 20;
  boss();
  assert.ok(k.zustand(true).bossSchwach);
  schaden = seite.kampf.bossKraft * 1.65;
  assert.equal(k.zustand(true).bossSchwach, false);
  boss();
  assert.equal(seite.kampf.bossKraft, undefined, "stark genug und trotzdem verloren");
}
console.log("tester-lauf-8 ok");

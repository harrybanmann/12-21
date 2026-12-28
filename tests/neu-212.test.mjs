// Aufruf: node tests/neu-212.test.mjs — NEW-Funktionen: abschaltbar, Ziele und Boss-Bericht stimmen.
import assert from "node:assert/strict";
const lager = {};
globalThis.localStorage = { getItem: (k) => lager[k] ?? null, setItem: (k, v) => (lager[k] = String(v)) };
const { bossRat, fehlHinweis, neuAn, neuSchalten, ziele, medaille, medailleMerken, satz, satzMerken, kartenPruefen, kartenOffen } = await import("../js/neu.js");

assert.ok(neuAn("boss"));
neuSchalten("boss", false);
assert.ok(!neuAn("boss") && neuAn("ziel"));
neuSchalten("boss", true);
assert.ok(neuAn("boss"));
assert.deepEqual(ziele(0, 0), []);
assert.equal(ziele(2, 1, true)[0].text, "Tages-Truhe bereit"); // die Truhe geht vor
assert.deepEqual(ziele(2, 1).map((z) => z.fenster), ["mech-fenster", "tech-fenster"]);
// Schutzschild oder Ziel-Drohne zu haben, aber nicht gekauft: Ziel-Zeile, Niederlage-Fenster, Vater
assert.deepEqual(ziele(2, 1, true, { schild: 1, ziel: true }).map((z) => z.text), ["Tages-Truhe bereit", "Schutzschild fehlt noch", "Ziel-Drohne ist noch aus", "2 Mech-Ausbauten bezahlbar", "1 Tech-Knoten bezahlbar"]);
assert.deepEqual(ziele(0, 0, false, { schild: 2 }).map((z) => [z.text, z.fenster, z.reiter]), [["Schutzschild bezahlbar", "mech-fenster", 6]]);
assert.equal(ziele(0, 0, false, { ziel: true })[0].reiter, 5);
assert.deepEqual(ziele(1, 0, false, { schild: 0, ziel: false }).map((z) => z.text), ["1 Mech-Ausbau bezahlbar"]);
assert.equal(fehlHinweis({ schild: 0, ziel: false }), null);
assert.equal(fehlHinweis(), null);
{
  const nurSchild = fehlHinweis({ schild: 1, ziel: false }, "schaden"), nurDrohne = fehlHinweis({ schild: 0, ziel: true }, "leben");
  assert.match(nurSchild.text, /^Dir fehlt noch der Schutzschild\./);
  assert.deepEqual(nurSchild.wege.map((w) => [w.text, w.reiter]), [["Zum Schutzschild ›", 6]]);
  assert.equal(nurSchild.kurz, "Dir fehlt noch der Schutzschild.");
  assert.equal(nurSchild.vater.reiter, 6);
  assert.match(nurDrohne.text, /^Deine Ziel-Drohne ist noch aus\./);
  assert.deepEqual(nurDrohne.wege.map((w) => [w.text, w.reiter]), [["Zur Ziel-Drohne ›", 5]]);
  assert.equal(nurDrohne.vater.reiter, 5);
  // beides fehlt: bei zu wenig Leben der Schild zuerst, bei zu wenig Schaden die Drohne. Der Vater nennt nur den Schild.
  assert.deepEqual(fehlHinweis({ schild: 2, ziel: true }, "leben").wege.map((w) => w.reiter), [6, 5]);
  assert.deepEqual(fehlHinweis({ schild: 1, ziel: true }, "schaden").wege.map((w) => w.reiter), [5, 6]);
  assert.match(fehlHinweis({ schild: 1, ziel: true }, "schaden").vater.text, /^Ohne Schutzschild/);
}
assert.match(bossRat({ leben: 25, maxLeben: 100, zeitUm: true }), /Schaden: Du brauchst mindestens 1,4-mal/);
assert.match(bossRat({ leben: 1, maxLeben: 1000 }), /Dir fehlte Leben/);
assert.match(bossRat({ leben: 60, maxLeben: 100, dauer: 20 }), /Dir fehlte Schaden/); // 20 s für 40 %: auch mit mehr Leben wäre die Zeit um
assert.match(bossRat({ leben: 30, maxLeben: 100, dauer: 10, begrenzt: true }), /Dir fehlte Schaden/); // Treffer-Grenze griff: mehr Leben hilft nicht
assert.deepEqual([medaille(5, 30), medaille(15, 30), medaille(29, 30)], [3, 2, 1]);
medailleMerken(2, 25, 30); medailleMerken(2, 8, 30); medailleMerken(2, 28, 30);
assert.equal(JSON.parse(lager["the-game-medaillen"])[2], 3);
assert.equal(satz(1), null);
satzMerken(1, [0, 12]);
assert.deepEqual(satz(1), [0, 12]);
lager["the-game-saetze"] = "kaputt";
assert.equal(satz(1), null);
kartenPruefen(5); // erster Start: nur merken, keine alten Karten
assert.ok(!kartenOffen());
assert.equal(JSON.parse(lager["the-game-karten"]).bis, 5);
kartenPruefen(3); // Zeitreise zurück: schon gesehen
assert.ok(!kartenOffen());

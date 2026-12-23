// Aufruf: node tests/forschung.test.mjs
import assert from "node:assert/strict";
import { forschungSystem, forschungPruefen, neueForschung, KNOTEN } from "../js/forschung.js";
import { neuerStand, pruefen } from "../js/speicher.js";

// Alter Spielstand: neues Fach entsteht, alter Baum bleibt samt laufender Forschung, zweimal Laden ändert nichts.
const alt = neuerStand("z01");
delete alt.gemeinsam.forschung;
alt.gemeinsam.tech = { punkte: 77, stufen: { "handel-2-2": 3, "kampf-1-1": 5 }, laeuft: { kampf: { knoten: "kampf-1-2", bis: 5 } } };
const vorher = structuredClone(alt.gemeinsam.tech);
assert.equal(pruefen(alt), null);
assert.deepEqual(alt.gemeinsam.tech, vorher);
assert.deepEqual(alt.gemeinsam.forschung, neueForschung());

const fo = forschungSystem({ stand: () => alt.gemeinsam.forschung, hatPlan: () => true });
const mittag = new Date(2026, 11, 22, 12).getTime(), tag = 86400000;
assert.equal(fo.schritt(mittag, 3), 2);
assert.equal(fo.schritt(mittag + 3600e3, 1), 0);
assert.equal(fo.schritt(mittag - 5 * tag, 1), 0); // Uhr zurück
assert.equal(fo.schritt(new Date(2026, 11, 23, 0, 0, 1).getTime(), 1), 2); // Mitternacht
assert.equal(fo.schritt(mittag + 3 * tag, 1), 4);
assert.ok(fo.offen(2) && !fo.offen(3)); // Zeitalter 3 bleibt nach der Zeitreise offen

assert.equal(fo.forschen(0, 1, 1), 0); // Nachbar noch unsichtbar
assert.equal(fo.forschen(3, 0, 1), 0); // Zeitalter gesperrt
assert.equal(fo.forschen(0, 0, Infinity), 8);
assert.equal(fo.punkte(), 0);
assert.equal(fo.forschen(0, 1, 12), 0);
fo.geben(100);
assert.equal(fo.forschen(0, 0, 12), 4); // nie über 12
assert.ok(Math.abs(fo.wert("schaden") - 0.24) < 1e-9);
assert.equal(fo.wert("gibtsnicht"), 0);

const geladen = JSON.parse(JSON.stringify(alt));
assert.equal(pruefen(geladen), null);
assert.deepEqual(geladen.gemeinsam.forschung, alt.gemeinsam.forschung);
assert.deepEqual(forschungPruefen({ punkte: -3, za: 99, stufen: [[50, "x"]] }).stufen[0].slice(0, 2), [12, 0]);

// Gesperrter Bunker: nichts kaufbar, alte Punkte kommen genau einmal zurück.
const bunker = KNOTEN.findIndex((k) => k.ohne), zeile = Array(12).fill(12);
const zurueck = forschungPruefen({ punkte: 1, za: 1, stufen: [zeile] });
assert.deepEqual([zurueck.punkte, zurueck.stufen[0][bunker], forschungPruefen(zurueck).punkte], [13, 0, 13]);
assert.equal(forschungSystem({ stand: () => zurueck, hatPlan: () => true }).kaufbar(0, bunker, 1), 0);

// FRAGE-148: 1 Punkt je 10 Level, 5 je Boss, jede Marke nur einmal je Durchlauf.
const lauf = { ...neueForschung() }, fl = forschungSystem({ stand: () => lauf, hatPlan: () => true });
assert.equal(fl.fortschritt(1, 9), 0);
assert.equal(fl.fortschritt(1, 10), 1);
assert.equal(fl.fortschritt(1, 10), 0);
assert.equal(fl.fortschritt(1, 42), 3); // übersprungene Marken zählen mit
assert.equal(fl.fortschritt(1, 1), 0); // zurückgefallen
assert.equal(fl.fortschritt(1, 42), 0);
assert.equal(fl.fortschritt(2, 1), 11); // Rest von Zeitalter 1 plus Boss
assert.deepEqual(forschungPruefen(JSON.parse(JSON.stringify(lauf))), lauf); // neu laden
assert.equal(fl.fortschritt(12, 100), 15 * 10 + 10);
assert.equal(fl.fortschritt(12, 100, true), 5);
assert.equal(fl.fortschritt(12, 100, true), 0); // Boss wiederholt
assert.equal(lauf.punkte, 180);
assert.deepEqual(fl.reise(), { punkte: 132, exp: 416, voll: true });
fl.neueReise();
assert.equal(lauf.punkte, 180); // Punkte bleiben
assert.equal(fl.fortschritt(1, 10), 1);
// FRAGE-149: früh und oft reisen bringt zusammen nie mehr als der Fortschritt selbst.
let perma = 0;
for (let i = 0; i < 20; i++) { perma += fl.reise().punkte; fl.neueReise(); assert.equal(fl.fortschritt(1, 10), 0); }
assert.deepEqual([perma, lauf.punkte], [1, 181]);
assert.equal(fl.fortschritt(12, 100, true), 179);
assert.equal(perma + fl.reise().punkte, 132);
assert.deepEqual(forschungPruefen(JSON.parse(JSON.stringify(lauf))), lauf);
assert.equal(forschungPruefen({ punkte: 7 }).marke, 0); // alter Spielstand

// Jeder Knoten ist von Angriff aus erreichbar.
const erreicht = new Set([0]);
for (let i = 0; i < 12; i++) KNOTEN.forEach((k, n) => k.vor.some((v) => erreicht.has(v)) && erreicht.add(n));
assert.equal(erreicht.size, 12);
console.log("ok");

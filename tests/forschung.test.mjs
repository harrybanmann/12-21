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

let geld = 0;
const kasse = { kosten: (z) => 10 ** z, guthaben: () => geld, bezahlen: (n) => geld >= n && ((geld -= n), true) };
const fo = forschungSystem({ stand: () => alt.gemeinsam.forschung, hatPlan: () => true, ...kasse });
fo.schritt(3);
fo.schritt(1); // Zeitalter 3 bleibt nach der Zeitreise erreicht
assert.equal(alt.gemeinsam.forschung.za, 3);

// Geld levelt, nie über 12, kein Knoten ohne Nachbar
geld = 255.5; // 8 Stufen: 1+2+…+128
assert.equal(fo.forschen(0, 1, 1), 0);
assert.equal(fo.forschen(0, 0, Infinity), 8);
assert.equal(geld, 0.5);
assert.equal(fo.forschen(0, 1, 12), 0);
geld = 1e9;
assert.equal(fo.forschen(0, 0, 12), 4);
assert.ok(Math.abs(fo.wert("schaden") - 0.24) < 1e-9);
assert.equal(fo.wert("gibtsnicht"), 0);

// FRAGE-160: Baum 2 öffnet erst, wenn alle Knoten von Baum 1 auf 12 stehen; spätere Stufen wirken weiter
alt.gemeinsam.forschung.stufen[2][0] = 5;
assert.ok(fo.offen(0) && !fo.offen(1) && !fo.offen(2));
assert.equal(fo.forschen(1, 0, 1), 0);
assert.ok(Math.abs(fo.wert("schaden") - 0.34) < 1e-9);
for (let n = 0; n < 12; n++) KNOTEN.forEach((_, k) => fo.forschen(0, k, 12));
assert.deepEqual([fo.baum(), fo.summe(0), fo.offen(1), fo.offen(2)], [1, 144, true, false]);
// Seit Nachtliste 3 sind schon in Zeitalter 1 alle 12 Felder da
const frueh = forschungSystem({ stand: () => alt.gemeinsam.forschung, hatPlan: () => true, hoechstes: () => 1, ...kasse });
assert.equal(frueh.summeMax(), 144); // alle 12 Felder, vor der Freischaltung unter anderem Namen
geld = 35;
assert.equal(fo.forschen(1, 0, 12), 2); // 10, dann 20
assert.equal(geld, 5);

const geladen = JSON.parse(JSON.stringify(alt));
assert.equal(pruefen(geladen), null);
assert.deepEqual(geladen.gemeinsam.forschung, alt.gemeinsam.forschung);
assert.deepEqual(forschungPruefen({ punkte: -3, za: 99, stufen: [[50, "x"]] }).stufen[0].slice(0, 2), [12, 0]);

// Stand von vor dem Bunker (ohne „frei“): ein fertiger Baum bleibt offen, obwohl der Bunker-Knoten leer ist.
const ohneBunker = Array(12).fill(12); ohneBunker[8] = 0;
const altStand = forschungPruefen({ za: 2, stufen: [ohneBunker] });
assert.equal(altStand.frei, 1);
assert.equal(forschungSystem({ stand: () => altStand, hatPlan: () => true, ...kasse }).baum(), 1);

// Marken: 10 je Zeitalter und der Boss, jede zählt nur einmal je Durchlauf.
const lauf = neueForschung(), fl = forschungSystem({ stand: () => lauf, hatPlan: () => true, ...kasse });
const marke = (...x) => (fl.fortschritt(...x), lauf.marke);
assert.deepEqual([marke(1, 9), marke(1, 10), marke(1, 42), marke(1, 1), marke(2, 1), marke(12, 100), marke(12, 100, true)], [0, 1, 4, 4, 11, 131, 132]);
assert.deepEqual(forschungPruefen(JSON.parse(JSON.stringify(lauf))), lauf); // neu laden
assert.deepEqual(fl.reise(), { punkte: 26, exp: 416, voll: true });
fl.neueReise();
assert.equal(marke(1, 10), 1);
// FRAGE-149: früh und oft reisen bringt zusammen nie mehr als der Fortschritt selbst.
let perma = 0;
for (let i = 0; i < 20; i++) { perma += fl.reise().punkte; fl.neueReise(); assert.equal(marke(1, 10), 1); }
assert.equal(perma, 0); // Punkte gibt es erst je Zeitalter-Boss
fl.fortschritt(12, 100, true);
assert.equal(perma + fl.reise().punkte, 26);
assert.equal(forschungPruefen({ punkte: 7 }).marke, 0); // alter Spielstand

// Jeder Knoten ist von Angriff aus erreichbar.
// Hervorgehoben wird nur ein erlaubter, unfertiger Knoten, und zwar der billigste
assert.equal(fo.naechster(0), -1); // Baum 1 fertig
assert.equal(fo.naechster(2), -1); // noch zu
assert.notEqual(fo.naechster(1), 0); // Knoten 0 steht auf 2, sein Nachbar auf 0 ist billiger
assert.ok(fo.erreichbar(1, fo.naechster(1)));
const erreicht = new Set([0]);
for (let i = 0; i < 12; i++) KNOTEN.forEach((k, n) => k.vor.some((v) => erreicht.has(v)) && erreicht.add(n));
assert.equal(erreicht.size, 12);
console.log("ok");

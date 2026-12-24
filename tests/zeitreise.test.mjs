// Aufruf: node tests/zeitreise.test.mjs — Zeitreise ohne Verlust (Q40), Zeitreise-Level (Q32).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zurueckAufAnfang } from "../js/geld.js";
import { permaSystem, reiseExp } from "../js/perma.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const za = json("zeitalter").zeitalter || json("zeitalter"), w1 = za[0].waehrung.id, w12 = za[11].waehrung.id;

const st = neuerStand(za[0].id), s = st.seiten.gut;
Object.assign(s, { zeitalter: za[11].id, waehrungen: { [w1]: 5, [w12]: 7e12 }, level: 155, xp: 9, traenke: 0, gesamtVerdient: 3, endbossBesiegt: true, kosmos: { welle: 8 } });
Object.assign(s.upgrades, { keule: 120, raub: 70 });
Object.assign(s.haushalt, { schulden: 40, firma: 12 });
s.kampf = { index: 3, rate: 50, raten: { normal: 1 }, stufe: 100, welle: 4 };
s.btc.menge = 0.5;
s.faehigkeiten = { punkte: 99, sammlung: [{ id: "a", level: 3, sterne: 1, kopien: 2, q: 1 }], ausgeruestet: ["a@1"] };
s.trading.positionen = [{ wert: "x", richtung: "long", einsatz: 100, einstieg: 10, seit: 1 }];
s.farm = { rechner: { r: 2 }, teile: { regale: 1 }, strom: 1, letzter: 5 };
const vor = structuredClone(st);
zurueckAufAnfang(s, w12, za[0]);
assert.deepEqual([s.zeitalter, s.kampf.stufe, s.kampf.welle], [za[0].id, 1, 1]);
assert.deepEqual(s.waehrungen, { [w1]: 7e12 + 5, [w12]: 0 }); // Geld behält seinen Betrag
// Sonst ist nichts anders.
for (const x of [s, vor.seiten.gut]) for (const k of ["zeitalter", "kampf", "waehrungen"]) delete x[k];
assert.deepEqual(st, vor);

// Zweite Reise aus Zeitalter 1: Geld bleibt auch dann.
const z1 = { zeitalter: za[0].id, waehrungen: { [w1]: 10 } };
zurueckAufAnfang(z1, w1, za[0]);
assert.equal(z1.waehrungen[w1], 10);

const pst = { punkte: 0, stufen: {}, baum: [], neustarts: 0 }, p = permaSystem({ daten: () => json("perma"), permaStand: () => pst });
assert.equal(p.ertrag(), 1);
assert.equal(reiseExp(132), 416);
assert.equal(p.levelNach(416), 3);
p.gutschreiben(130, { exp: 416, voll: true });
assert.equal(p.durchlaeufe(), 1);
p.gutschreiben(0, { exp: 0, voll: false }); // früh gereist: nichts gewonnen, Gegner nicht stärker
assert.equal(p.durchlaeufe(), 1);
pst.neustarts = 1;
assert.deepEqual([p.reiseLevel(), p.neustarts(), p.punkte(), +p.ertrag().toFixed(2)], [3, 1, 130, 1.36]);
pst.exp = 1e9;
assert.equal(p.reiseLevel(), 100);

// Alter Stand mit 2 Reisen bekommt die EXP dafür, genau einmal.
const alt = neuerStand(za[0].id);
alt.gemeinsam.perma = { punkte: 4, stufen: {}, neustarts: 2 };
pruefen(alt);
pruefen(alt);
assert.equal(alt.gemeinsam.perma.exp, 832);
console.log("ok");

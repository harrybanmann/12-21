// Aufruf: node tests/durchlauf-210.test.mjs — Zeitalter 1 bis 12: jeder Tech-Baum wird voll, verdeckte Knoten tauchen auf, Baupläne reichen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KNOTEN, forschungSystem, neueForschung, forschungPruefen } from "../js/forschung.js";
import { bauplanSystem, neueBauplaene, MECH_PLAENE } from "../js/bauplaene.js";

const daten = JSON.parse(readFileSync(new URL("../data/einstellungen.json", import.meta.url)));
function spiel() {
  let za = 1;
  const f = neueForschung(), b = neueBauplaene();
  const forschung = forschungSystem({ stand: () => f, hoechstes: () => za, hatPlan: (z, k) => bp.hatTech(z, k), kosten: () => 1, guthaben: () => 1e9, bezahlen: () => true });
  const bp = bauplanSystem({ stand: () => b, daten: () => daten.bauplaene, baum: () => forschung.baum(), zeitalter: () => za, skills: { suche: () => [] }, geldJeMinute: () => 1, geldGeben: () => {} });
  return { f, forschung, bp, setze: (n) => ((za = n), forschung.schritt(n)) };
}
// Kaufen und suchen, bis sich nichts mehr tut; gibt die Zahl der Funde zurück
function spielen({ forschung, bp }) {
  let funde = 0;
  for (let ruhe = 0; ruhe < 50 && funde < 5000; ) {
    let gekauft = 0;
    const z = forschung.baum();
    for (let i = 0; i <= Math.min(11, z); i++) KNOTEN.forEach((_, k) => (gekauft += forschung.forschen(i, k, 99)));
    const neu = bp.belohnung(1).neu.length;
    if (neu) funde++;
    ruhe = gekauft || neu ? 0 : ruhe + 1;
  }
  return funde;
}

// Sofort spielen: in Zeitalter n ist Baum n fertig
const a = spiel();
for (let n = 1; n <= 12; n++) {
  a.setze(n);
  spielen(a);
  assert.equal(a.forschung.baum(), n, "Baum " + n + " bleibt stehen");
  for (let z = 0; z < n; z++) KNOTEN.forEach((_, k) => !a.forschung.gesperrt(k) && assert.equal(a.forschung.stufe(z, k), 12, `Z${n}: Baum ${z + 1} Knoten ${k}`));
}
assert.equal(a.bp.tech(), 12 * KNOTEN.filter((k) => !k.ohne).length - a.f.stufen.reduce((s, zeile, z) => s + KNOTEN.filter((k, i) => !k.ohne && !a.bp.hatTech(z, i)).length, 0));

// Nur den neuesten Baum kaufen: die Knoten, die in alten Bäumen nachkommen, halten nichts auf
const d = spiel();
for (let n = 1; n <= 12; n++) {
  d.setze(n);
  for (let ruhe = 0; ruhe < 50; ) {
    const z = d.forschung.baum();
    let g = 0;
    if (z === n - 1) KNOTEN.forEach((_, k) => (g += d.forschung.forschen(z, k, 99)));
    ruhe = g || d.bp.belohnung(1).neu.length ? 0 : ruhe + 1;
  }
  assert.equal(d.forschung.baum(), n, "nur neuester Baum: " + n);
}

// Spät spielen: erst in Zeitalter 12 alles nachholen
const c = spiel();
c.setze(12);
spielen(c);
assert.equal(c.forschung.baum(), 12, "Nachholen bleibt stehen");

// Mech-Baupläne: alle 144 bis zum Ende
const m = spiel();
for (let n = 1; n <= 12; n++) m.bp.mechSchritt(n, 99);
m.bp.mechSchritt(13, 99);
assert.equal(m.bp.mech(), MECH_PLAENE);

// Nach dem Laden (Zeitreise und zweiter Durchlauf) bleibt alles
const g = forschungPruefen(JSON.parse(JSON.stringify(a.f)));
assert.deepEqual(g.stufen, a.f.stufen);
assert.equal(g.frei, a.f.frei);

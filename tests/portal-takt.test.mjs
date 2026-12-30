// Aufruf: node tests/portal-takt.test.mjs — Harry 30.12.2026: Portale öffnen seltener und unregelmäßig.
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

const [von, bis] = einst.kampf.lauf.portalPause;
assert.ok(bis - von >= 5, "schwankt zu wenig");
const { k, seite } = kampf(3, 1e20);
seite.kampf.halten = true;
let alt = k.zustand().gegner[0], t = 0, letzte = 0;
const abst = [];
while (abst.length < 30 && t < 900) {
  k.schritt(0.07);
  t += 0.07;
  const g = k.zustand().gegner[0];
  if (g !== alt) (alt = g), abst.push(t - letzte), (letzte = t);
}
abst.shift();
assert.ok(Math.min(...abst) >= 8.4 + von - 0.5, "zu dicht: " + Math.min(...abst));
assert.ok(Math.max(...abst) - Math.min(...abst) >= (bis - von) / 2, "im Takt");

// Tester 30.12.: Die Ruhe aus der Welt darf nicht in die Höhle mitgehen, sonst „taucht“ der Wächter auf und das Bild schrumpft zu einem Punkt.
for (let i = 0; i < 20; i++) {
  const { k } = kampf(3, 1e20);
  let alt = k.zustand().gegner[0];
  for (let j = 0; j < 600 && k.zustand().gegner[0] === alt; j++) k.schritt(0.05); // eine Welle erledigt: jetzt steht eine Ruhe an
  assert.ok(k.dungeon({ leben: 1e30, schaden: 0, nummer: 1 }, () => {}));
  let t = 0;
  while (t < 2.5 && !k.zustand(true).heldLaeuft) k.schritt(0.05), (t += 0.05);
  assert.ok(t <= 1.2, "Mech steht in der Höhle zu lange: " + t.toFixed(2) + " s");
}
assert.match(readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8"), /if\(f\.hw\)\{cx\.fillStyle[^\n]*if\(A\)cx\.restore\(\);continue\}/);

// Aufruf: node tests/dungeon-213.test.mjs — Dungeon-Kampf: Werte nach alter Formel, Schlüssel kostet nur ein Sieg.
import assert from "node:assert/strict";
const { dungeonSystem } = await import("../js/dungeons.js");
const daten = { stufenFaktor: 1.1, gegner: { lebenFaktor: 2, schadenFaktor: 1 }, meilensteinAlle: 10, meilensteinTeile: 2, schluesselMax: 3 };
const seite = { dungeons: { stufe: {}, schluessel: 0 } }, gratis = { frei: 1 };
const d = dungeonSystem({ daten: () => daten, seite: () => seite, gratis: () => gratis, gegnerBasis: () => ({ leben: 40, schaden: 4 }), teilGlueck: () => 0, spieler: () => ({ schaden: 10, leben: 100 }) });
assert.deepEqual(d.kampfWerte("steinzeit"), { leben: 80, schaden: 4 });
assert.equal(d.schluessel(), 1); // ansehen und verlieren kostet nichts
assert.equal(d.sieg("steinzeit").stufe, 1);
assert.equal(d.schluessel(), 0);
assert.equal(d.stufe("steinzeit"), 2);
assert.equal(d.sieg("steinzeit"), null);

// Balancing 24.12.: Faktoren je Zeitalter; „Auto“ geht ohne Kampf weiter.
{
  const fs = await import("node:fs");
  const d = JSON.parse(fs.readFileSync(new URL("../data/dungeons.json", import.meta.url)));
  const { dungeonSystem } = await import("../js/dungeons.js");
  const seite = { dungeons: { stufe: {}, schluessel: 2 } };
  const sys = dungeonSystem({ daten: () => d, seite: () => seite, gegnerBasis: () => ({ leben: 1, schaden: 1 }), gratis: () => ({ frei: 0 }), teilGlueck: () => 0 });
  const [a, b] = d.sets;
  const x = sys.kampfWerte(a.zeitalter), y = sys.kampfWerte(b.zeitalter);
  if (x.leben !== d.gegner.lebenFaktor * 170 || y.schaden !== d.gegner.schadenFaktor * 54) throw new Error("Faktor je Zeitalter falsch");
  seite.dungeons.stufe[a.zeitalter] = 5;
  if (sys.autoClear(a.zeitalter)?.stufe !== 4) throw new Error("Auto bei alter Stufe geht nicht");
}

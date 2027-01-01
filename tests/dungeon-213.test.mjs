// Aufruf: node tests/dungeon-213.test.mjs — Dungeon-Kampf: Werte nach alter Formel, Schlüssel kostet nur ein Sieg.
import assert from "node:assert/strict";
const { dungeonSystem } = await import("../js/dungeons.js");
const daten = { stufenFaktor: 1.1, gegner: { lebenFaktor: 2, schadenFaktor: 1 }, meilensteinAlle: 10, meilensteinTeile: 2, schluesselMax: 3 };
const seite = { dungeons: { stufe: {}, schluessel: 0 } }, gratis = { frei: 1 };
const d = dungeonSystem({ daten: () => daten, seite: () => seite, gratis: () => gratis, gegnerBasis: () => ({ leben: 40, schaden: 4 }), teilGlueck: () => 0, spieler: () => ({ schaden: 10, leben: 100 }) });
assert.deepEqual(d.kampfWerte("steinzeit"), { leben: 80, schaden: 4 });
assert.equal(d.schluessel(), 1); // ansehen und verlieren kostet nichts
{
  const s = d.sieg("steinzeit");
  assert.deepEqual([s.stufe, s.teile, d.lohn(10)], [1, 3, 5]); // 3 Baupläne je Sieg, alle 10 Stufen mehr (Harry 27.12.2026)
}
assert.equal(d.schluessel(), 0);
assert.equal(d.stufe("steinzeit"), 2);
assert.equal(d.sieg("steinzeit"), null);

// Boni auf Baupläne: Menge mal Bonus, der Rest ist die Chance auf einen mehr (Harry 28.12.2026)
{
  const mit = (mal, plus, wurf) => {
    const s = { dungeons: { stufe: {}, schluessel: 1 } }, echt = Math.random;
    const x = dungeonSystem({ daten: () => daten, seite: () => s, gratis: () => ({ frei: 0 }), teilGlueck: () => plus, bauplanMal: () => mal });
    Math.random = () => wurf;
    try {
      return [x.lohn(1), x.sieg("steinzeit").teile, x.lohn(10)];
    } finally {
      Math.random = echt;
    }
  };
  assert.deepEqual(mit(2, 0, 0), [6, 6, 10]); // +100 %: 6 statt 3, nie einer zu viel
  assert.deepEqual(mit(1.1, 0, 0.29), [3, 4, 5]); // 3,3: 30 % Chance auf den vierten
  assert.deepEqual(mit(1.1, 0, 0.31), [3, 3, 5]);
  assert.deepEqual(mit(1.5, 0.5, 0.99), [5, 5, 8]); // „Chance auf 1 Bauplan mehr“ kommt danach dazu
}

// Balancing 24.12.: Faktoren je Zeitalter; „Auto“ geht ohne Kampf weiter.
{
  const fs = await import("node:fs");
  const d = JSON.parse(fs.readFileSync(new URL("../data/dungeons.json", import.meta.url)));
  const { dungeonSystem } = await import("../js/dungeons.js");
  const seite = { dungeons: { stufe: {}, schluessel: 2 } };
  const sys = dungeonSystem({ daten: () => d, seite: () => seite, gegnerBasis: () => ({ leben: 1, schaden: 1 }), gratis: () => ({ frei: 0 }), teilGlueck: () => 0 });
  const [a, b] = d.sets;
  const x = sys.kampfWerte(a.zeitalter), y = sys.kampfWerte(b.zeitalter);
  if (x.leben !== d.gegner.lebenFaktor * 170 || y.schaden !== d.gegner.schadenFaktor * 15) throw new Error("Faktor je Zeitalter falsch");
  seite.dungeons.stufe[a.zeitalter] = 5;
  if (sys.autoClear(a.zeitalter)?.stufe !== 4) throw new Error("Auto bei alter Stufe geht nicht");
}

// Langzeit 24.12.: Perma r×r, Evo 12 ×30 (Drohne nicht), Drohne ab Stufe 121 ×20.
{
  const { permaSystem, permaBaum } = await import("../js/perma.js");
  const stand = { punkte: 10, baum: permaBaum() };
  stand.baum[0].fill(12);
  const p = permaSystem({ daten: () => ({ max: 12, reiter: 12, knoten: [] }), permaStand: () => stand });
  if (p.preis(11) !== 144 || p.kaufen(1, 0) || stand.punkte !== 6) throw new Error("Perma-Preis falsch");
  const { bauteilSystem, neuerMech } = await import("../js/bauteile.js");
  const b = bauteilSystem({ stand: () => neuerMech(), rabatt: () => 0 });
  if (Math.abs(b.kosten(1, 12) / b.basisKosten(1, 12, 1.6) - 30) > 1e-9 || b.kosten(1, 11) !== b.basisKosten(1, 11, 1.6)) throw new Error("Evo-12-Preis falsch");
  const { drohnenSystem } = await import("../js/drohne.js");
  const preis = (s) => drohnenSystem({ stand: () => ({ evo: Math.floor(s / 12) + 1, lv: Array(12).fill(s % 12) }), daten: () => ({ preisMal: 1 }), kosten: () => 12, plaene: () => 12 }).preis(0);
  if (preis(119) !== 1 || preis(120) !== 20) throw new Error("Drohnen-Preis falsch");
}

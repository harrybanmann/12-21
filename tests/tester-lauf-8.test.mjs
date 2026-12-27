// Aufruf: node tests/tester-lauf-8.test.mjs — Funde 3 und 5 aus Tester-Lauf 8 (27.12.2026)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bauplanSystem, bauplaenePruefen } from "../js/bauplaene.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const daten = JSON.parse(readFileSync(new URL("../data/einstellungen.json", import.meta.url), "utf8")).bauplaene;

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
// Der Energie-Hinweis (Schritt 5) übersteht das Laden, alte fertige Stände bleiben fertig
for (const [vorher, nachher] of [[5, 5], [4, 4], [undefined, 4]]) {
  const stand = neuerStand("steinzeit");
  stand.gemeinsam.einfuehrung = vorher;
  assert.equal((pruefen(stand) || stand).gemeinsam.einfuehrung, nachher);
}
console.log("tester-lauf-8 ok");

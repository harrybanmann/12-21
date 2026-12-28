// Aufruf: node tests/gegenpruefung-28-12.test.mjs — Boss-Karte nur, solange der Boss wartet; Energie steht nach falscher Uhr nicht für immer.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
const hole = (von, bis) => main.slice(main.indexOf(von), main.indexOf(bis, main.indexOf(von)) + bis.length);

{
  const stand = { gemeinsam: { energie: { wert: 5, letzter: 0 } } }, daten = { einstellungen: { energie: { max: 100 } } }, en = stand.gemeinsam.energie;
  const schritt = new Function("stand", "daten", "energieTakt", hole("function energieSchritt", "\n}") + "\nreturn energieSchritt;")(stand, daten, () => 600000);
  const jetzt = 1e12;
  en.letzter = jetzt + 365 * 86400000; // Uhr war ein Jahr vorgestellt
  schritt(jetzt);
  assert.equal(en.wert, 5); // Zurückstellen schenkt nichts
  schritt(jetzt + 101 * 600000);
  assert.equal(en.wert, 6);
}
{
  const passt = (bossWartet, dungeon) => new Function("kampf", hole("const passt = ", ";") + "\nreturn passt();")({ zustand: (nurLesen) => (assert.equal(nurLesen, true), { bossWartet }), imDungeon: () => dungeon });
  assert.equal(passt(true, null), true);
  assert.equal(passt(false, null), false); // neuer Boss-Kampf, Turm, anderes Level oder neuer Spielstand
  assert.equal(passt(true, { nummer: 3 }), false);
  assert.match(main, /setTimeout\(\(\) => passt\(\) && bossZeigen\(/);
}
console.log("ok");

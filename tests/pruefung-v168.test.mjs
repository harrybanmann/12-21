// Prüfung V168 (26.12.2026): kaputte Stände beim Laden, unbekannte Forschung, Test-Modus und Import.
import assert from "node:assert/strict";
import fs from "node:fs";
import { ausText, neuerStand } from "../js/speicher.js";
import { techSystem } from "../js/tech.js";

const kaputt = (f) => {
  const s = neuerStand("steinzeit");
  f(s);
  return ausText(JSON.stringify(s));
};
assert.ok(ausText(JSON.stringify(neuerStand("steinzeit"))).stand);
for (const f of [(s) => (s.gemeinsam = "abc"), (s) => (s.gemeinsam.perma = 7), (s) => (s.seiten.gut.waehrungen = "abc"), (s) => (s.seiten.gut.upgrades = "abc")]) assert.ok(kaputt(f).fehler);
for (const x of ["abc", [1], 7]) assert.deepEqual(kaputt((s) => (s.gemeinsam.einstellungen = x)).stand.gemeinsam.einstellungen, {});

const daten = JSON.parse(fs.readFileSync(new URL("../data/tech.json", import.meta.url)));
const id = daten.aeste[0].id;
const st = { punkte: 0, stufen: {}, laeuft: { gibtsnicht: { knoten: "x-1-1", bis: 1 }, [id]: { knoten: "quatsch", bis: 1 } } };
const tech = techSystem({ daten: () => daten, techStand: () => st, systemOffen: () => true, zeitalterNummer: () => 1 });
assert.deepEqual(tech.schritt(2), []);
assert.deepEqual(st, { punkte: 0, stufen: {}, laeuft: {} });
st.laeuft[id] = { knoten: id + "-1-1", bis: 1 };
assert.equal(tech.schritt(2).length, 1);
assert.equal(st.stufen[id + "-1-1"], 1);

// Import, Sicherung holen und Neuanfang schalten zuerst den Test-Modus aus.
assert.equal(fs.readFileSync(new URL("../js/main.js", import.meta.url), "utf8").match(/if \(testModus\) testSchalten\(false\);/g).length, 4);
console.log("ok");

// Bewegte Story-Karten: Rand immer verdeckt, vorne mehr Tiefe als hinten, jeder Eintrag vollständig.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { LEBEN, RUNDE, TAKT, gegnerWeg, lage, lebendig, mechWeg, portalAuf, rissAuf, schussAn, storyLeben } from "../js/story-leben.js";
const weg = { hinten: 0, riss: 0, mitte: 0, vorne: 0 };
for (const boden of [632, 700, 890])
  for (let t = 0; t < 260; t += 0.1)
    for (const e of Object.keys(weg)) {
      const o = lage(e, t, boden), links = o.ox + o.x - o.ox * o.s, oben = o.oy + o.y - o.oy * o.s;
      assert.ok(links <= 0 && links + 756 * o.s >= 756 && oben <= 0 && oben + 1344 * o.s >= 1344, e + " zeigt den Rand bei " + t);
      weg[e] = Math.max(weg[e], Math.abs(o.x));
    }
assert.ok(weg.hinten < weg.mitte && weg.mitte < weg.vorne);
for (const [name, k] of Object.entries(LEBEN)) {
  assert.equal(k.ebenen[0], "hinten", name);
  for (const f of k.fx) {
    assert.ok(f.e === "gegner" || k.ebenen.includes(f.e), name + ": " + f.art + " liegt auf fehlender Ebene");
    // Nur Schiffe und Gegner des eigenen Zeitalters, nichts verraten; nie in einer Karte ohne „z..“
    if (f.bild) {
      if (name[0] === "z") assert.ok(f.bild.includes("z" + name.slice(1, 3)), name + " zeigt " + f.bild);
      assert.ok(existsSync(new URL("../buehne/" + f.bild, import.meta.url)), f.bild);
    }
    for (const g of f.gegner || []) {
      assert.ok(portalAuf(g.ab) === 1 && portalAuf(g.ab + 2.4) === 1, "Portal ist offen, solange jemand herauskommt");
      assert.ok(gegnerWeg(RUNDE, g.ab).tot > 0.35, "am Ende der Runde ist der Gegner weg");
    }
    if (f.takt) for (let t = 0; t < 20; t += 0.05) { const a = TAKT[f.takt](t, 3); assert.ok(a >= 0 && a <= 1, f.takt); }
  }
  for (const e of k.ebenen) assert.ok(existsSync(new URL(k.ganz ? `../bilder/geschichte/${name}.webp` : `../bilder/geschichte/leben/${name}-${e}.webp`, import.meta.url)), name + "-" + e);
  // Harrys feste Regel: Der Mech fährt nur herein, nie zurück, und steht danach still
  if (k.mech) {
    for (let t = 0; t < 30; t += 0.02) assert.ok(mechWeg(k.mech, t + 0.02) >= mechWeg(k.mech, t), name + ": Mech fährt zurück");
    assert.ok(mechWeg(k.mech, k.mech.ab + k.mech.dauer) === 0 && k.mech.x + mechWeg(k.mech, 0) + k.mech.b / 2 < 0, name + ": beginnt außerhalb, endet am Platz");
  }
}
// Der Riss ist erst zu, reißt dann auf und bleibt offen; ohne „geht“ ist er von Anfang an offen
assert.equal(rissAuf(0.5, "auf").lang + rissAuf(0.5, "auf").weit, 0);
for (let t = 2.6; t < 60; t += 0.1) assert.ok(rissAuf(t, "auf").weit > 0.95 && rissAuf(t, "auf").weit < 1.05);
assert.ok(rissAuf(0).weit === 1);
// Geschossen wird in Salven, bei 3.2 erst, wenn der Panzer steht, und nicht mehr nach seinem Ende
const panzer = LEBEN["z03-2"];
for (let t = 0; t < 60; t += 0.05) if (schussAn(t, panzer.feuer)) assert.ok(gegnerWeg(t % RUNDE, 3).u === 1 && !gegnerWeg(t % RUNDE, 3).tot, "Schuss ohne Ziel bei " + t);
assert.ok(schussAn(0.5) > 0 && schussAn(3) === 0);
// Der Wirbel kommt aus der Bühne, deren Programm in einer geschlossenen Funktion steckt: ohne diese Zeile fehlt das Portal
assert.match(readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8"), /window\.pbild\s*=\s*pbild/);
// Aus und „weniger Bewegung“: ruhiges Bild; ohne Eintrag ändert sich nichts
globalThis.window = {};
let wenig = false;
globalThis.matchMedia = () => ({ matches: wenig });
const probe = async (effekte, name) => {
  const klassen = new Set();
  window.EFFEKTE = effekte;
  await storyLeben({ querySelector: () => null, classList: { add: (k) => klassen.add(k), remove: (...k) => k.forEach((x) => klassen.delete(x)) } }, name);
  return [...klassen].join();
};
window.EFFEKTE = "sparsam"; // Standard bei neuen Spielern: bewegt sich auch
assert.equal(lebendig(), true);
assert.equal(await probe("aus", "z11-2"), "ruht");
assert.equal(await probe("voll", "z99-1"), "");
assert.equal((window.EFFEKTE = "voll", lebendig()), true);
wenig = true;
assert.equal(await probe("voll", "z11-2"), "ruht");
console.log("ok story-leben");

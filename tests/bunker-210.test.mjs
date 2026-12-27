import assert from "node:assert/strict";
import { bunkerSystem, bunkerPruefen } from "../js/bunker.js";
const st = bunkerPruefen(undefined);
let geld = 100, za = 1;
const b = bunkerSystem({ stand: () => st, hoechstes: () => za, kosten: () => 10, bezahlen: (p) => geld >= p && ((geld -= p), true) });
assert.ok(b.kaufen(0) && st[0] === 1 && geld === 40);
assert.ok(!b.kaufen(0)); // Stufe 2 erst ab Zeitalter 2
assert.ok(!b.darf(5)); // Depot ab Zeitalter 4
assert.equal(b.ueberfall(1000, 24 * 3600, 1), 0); // ohne Auto-Geschütz kein Überfall
st[3] = 1;
assert.equal(b.ueberfall(1000, 9 * 3600, 1), 0);
assert.ok(b.ueberfall(1000, 24 * 3600, 1, () => 0.99) < 0 && b.ueberfall(1000, 24 * 3600, 1, () => 0.99) >= -60);
assert.equal(b.offlinePlus(), 0.005); // Quartier Stufe 1 bringt Offline-Geld
st[3] = 0;
assert.equal(b.ueberfall(1000, 24 * 3600, 2, () => 0), b.ueberfall(1000, 24 * 3600, 2, () => 0));
assert.equal(b.proSekunde(100, 0, 0), 0);
assert.deepEqual(bunkerPruefen([99, -1, "x"]).slice(0, 3), [12, 0, 0]);
console.log("ok");
// Jedes Modul wirkt so, wie sein Name sagt: Lager senkt den Verlust, das Geschütz wehrt ab
{
  const { MODULE } = await import("../js/bunker.js");
  const verlust = (name, zufall) => {
    const s = bunkerPruefen(undefined);
    s[0] = s[3] = 1;
    if (name) s[MODULE.findIndex((m) => m[1] === name)] = 12;
    return bunkerSystem({ stand: () => s }).ueberfall(1000, 24 * 3600, 1, () => zufall);
  };
  assert.ok(verlust("Vorratslager", 0.99) > verlust(null, 0.99));
  assert.equal(verlust("Auto-Geschütz", 0.5), 1800);
  assert.equal(verlust("Energie", 0.5), verlust(null, 0.5));
}
// Haushalt ersetzt: Schulden fallen weg, Geld bleibt, alter Text wird vorher gesichert
{
  const lager = {};
  globalThis.localStorage = { getItem: (k) => lager[k] ?? null, setItem: (k, v) => (lager[k] = String(v)) };
  const sp = await import("../js/speicher.js");
  const alt = sp.neuerStand("steinzeit");
  Object.assign(alt.seiten.gut.haushalt, { schulden: 500, firma: 3 });
  alt.seiten.gut.waehrungen.x = 7;
  lager["the-game-spielstand"] = JSON.stringify(alt);
  const neu = sp.laden();
  assert.equal(neu.seiten.gut.haushalt.schulden, 0);
  assert.equal(neu.seiten.gut.waehrungen.x, 7);
  assert.equal(JSON.parse(lager["the-game-spielstand-vor-bunker"]).seiten.gut.haushalt.schulden, 500);
}

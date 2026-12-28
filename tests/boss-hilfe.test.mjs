import assert from "node:assert/strict";
// Boss-Hilfe: ab der 3. Niederlage, einmal je Boss und Tag, nur was wirklich zu haben ist
const lager = {};
globalThis.localStorage = { getItem: (k) => lager[k] ?? null, setItem: (k, v) => void (lager[k] = String(v)) };
const { bossHilfe, hilfeNiederlage, hilfeSieg } = await import("../js/neu.js");
const { zielSystem } = await import("../js/zieldrohne.js");
const { uebersetzer } = await import("../js/sprache.js");
const en = uebersetzer((await import("../js/en.js")).default);
const alles = { geschuetz: true, schluessel: 3, schild: true, ziel: true, bunker: true, mech: true };
const namen = (h) => h.wege.map((w) => w.fenster + (w.reiter ?? ""));

hilfeNiederlage(4); hilfeNiederlage(4);
assert.equal(bossHilfe(4, 100, alles), null); // erst zwei Niederlagen
hilfeNiederlage(4);
assert.equal(bossHilfe(4, 100, {}), null); // nichts zu haben, der Tag ist damit nicht verbraucht
const h = bossHilfe(4, 100, alles);
assert.deepEqual(namen(h), ["bunker-fenster", "dungeon-fenster"]);
hilfeNiederlage(4);
assert.equal(bossHilfe(4, 100, alles), null); // heute schon gezeigt
assert.equal(bossHilfe(5, 100, alles), null); // anderer Boss zählt für sich
assert.deepEqual(namen(bossHilfe(4, 101, { schild: true, ziel: true, mech: true })), ["mech-fenster6", "mech-fenster5"]);
assert.deepEqual(namen(bossHilfe(4, 102, { schluessel: 0, bunker: true })), ["bunker-fenster"]);
hilfeSieg(4); hilfeNiederlage(4);
assert.equal(bossHilfe(4, 103, alles), null); // nach einem Sieg wieder von vorn
lager["the-game-boss-hilfe"] = '{"4":"kaputt"}';
assert.equal(bossHilfe(4, 104, alles), null);

// Alle Texte haben ein Englisch
const texte = [];
for (const da of [alles, { schild: true, ziel: true }, { bunker: true, mech: true }, { schluessel: 1 }]) {
  lager["the-game-boss-hilfe"] = '{"4":[3,0]}';
  const x = bossHilfe(4, 105, da);
  texte.push(x.text, ...x.wege.map((w) => w.text));
}
for (const t of texte) assert.doesNotMatch(String(en(t)), /[äöüß]|Schlüssel|ausbauen|einbauen/, t);

// Ziel-Drohne: nur wenn ein Update bezahlbar und nicht gesperrt ist
const drohne = (stufen, schild) => zielSystem({ stand: () => stufen, hoechstes: () => 2, schildDa: () => true, schildStufe: () => schild, kosten: (n) => 10 * n, bezahlen: () => true });
const voll = Array(12).fill(2);
assert.equal(drohne(Array(12).fill(0), 0).baubar(9), false);
assert.equal(drohne(Array(12).fill(0), 0).baubar(10), true);
assert.equal(drohne(voll, 1).baubar(1e9), false);
const nurHilfe = voll.map((n, i) => (i === 9 ? 0 : n));
assert.equal(drohne(nurHilfe, 0).baubar(1e9), false);
assert.equal(drohne(nurHilfe, 1).baubar(1e9), true);
console.log("ok");

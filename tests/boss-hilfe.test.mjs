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

// Späte Bosse (ab 7): Höhlen zuerst. Schlüssel weg oder Tagesmenge geholt: sagen, wann es weitergeht. Frühe Bosse bleiben, wie sie waren
const frisch = (za, da) => ((lager["the-game-boss-hilfe"] = JSON.stringify({ [za]: [3, 0] })), bossHilfe(za, 105, da));
const offen = { ...alles, hoehlen: "offen" }, leer = { ...alles, schluessel: 0, hoehlen: "keineSchluessel" }, geholt = { ...alles, hoehlen: "geholt" };
for (const da of [offen, leer, geholt]) assert.deepEqual(frisch(6, da), frisch(6, { ...da, hoehlen: undefined }));
assert.equal(frisch(6, { hoehlen: "keineSchluessel" }), null);
for (const za of [7, 8, 9, 10, 11, 12]) {
  assert.deepEqual(namen(frisch(za, offen)), ["dungeon-fenster", "bunker-fenster"]);
  assert.match(frisch(za, offen).text, /Baupläne aus den Höhlen/);
  for (const da of [leer, geholt]) {
    assert.deepEqual(namen(frisch(za, da)), ["bunker-fenster", "mech-fenster6"]); // kein Knopf in Höhlen, die heute nichts bringen
    assert.match(frisch(za, da).text, /0:00 Uhr/);
  }
  assert.deepEqual(frisch(za, { hoehlen: "keineSchluessel" }).wege, []);
  assert.equal(bossHilfe(za, 105, leer), null); // weiter höchstens einmal am Tag
  assert.deepEqual(frisch(za, { ...alles, hoehlen: "" }), frisch(6, alles)); // alle Baupläne gefunden: wie früher
}

// Alle Texte haben ein Englisch
const texte = [offen, { ...offen, schluessel: 1 }, leer, geholt].flatMap((da) => [frisch(7, da).text, ...frisch(7, da).wege.map((w) => w.text)]);
for (const da of [alles, { schild: true, ziel: true }, { bunker: true, mech: true }, { schluessel: 1 }]) {
  lager["the-game-boss-hilfe"] = '{"4":[3,0]}';
  const x = bossHilfe(4, 105, da);
  texte.push(x.text, ...x.wege.map((w) => w.text));
}
for (const t of texte) assert.doesNotMatch(String(en(t)), /[äöüß]|Schlüssel|ausbauen|einbauen|Kopf hoch/, t);

// Ziel-Drohne: nur wenn ein Update bezahlbar und nicht gesperrt ist
const drohne = (lv, schild, evo = 1) => zielSystem({ stand: () => ({ evo, lv: [...lv], alt: Array(12).fill(0) }), schildDa: () => true, schildStufe: () => schild, kosten: (n) => 120 * n, bezahlen: () => true });
const nix = Array(12).fill(0), voll = Array(12).fill(12);
assert.equal(drohne(nix, 0).baubar(1), false); // erster Kauf: 10 × 1/6,5, gerundet 2
assert.equal(drohne(nix, 0).baubar(2), true);
assert.equal(drohne(voll, 1, 12).baubar(1e9), false);
const nurHilfe = voll.map((n, i) => (i === 9 ? 0 : n));
assert.equal(drohne(nurHilfe, 0, 12).baubar(1e9), false);
assert.equal(drohne(nurHilfe, 1, 12).baubar(1e9), true);
console.log("ok");

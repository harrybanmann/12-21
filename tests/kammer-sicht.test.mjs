// Höhlen: Kleine Gegner werden erst getroffen, wenn sie gut im Bild stehen. Je Kammer höchstens rund 1 s länger, sonst gleich schwer (Harry 28.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner"), neu = einst.kampf.lauf;
assert.ok(neu.kammerReichweite < 0.6);
// mech: Schaden je Schuss gegen 1000 Leben; tier und frost prüfen die Treffer ohne Schuss und die langsamen Gegner
function lauf(l, { schaden, frost = 0, tier = null, leben = 1e9 }) {
  const seite = { kampf: { stufe: 2, welle: 1, raten: {}, rate: 0, halten: true }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => leben, schlagZeit: () => 0.5,
    einstellungen: () => einst, lauf: () => l, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: { frost }, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 1 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => tier, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 1 }),
  });
  let ende, x = 0, verlust = 0;
  const zeit = [0, 0, 0];
  k.dungeon({ nummer: 1, leben: 1000, schaden: 10 }, (sieg) => (ende = sieg));
  while (ende === undefined) {
    const vor = k.zustand(true), d = k.imDungeon(), alt = vor.gegner.map((g) => g.leben);
    assert.ok(zeit[d.kammer - 1] < 600, "Kammer hört nicht auf");
    k.schritt(0.05);
    zeit[d.kammer - 1] += 0.05;
    if (d.kammer < 3) vor.gegner.forEach((g, i) => g.leben < alt[i] && (x = Math.max(x, g.x)));
    if (ende === undefined) verlust = leben - k.zustand(true).spielerLeben;
  }
  return { ende, zeit, x, verlust };
}
const alt = { ...neu, kammerReichweite: undefined };
for (const mech of [{ schaden: 8 }, { schaden: 60 }, { schaden: 1e12 }, { schaden: 1e12, frost: 0.5 }, { schaden: 8, tier: { schaden: 1e12, alle: 1 } }]) {
  const a = lauf(alt, mech), b = lauf(neu, mech), was = JSON.stringify(mech);
  assert.ok(b.x <= neu.kammerReichweite, was + " trifft schon bei " + b.x);
  assert.deepEqual([a.ende, b.ende], [true, true]);
  for (const i of [0, 1]) assert.ok(b.zeit[i] - a.zeit[i] < 1.3, was + " Kammer " + (i + 1) + ": " + a.zeit[i].toFixed(2) + " → " + b.zeit[i].toFixed(2));
  assert.ok(Math.abs(b.zeit[2] - a.zeit[2]) < 0.6, was + " Wächter " + a.zeit[2] + " → " + b.zeit[2]);
  assert.ok(Math.abs(b.verlust - a.verlust) <= a.verlust * 0.08 + 1e-6, was + " Verlust " + a.verlust + " → " + b.verlust);
  if (process.argv[2]) console.log(was, a.zeit.map((z) => z.toFixed(1)).join(" "), "→", b.zeit.map((z) => z.toFixed(1)).join(" "), "Verlust", a.verlust.toFixed(0), b.verlust.toFixed(0), "x", a.x.toFixed(2), b.x.toFixed(2));
}
console.log("ok kammer-sicht");

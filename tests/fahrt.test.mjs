// Zwischen den Wellen: erst kurz stehen, dann fahren; im Kampf stehen. Auch ein Mech, der jede Welle sofort erledigt, hält an (Harry 26.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner"), l = einst.kampf.lauf;
for (const schaden of [1, 1e12]) {
  const seite = { kampf: { stufe: 2, welle: 1, raten: {}, rate: 0, halten: true }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => 1e15, schlagZeit: () => 0.2,
    einstellungen: () => einst, lauf: () => l, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 1 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 1 }),
  });
  const fahrten = [], stopps = [];
  let war = false, n = 0;
  for (let i = 0; i < 400; i++) {
    k.schritt(0.05);
    const z = k.zustand(true);
    assert.ok(!(z.heldLaeuft && z.gegner.some((g) => g.leben > 0 && g.x <= l.mechReichweite)), "fährt, obwohl ein Gegner in Reichweite ist");
    if (z.heldLaeuft !== war) (war ? fahrten : stopps).push(n * 0.05), (n = 0), (war = z.heldLaeuft);
    n++;
  }
  assert.ok(fahrten.length >= (schaden > 1 ? 4 : 1), "Fahrten: " + fahrten.length);
  for (const f of fahrten) assert.ok(f > 1.9 && f < 2.6, "Fahrt " + f.toFixed(2) + " s");
  for (const s of stopps.slice(1)) assert.ok(s >= 0.9, "Stopp nur " + s.toFixed(2) + " s");
}
console.log("ok");

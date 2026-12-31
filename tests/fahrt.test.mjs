// Zwischen den Wellen: erst kurz stehen, dann fahren; im Kampf stehen. Auch ein Mech, der jede Welle sofort erledigt, hält an (Harry 26.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner"), l = einst.kampf.lauf;
l.portalPause = null; // hier wird die Fahrt geprüft; die Zufalls-Ruhe davor (portal-takt.test.mjs) machte das zur Glückssache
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
  for (let i = 0; i < 900; i++) {
    k.schritt(0.05);
    const z = k.zustand(true);
    assert.ok(!(z.heldLaeuft && z.gegner.some((g) => g.leben > 0 && g.x <= l.mechReichweite)), "fährt, obwohl ein Gegner in Reichweite ist");
    if (z.heldLaeuft !== war) (war ? fahrten : stopps).push(n * 0.05), (n = 0), (war = z.heldLaeuft);
    n++;
  }
  assert.ok(fahrten.length >= (schaden > 1 ? 4 : 1), "Fahrten: " + fahrten.length);
  for (const f of fahrten) assert.ok(f > 4.7 && f < 5.4, "Fahrt " + f.toFixed(2) + " s");
  // Harry 29.12.2026: vor dem ersten Schuss steht der Mech lange genug für Portal und Herauslaufen
  for (const s of stopps.slice(1)) if (schaden === 1e12) assert.ok(s >= 3, "Portal-Zeit nur " + s.toFixed(2) + " s");
  for (const s of stopps.slice(1)) assert.ok(s >= 0.9, "Stopp nur " + s.toFixed(2) + " s");
}
console.log("ok");
// Vollgas (Harry 29./30.12.2026): bei jeder Anfahrt, nie kurz vor dem Boss, die Fahrt dauert so lang wie jede andere
{
  const seite = { kampf: { stufe: 1, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1e15, maxLeben: () => 1e15, schlagZeit: () => 0.2,
    einstellungen: () => einst, lauf: () => l, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 1 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 1 }),
  });
  const level = new Map(), dauer = {};
  const arten = [], stopp = {}; // Harry 30.12.: zurück nur bei offenen Portalen (C); dann warten die Gegner, bis er zurück ist
  let fuhr = false, seit = 0, art = null;
  for (let i = 0; i < 40000 && !k.zustand(true).boss; i++) {
    k.schritt(0.05);
    const z = k.zustand(true);
    if (z.heldLaeuft) dauer[z.stufe] = (dauer[z.stufe] || 0) + 0.05;
    if (z.heldLaeuft && !fuhr && z.anfahrtArt) {
      arten.push(z.anfahrtArt);
      art = z.anfahrtArt;
    }
    if (z.heldLaeuft) seit = 0;
    else if (art && z.gegner.some((g) => g.leben > 0)) stopp[art] = Math.max(stopp[art] || 0, (seit += 0.05));
    fuhr = z.heldLaeuft;
    if (z.vollgas) level.set(z.stufe, (level.get(z.stufe) || 0) + 0.05);
    assert.ok(!(z.vollgas && z.gegner.some((g) => g.leben > 0 && g.x <= 1.45)), "Vollgas, obwohl Gegner im Bild sind");
  }
  const da = [...level.keys()];
  assert.ok(da.length >= 90, "Vollgas-Fahrten: " + da.length); // jede Anfahrt ohne Gegner
  assert.ok(Math.max(...da) < 99, "Vollgas kurz vor dem Boss");
  for (const [s, d] of level) assert.ok(d > 4.2 && d < 6 && Math.abs(dauer[s] - dauer[s + 1]) < 0.3, "Level " + s + ": " + d.toFixed(2) + " s");
  // 8. Fahrt liegt unterm Schlachtkreuzer (ab Level 8): dort nie „C“
  assert.deepEqual(arten.slice(0, 8), ["A", "A", "A", "C", "A", "A", "A", "A"]);
  for (const x of ["C"]) assert.ok(stopp[x] - stopp.A > 2.4 && stopp[x] - stopp.A < 3, x + " wartet: " + JSON.stringify(stopp));
}
// Harry 30.12.2026 („viel zu schnell“): keine Fahrt-Art darf das Vollgas noch einmal vervielfachen
assert.ok(!/BOOST/.test((await import("node:fs")).readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8")));
// Harry 30.12.: „fährt die Map mehrmals ab“ – Vollgas gedeckelt, Tempo-Knopf zählt nicht mit, zurück nur kurz
{ const b = (await import("node:fs")).readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
  for (const x of ["(1+4*VG)/(1+((window.TEMPO||1)-1)*VG)", "const HEIMV=48,", "R:Math.max(0,window.BL[0].tx", "R[window.BLART]=window.BLS"]) assert.ok(b.includes(x), x); }
console.log("ok vollgas");

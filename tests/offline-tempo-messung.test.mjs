// Balancing 29.12.2026 (TASK-199: offline 100 % wie aktiv): Das gemessene Tempo für die Offline-Rechnung muss zum echten Ertrag passen,
// auch wenn der Mech im Kreis stirbt. Vorher zählten nur gewonnene Wellen: je nach Mech das 0,4- bis 1,6-Fache.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8")), einst = json("einstellungen"), gegner = json("gegner");
const zufall = Math.random;

function messen(schaden, leben) {
  let saat = 7, geld = 0, xp = 0, tode = 0;
  Math.random = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const seite = { kampf: { stufe: 1, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.muscheln, schaden: () => schaden, maxLeben: () => leben, schlagZeit: () => 0.5,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 2,
    kampfWerte: () => ({ muni: { stoss: 0 }, mehrfach: 1, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben: (m) => (geld += m), xpGeben: (m) => (xp += m), hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (n) => n === "niederlage" && tode++, schutz: () => 1,
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  const dt = 0.15, dauer = 3600;
  for (let t = 0; t < 600; t += dt) k.schritt(dt); // einschwingen
  const g0 = geld, x0 = xp;
  let sr = 0, sx = 0, n = 0;
  tode = 0;
  for (let t = 0; t < dauer; t += dt) k.schritt(dt), (sr += seite.kampf.rate), (sx += seite.kampf.raten.xp), n++;
  return { tode, geld: sr / n / ((geld - g0) / dauer), xp: sx / n / ((xp - x0) / dauer) };
}
// Zwei Mechs, die im Kreis sterben: vorher 0,38 (Geld) und 1,55, jetzt beide nahe 1
for (const [schaden, leben] of [[20, 400], [80, 2000]]) {
  const m = messen(schaden, leben);
  assert.ok(m.tode >= 5, "der Mech soll in der Messung sterben");
  for (const art of ["geld", "xp"]) assert.ok(m[art] > 0.92 && m[art] < 1.08, `${art} offline/aktiv bei Schaden ${schaden}: ${m[art].toFixed(3)}`);
}
Math.random = zufall;
console.log("offline-tempo-messung: ok");

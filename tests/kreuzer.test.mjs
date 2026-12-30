// Aufruf: node tests/kreuzer.test.mjs — Schlachtkreuzer auf Level 10, 20 … 90 (Harry 27.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");
function kampf(stufe, schaden, leben = 1e30) {
  const e = [], seite = { kampf: { stufe, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => leben, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis: (t) => e.push(["text", t]), tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (art, g) => e.push([art, g]),
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  return { k, e, seite };
}
const summe = (g, x) => g.reduce((a, b) => a + b[x], 0);
for (const s of [10, 50, 90]) {
  const g = kampf(s, 0).k.zustand().gegner, kr = einst.kampf.wellen.kreuzer;
  assert.equal(g.filter((x) => x.kreuzer).length, 1);
  assert.equal(g.filter((x) => x.ausSchiff && x.graebt > 0).length, 4);
  einst.kampf.wellen.kreuzer = null;
  const alt = kampf(s, 0).k.zustand().gegner;
  einst.kampf.wellen.kreuzer = kr;
  for (const [x, mal] of [["maxLeben", kr.leben], ["schaden", kr.schaden], ["beute", 1], ["xp", 1]]) assert.ok(Math.abs(summe(g, x) / (summe(alt, x) * mal) - 1) < 1e-9, x + " " + s);
}
{
  // Harry 30.12.2026: „der Kampf soll länger dauern“, aber nicht tödlicher: Schiff 4-mal so zäh wie vorher, weniger Schaden je Sekunde, die Kleinen mit gleichem Leben
  const kr = einst.kampf.wellen.kreuzer;
  assert.ok(Math.abs(kr.leben * kr.lebenAnteil - 4 * 0.6) < 0.01 && Math.abs(kr.leben * (1 - kr.lebenAnteil) - 0.4) < 0.01);
  assert.ok(kr.schaden * kr.schadenAnteil <= 0.1 && kr.schaden * (1 - kr.schadenAnteil) <= 0.3);
}
for (const s of [5, 9, 11, 99]) assert.ok(!kampf(s, 0).k.zustand().gegner.some((x) => x.kreuzer || x.ausSchiff));
{
  // Nur das Schiff greift an, solange die Kleinen drin sind; fällt es, springen sie sofort ab, das Level endet erst danach.
  const { k, e, seite } = kampf(10, 0);
  const g = k.zustand().gegner;
  for (let i = 0; i < 400; i++) k.schritt(0.1);
  assert.ok(g.every((x) => !(x.graebt > 0) && x.schlaege > 0));
  const b = kampf(10, 1e20), h = b.k.zustand().gegner;
  let schiffWeg = 0;
  for (let i = 0; i < 400 && b.seite.kampf.stufe === 10; i++) {
    b.k.schritt(0.05);
    if (h[0].leben <= 0 && !schiffWeg) (schiffWeg = i), assert.ok(h.slice(1).every((x) => x.leben > 0), "Kleine noch im Schiff geschützt");
  }
  assert.equal(b.seite.kampf.stufe, 11);
  assert.equal(b.e.filter((x) => x[0] === "sieg").length, 5);
}
{
  // Himmelsportal: Das Schiff kommt früher ins Bild, schießt und steht aber zur selben Zeit wie vor dem Portal (Spieltakt = 70 ms)
  const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8"), z = (n) => Number(s.match(new RegExp(`[ ,]${n}=([\\d.]+)`))[1]), l = einst.kampf.lauf;
  const vorher = (z("SPV") - 1.45) / l.tempo; // so viel früher beginnt der Auftritt
  assert.ok(Math.abs(z("SPS") * 0.07 - (vorher + 1.85)) < 0.15, "steht zu früh oder zu spät");
  assert.ok(Math.abs(z("SPF") * 0.07 - (vorher + 0.92)) < 0.15, "schießt zu früh oder zu spät");
  assert.ok(z("SPV") < l.startAbstand + l.tempo * l.fahrtSekunden, "Portal müsste vor der Fahrt aufgehen");
  // Ein Kommentar davor ohne Zeilenumbruch hat torDrin schon einmal verschluckt
  assert.match(s, /^const torX=.*\btorDrin=/m);
}
console.log("ok");

{
  // Prüfung 29.12.2026: Hornspitzen schwebten im Himmel, bevor das Portal offen war
  const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
  const klinge = s.match(/const torKlinge=P=>\{.*\};/)[0], bruch = +s.match(/BRUCH=([\d.]+)/)[1];
  const breite = (a) => { let rx; const cx = new Proxy({}, { get: (_, n) => (...w) => { if (n === "ellipse") rx = w[2]; } }); new Function("cx", "GYb", "PI", "BRUCH", "P", klinge + "torKlinge(P)")(cx, 0, Math.PI, bruch, { x: 0, y: 0, h: 1750, e: 0.6, a }); return rx; };
  assert.equal(breite(0.1), 0, "geschlossenes Portal zeigt nichts");
  assert.ok(breite(0.7) > 0 && breite(0.7) < breite(1), "Ausschnitt wächst mit der Öffnung");
}

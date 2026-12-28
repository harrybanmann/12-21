// Aufruf: node tests/fable-28-12.test.mjs — Funde der Fable-Prüfung vom 28.12.2026
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { uhrPruefen, uhrSchritt } from "../js/uhr.js";
import { fensterWache } from "../js/fenster.js";
import { permaBaum, permaSystem } from "../js/perma.js";
import { versionPruefen } from "../js/version.js";
import { kampfSystem } from "../js/kampf.js";
import { ausText, neuerStand, pruefen } from "../js/speicher.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8"), haupt = lies("js/main.js");
const STD = 3600, TAG = 24 * STD, T0 = 1.8e12;

// 1. Uhr-Trick. spiel(stunden, …): Uhr auf diese Stunde stellen und das Spiel öffnen, gibt bezahlte Stunden je Öffnen zurück
function handy(u = uhrPruefen()) {
  let letzter = T0;
  uhrSchritt(u, T0, T0);
  const auf = (std) => {
    const jetzt = T0 + std * 3600000, weg = Math.max(0, (jetzt - letzter) / 1000);
    const frei = uhrSchritt(u, letzter, jetzt, weg >= 10 ? Math.min(weg, TAG) : 0);
    letzter = jetzt;
    return Math.round((frei / STD) * 100) / 100;
  };
  return { u, auf, ohneTakt: (std) => (letzter = T0 + std * 3600000) };
}
{
  // vor und zurück: nur das erste Mal zahlt, auch mit zwei Sprüngen, langen Sprüngen und vielen kleinen
  for (const vor of [[24], [24, 48], [24, 48, 120], [48], [1000], Array.from({ length: 90 }, (_, i) => (i + 1) * 5)]) {
    const h = handy(), runde = () => vor.reduce((s, std) => s + h.auf(std), 0) + h.auf(0);
    assert.ok(runde() > 0);
    for (let i = 0; i < 5; i++) assert.ok(runde() < 0.01, vor.length + " Sprünge, Runde " + (i + 2));
  }
  // zurückgestellt und gespeichert, ohne dass das Spiel dabei einen Takt gerechnet hat
  const h = handy();
  h.auf(24), h.ohneTakt(0);
  assert.equal(h.auf(24), 0);
}
{
  // Ehrlich: Nacht für Nacht volle Zeit, kleine Korrekturen der Uhr kosten so viel, wie sie groß sind
  const h = handy();
  for (let n = 1; n < 200; n++) assert.equal(h.auf(n * 24 - 16) + h.auf(n * 24), 24);
  assert.equal(h.u.schuld, 0);
  assert.ok(h.u.pausen.length <= 60);
}
{
  // Uhr stand ein Jahr vor, damit 100 Nächte gespielt, dann richtig gestellt: Es fehlt nur der eine zu viel bezahlte Tag
  const h = handy();
  assert.equal(h.auf(8760), 24);
  for (let n = 1; n <= 100; n++) h.auf(8760 + n * 24 - 16), h.auf(8760 + n * 24);
  assert.equal(h.auf(2400), 0);
  assert.ok(h.u.schuld <= TAG + 1, "Schuld " + h.u.schuld / STD);
  h.auf(2424);
  assert.equal(h.auf(2432), 8);
}
{
  // übersteht das Speichern, kaputte Werte schaden nicht
  const h = handy();
  h.auf(24), h.auf(0);
  const s = neuerStand("steinzeit");
  s.gemeinsam.uhr = JSON.parse(JSON.stringify(h.u));
  assert.equal(pruefen(s), null);
  assert.deepEqual(s.gemeinsam.uhr, h.u);
  for (const roh of [undefined, null, 5, [], { pausen: "x", schuld: "a", gesehen: NaN }, { pausen: [null, 3, []] }]) assert.ok(Number.isFinite(uhrSchritt(uhrPruefen(roh), T0, T0 + 1e7, 1e4)));
}

// 2. Boss-Kampf und Neuladen: gilt als abgebrochen, der Boss wartet auf den Knopf, nichts ist verloren oder doppelt
{
  const daten = (n) => JSON.parse(lies("data/" + n + ".json")), einst = daten("einstellungen"), gegner = daten("gegner").steinzeit, gemeldet = [];
  const kampf = (seite) => kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner, schaden: () => 1e-3, maxLeben: () => 1e30, bossKraft: () => 1, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben: () => gemeldet.push("geld"), xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (n) => gemeldet.push(n),
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  for (const bossWartet of [false, true]) {
    const s = neuerStand("steinzeit"), k = s.seiten.gut.kampf;
    Object.assign(k, { stufe: 99, bossWartet, bossBest: 0.4 });
    const vorher = kampf(s.seiten.gut);
    vorher.bossStarten();
    for (let i = 0; i < 100; i++) vorher.schritt(0.1);
    assert.ok(vorher.istBoss() && k.stufe === 100);
    const neu = JSON.parse(JSON.stringify(s));
    assert.equal(pruefen(neu), null);
    const nachher = kampf(neu.seiten.gut);
    nachher.schritt(0.1);
    const z = neu.seiten.gut.kampf;
    assert.deepEqual([nachher.istBoss(), z.stufe, z.bossWartet, z.bossBest], [false, 99, true, 0.4]);
    assert.ok(nachher.zustand(true).bossWartet);
    assert.deepEqual(gemeldet, []);
  }
}

// 3a. Zeitreise ohne neue Punkte zählt nicht für die Erfolge, sonst bleibt alles wie vorher
{
  const s = neuerStand("steinzeit"), p = () => s.gemeinsam.perma, perma = permaSystem({ daten: () => ({ knoten: [], reiter: 12, max: 12 }), permaStand: p });
  Object.assign(p(), { neustarts: 3, baum: permaBaum() });
  assert.equal(perma.mitPunkten(), 3); // alte Stände behalten ihre Zahl
  perma.gutschreiben(0, { exp: 0 }), perma.gutschreiben(0, { exp: 0 }), perma.gutschreiben(2, { exp: 9 });
  assert.equal(pruefen(s), null);
  assert.deepEqual([perma.neustarts(), perma.mitPunkten()], [6, 4]);
  assert.match(haupt, /id === "zeitreisen"\) return perma\.mitPunkten\(\)/);
}

// 3b. Gesperrte Website-Daten: im Hauptprogramm kein ungeschützter Zugriff beim Laden, Dienste mit eigenem Speicher bleiben aus
assert.match(haupt, /const fenster = fensterWache\(ablage\)/);
assert.ok(fensterWache(null).meins());
assert.equal((haupt.match(/Starten\(\) \{\n  if \(!ablage\) return;/g) || []).length, 2);

Object.defineProperty(globalThis, "sessionStorage", { configurable: true, get() { throw new Error("gesperrt"); } });
assert.equal(await versionPruefen({ holen: async () => ({ text: async () => "" }), seite: "/", meine: "1" }), false); // ohne unbehandelten Fehler

// 3c. Zwei Fenster, Speicher voll: genau das neuere speichert
{
  const m = new Map();
  let platz = true;
  const ablage = { getItem: (k) => m.get(k) ?? null, removeItem: (k) => void m.delete(k), setItem: (k, v) => { if (!platz) throw new Error("voll"); m.set(k, v); } };
  const alt = fensterWache(ablage), neu = fensterWache(ablage);
  alt.nehmen();
  platz = false;
  neu.nehmen();
  assert.deepEqual([alt.meins(), neu.meins()], [false, true]);
  platz = true; // später wieder Platz: Es bleibt bei genau einem
  assert.equal([alt.meins(), neu.meins()].filter(Boolean).length, 1);
  const allein = fensterWache(ablage);
  allein.nehmen(), m.clear(); // Website-Daten gelöscht: weiterspielen
  assert.ok(allein.meins());
}

// 3d. Kaputte Stände
{
  const text = (f) => { const s = neuerStand("steinzeit"); f(s, s.seiten.gut); return ausText(JSON.stringify(s)); };
  for (const f of [(s) => (s.gemeinsam = []), (s, g) => (g.upgrades = [3]), (s, g) => (g.waehrungen = 7), (s) => (s.seiten.boese = [1])]) assert.ok(text(f).fehler);
  const { stand } = text((s, g) => { g.level = "1e999"; g.kampf.stufe = "1e999"; g.btc.menge = "1e999"; s.gemeinsam.tech.punkte = "1e999"; s.gemeinsam.perma.punkte = "1e999"; s.gemeinsam.figur.name = "Infinity"; });
  assert.equal(stand.gemeinsam.figur.name, "Infinity");
  (function endlich(o, pfad) { for (const [k, v] of Object.entries(o)) v && typeof v === "object" ? endlich(v, pfad + "." + k) : assert.ok(typeof v !== "number" || Number.isFinite(v), pfad + "." + k); })(stand, "");
  assert.ok(!text((s, g) => { delete g.upgrades; delete g.waehrungen; }).fehler);
  for (const n of readdirSync(new URL("staende", import.meta.url))) assert.ok(!ausText(lies("tests/staende/" + n)).fehler, n);
}

// 3e. bezahlen(): nur echte Preise
{
  const geld = { x: 100 }, code = haupt.match(/function bezahlen\(preis\) \{[\s\S]*?\n\}/)[0];
  const bezahlen = new Function("guthaben", "seite", "waehrung", code + "return bezahlen")(() => geld.x, () => ({ waehrungen: geld }), () => ({ id: "x" }));
  for (const p of [NaN, undefined, null, "viel", Infinity, -5, 101].filter((x) => x !== null)) assert.equal(bezahlen(p), false);
  assert.equal(geld.x, 100);
  assert.ok(bezahlen(100) && bezahlen(0) && geld.x === 0);
}

// 3f. Dungeon-Abbruch durch Level- oder Zeitalter-Wahl wird gemeldet
assert.equal((haupt.match(/kurzMeldung\(DUNGEON_AUS\)/g) || []).length, 2);
console.log("fable ok");

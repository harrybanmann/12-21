// Aufruf: node tests/fable-28-12.test.mjs — Funde der Fable-Prüfung vom 28.12.2026
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { uhrEcht, uhrFragen, uhrPruefen, uhrSchritt } from "../js/uhr.js";
import { fensterWache } from "../js/fenster.js";
import { permaBaum, permaSystem } from "../js/perma.js";
import { versionPruefen } from "../js/version.js";
import { kampfSystem } from "../js/kampf.js";
import { ausText, neuerStand, pruefen } from "../js/speicher.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8"), haupt = lies("js/main.js");
const STD = 3600, TAG = 24 * STD, T0 = 1.8e12;

// 1. Uhr-Trick. auf(Uhr, echt): Uhr auf diese Stunde stellen und das Spiel öffnen, gibt bezahlte Stunden zurück. echt = wahre Stunde, null = ohne Netz
function handy(u = uhrPruefen(), start = 0) {
  let letzter = T0 + start * 3600000;
  const ms = (std) => T0 + std * 3600000;
  uhrSchritt(u, letzter, letzter), uhrEcht(u, letzter, T0);
  const auf = (std, echt = null) => {
    const jetzt = ms(std), weg = Math.max(0, (jetzt - letzter) / 1000);
    const frei = uhrSchritt(u, letzter, jetzt, weg >= 10 ? Math.min(weg, 8 * STD) : 0);
    if (echt !== null) uhrEcht(u, jetzt, ms(echt));
    letzter = jetzt;
    return Math.round((frei / STD) * 100) / 100;
  };
  return { u, auf, ohneTakt: (std) => (letzter = ms(std)) };
}
{
  // Alle Tricks in wenigen Minuten, mit und ohne Netz: mit Netz nie mehr als eine Höchstzeit und die wirklich vergangene Zeit (dazu Rundung und 5 s Spielraum je Frage)
  const kleiner = Array.from({ length: 20 }, (_, i) => [-(20 - i) * 24, 0]).flat(); // Fund vom 28.12.: 20 Tage zurück und wieder vor, 19 Tage, 18 Tage …
  const treppe = [-480, ...Array.from({ length: 20 }, (_, i) => (i - 19) * 24)]; // einmal zurück, dann Tag für Tag vor
  for (const uhren of [kleiner, treppe, [24, 0], [48, 24, 0], [1000, 0], Array.from({ length: 90 }, (_, i) => (i + 1) * 5).concat(0)]) {
    const mit = handy(), ohne = handy();
    let echt = 0, summe = 0, spaet = 0;
    for (let r = 0; r < 5; r++) for (const std of uhren) summe += mit.auf(std, (echt += 1 / 60));
    assert.ok(summe <= 8.5 + echt, uhren.length + " Schritte mit Netz: " + summe);
    for (let r = 0; r < 5; r++) for (const std of uhren) { const h = ohne.auf(std); if (r) spaet += h; }
    assert.equal(spaet, 0, uhren.length + " Schritte ohne Netz");
    // Sobald wieder Netz da ist, wird auch der erste Gewinn abgezogen
    ohne.auf(0, 1);
    assert.ok(ohne.u.schuld === 0 || ohne.auf(8, 9) < 8);
  }
  const h = handy();
  h.auf(24), h.ohneTakt(0); // zurückgestellt und gespeichert, ohne Takt
  assert.equal(h.auf(24), 0);
}
{
  // Ehrlich: Nacht für Nacht volle Zeit, mit und ohne Netz
  for (const netz of [true, false]) {
    const h = handy();
    for (let n = 1; n < 200; n++) assert.equal(h.auf(n * 24 - 16, netz ? n * 24 - 16 : null), 8);
    assert.equal(h.u.schuld, 0);
  }
  // Uhr geht immer 5 Stunden falsch, vor oder nach: nichts fehlt
  for (const f of [5, -5, 8760]) {
    const h = handy(uhrPruefen(), f);
    for (let n = 1; n < 30; n++) assert.equal(h.auf(n * 24 + f, n * 24), 8);
    // richtig gestellt, während das Spiel zu ist: höchstens der Sprung selbst fehlt einmal, danach wieder alles
    h.auf(30 * 24, 30 * 24);
    for (let n = 31; n < 60; n++) assert.equal(h.auf(n * 24, n * 24), 8);
    assert.equal(h.u.schuld, 0);
  }
  // Akku leer, Uhr steht kurz auf 2001: keine alte Nacht wird abgezogen
  const h = handy();
  for (let n = 1; n < 30; n++) h.auf(n * 24, n * 24);
  h.auf(-200000, 29 * 24 + 1);
  assert.equal(h.auf(30 * 24, 30 * 24), 8);
  assert.equal(h.u.schuld, 0);
  // Uhr stand ein Jahr vor: Es fehlt nur die eine zu viel bezahlte Nacht
  assert.equal(h.auf(9480, 30 * 24 + 1), 8);
  h.auf(30 * 24 + 2, 30 * 24 + 2);
  assert.ok(h.auf(31 * 24 + 2, 31 * 24 + 2) <= 1);
  assert.equal(h.auf(32 * 24 + 2, 32 * 24 + 2), 8);
}
{
  // Die Zeit der Website: ohne Netz und nach langem Schlaf der Seite ändert sich nichts
  const antwort = (ms) => async () => ({ headers: { get: () => new Date(ms).toUTCString() } });
  const u = uhrPruefen({ gesehen: T0 + 9e6, seit: 5 });
  await uhrFragen(() => u, { seite: "/", holen: async () => { throw new Error("kein Netz"); } });
  await uhrFragen(() => u, { seite: "/", holen: async () => ({ headers: { get: () => null } }) });
  let t = T0;
  await uhrFragen(() => u, { seite: "/", holen: antwort(T0), jetzt: () => (t += 8 * 3600000) });
  assert.deepEqual(u, uhrPruefen({ gesehen: T0 + 9e6, seit: 5 }));
  await uhrFragen(() => u, { seite: "/", holen: antwort(T0), jetzt: () => T0 + 1000 });
  assert.deepEqual(u, { gesehen: T0 + 1000, schuld: 0, echt: T0, seit: 0, versatz: 1000 });
}
{
  // übersteht das Speichern, alte und kaputte Werte schaden nicht
  const h = handy();
  h.auf(24, 0.1);
  const s = neuerStand("steinzeit");
  s.gemeinsam.uhr = JSON.parse(JSON.stringify(h.u));
  assert.equal(pruefen(s), null);
  assert.deepEqual(s.gemeinsam.uhr, h.u);
  assert.deepEqual(uhrPruefen({ gesehen: T0, schuld: 60, pausen: [[T0, 9, 9]] }), { gesehen: T0, schuld: 60, echt: 0, seit: 0, versatz: 0 });
  for (const roh of [undefined, null, 5, [], { echt: "x", schuld: "a", gesehen: NaN, seit: null }]) assert.ok(Number.isFinite(uhrSchritt(uhrPruefen(roh), T0, T0 + 1e7, 1e4)));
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
  // Prüfung 29.12., Fund 8: riesige Zahlen aus Ständen vor V133
  const pe = text((s) => (s.gemeinsam.perma = { punkte: 1e308, neustarts: 1e308 })).stand.gemeinsam.perma;
  assert.deepEqual([pe.punkte, pe.neustarts, pe.exp, pe.durchlaeufe], [1e300, 1e300, 1e300, 1e300]);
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

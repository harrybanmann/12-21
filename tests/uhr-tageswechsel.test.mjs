// Uhr-Trick (Balancing-Prüfung 28.12.2026): Kalendertag und Boss-Müdigkeit hängen an der echten Zeit, sobald die Website sie genannt hat.
// Ohne Netz läuft alles wie bisher nach der Uhr des Geräts, ehrliche Spieler verlieren nichts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { uhrPruefen, uhrEcht, uhrFragen, uhrZeit, uhrSicher, OHNE_NETZ } from "../js/uhr.js";
import { kampfSystem } from "../js/kampf.js";
import { taeglichSystem } from "../js/taeglich.js";
import { tagNummer } from "../js/forschung.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const json = (n) => JSON.parse(lies("data/" + n + ".json"));
const TAG = 86400000, start = Date.UTC(2027, 0, 10, 12);

// Nie eine Antwort bekommen (immer ohne Netz): die Uhr des Geräts gilt, auch nach Tagen
{
  const u = uhrPruefen();
  assert.equal(uhrZeit(u, start + 9 * TAG), start + 9 * TAG);
  assert.equal(uhrSicher(u, start + 9 * TAG), start + 9 * TAG);
}
// Ehrliche Uhr: nichts ändert sich, auch nicht bei einer Sekunde Abweichung oder 2 Tagen ohne Netz
{
  const u = uhrPruefen();
  uhrEcht(u, start + 800, start);
  assert.equal(uhrZeit(u, start + 5000), start + 5000, "kleine Abweichung bleibt unberührt");
  assert.equal(uhrZeit(u, start + 2 * TAG), start + 2 * TAG, "ohne Netz kommt der neue Tag wie bisher");
  assert.equal(uhrSicher(u, start + 2 * TAG), start + 2 * TAG);
  assert.equal(uhrPruefen(JSON.parse(JSON.stringify(u))).versatz, 800, "wird gespeichert");
}
// Uhr 35 Tage vorgestellt, die Website antwortet: es gilt wieder die echte Zeit
{
  const u = uhrPruefen();
  uhrEcht(u, start, start);
  const vor = start + 35 * TAG + 60000;
  assert.equal(uhrZeit(u, vor), vor, "bis zur Antwort gilt die Geräte-Uhr");
  uhrEcht(u, vor, start + 60000);
  assert.equal(uhrZeit(u, vor), start + 60000);
  assert.equal(tagNummer(uhrZeit(u, vor + 3600000)), tagNummer(start + 3660000), "kein neuer Tag durch Vorstellen");
  // wieder richtig gestellt: nach der nächsten Antwort stimmt es wieder
  uhrEcht(u, start + 120000, start + 120000);
  assert.equal(uhrZeit(u, start + 130000), start + 130000);
}
// Ohne Netz vorgestellt: der Tag wechselt (ehrliche Spieler sollen ohne Netz nichts verlieren), die Boss-Müdigkeit zählt höchstens OHNE_NETZ weiter
{
  const u = uhrPruefen();
  uhrEcht(u, start, start);
  assert.equal(uhrSicher(u, start + 35 * TAG), start + OHNE_NETZ);
  assert.equal(uhrSicher(u, start - 5 * TAG), start - 5 * TAG, "zurückgestellt bringt nichts");
}
// Unsinn im Spielstand
assert.equal(uhrPruefen({ versatz: "x" }).versatz, 0);
assert.equal(uhrPruefen({ versatz: -1e99 }).versatz, -1e13);
// uhrFragen ohne Netz: kein Fehler, nichts ändert sich
{
  const u = uhrPruefen({ echt: start, versatz: 0 });
  await uhrFragen(() => u, { holen: () => Promise.reject(new Error("kein Netz")), seite: "/", jetzt: () => start });
  assert.deepEqual(u, uhrPruefen({ echt: start }));
}

// Tageswechsel: Schlüssel und Aufgaben kommen nicht durch eine vorgestellte Uhr
{
  const d = json("einstellungen").taeglich, st = { tag: tagNummer(start), frei: 0, truhe: true, aufgaben: [], blitz: { start: 0, n: 0, fach: 0 } };
  const t = taeglichSystem({ daten: () => d, stand: () => st, geht: () => true });
  const u = uhrPruefen();
  uhrEcht(u, start + 10 * TAG, start + 1000); // Gerät 10 Tage vor, Website sagt die echte Zeit
  assert.equal(t.schritt(uhrZeit(u, start + 10 * TAG + 5000)), false, "kein neuer Tag");
  assert.equal(st.frei, 0);
  assert.equal(t.schritt(uhrZeit(u, start + 11 * TAG)), true, "am echten nächsten Tag schon");
  assert.equal(st.frei, d.schluessel);
}

// Boss-Müdigkeit rechnet mit dem Tag, den main.js nennt
{
  const einst = json("einstellungen"), gegner = json("gegner"), m = einst.kampf.boss.muede[0];
  const leben = (heute, seit) => {
    const seite = { kampf: { stufe: 100, welle: 1, raten: {}, rate: 0, ...(seit && { bossSeit: seit }) }, traenke: 0, dungeons: {} };
    const k = kampfSystem({
      heute: () => heute,
      seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1, maxLeben: () => 1e30, schlagZeit: () => 1,
      einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
      kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 0, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
      gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
      faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
    });
    k.neuStarten();
    k.bossStarten();
    return [k.zustand(true).gegner[0].maxLeben, seite.kampf.bossSeit];
  };
  const [voll, seit] = leben(500, 0);
  assert.equal(seit, 500, "erster Versuch merkt sich den genannten Tag");
  const [mued] = leben(500 + m.abTagen + 4, 500);
  assert.ok(Math.abs(mued / voll - (1 - 4 * m.jeTag)) < 1e-9, "4 Tage müde: " + mued / voll);
}

// main.js: kein Kalendertag mehr direkt aus der Geräte-Uhr, Tageswechsel wartet kurz auf die Antwort
{
  const main = lies("js/main.js");
  assert.ok(!main.includes("tagNummer(Date.now())") && !main.includes("tagNummer(jetzt)"));
  assert.match(main.match(/kampf = kampfSystem\(\{[\s\S]*?\n  \}\);/)[0], /\n    heute: \(\) => tagNummer\(raffer \? Date\.now\(\) : uhrSicher\(uhr\(\), Date\.now\(\)\)\)/);
  const tick = main.match(/function tick\(\) \{[\s\S]*?\n\}\n/)[0];
  assert.ok(tick.indexOf("uhrFragen(uhr)") > 0 && tick.indexOf("uhrFragen(uhr)") < tick.indexOf("taeglich.schritt(wahreZeit(jetzt))"), "erst fragen, dann Tageswechsel");
  assert.ok(tick.includes("!uhrWartet(jetzt) && taeglich.schritt("));
  // uhrWartet: höchstens 5 Sekunden, und nie durch eine zurückgestellte Uhr hängen bleiben
  const wartet = new Function("uhrFrage", "jetzt", "return " + main.match(/const uhrWartet = \(jetzt\) => (.*);/)[1]);
  assert.equal(wartet(0, 1000), false);
  assert.equal(wartet(1000, 3000), true);
  assert.equal(wartet(1000, 6001), false);
  assert.equal(wartet(1000, 500), false);
}
console.log("uhr-tageswechsel ok");

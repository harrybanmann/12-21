// TASK-190 bis 195 (23.12.2026): je Fehler ein kleiner Test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { farmSystem } from "../js/farm.js";
import { umtauschen } from "../js/geld.js";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";
import { forschungSystem, neueForschung } from "../js/forschung.js";
import * as speicher from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), gegner = json("gegner");

// ---------- 190: Kampf ----------
function kampf({ schaden, za = "steinzeit", tempo = 0, fae }) {
  const e = [], seite = { kampf: { stufe: 5, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner[za], schaden: () => schaden, maxLeben: () => 1e30, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => tempo, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 1, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (art, g) => e.push([art, g]),
    faehigkeiten: () => fae || ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  return { k, e, seite };
}
{
  // Messen leert die Effekte nicht, Zeichnen schon.
  const { k } = kampf({ schaden: 1 });
  k.bossStarten();
  for (let i = 0; i < 300; i++) k.schritt(0.1), k.zustand(true);
  assert.ok(k.zustand().effekte.some((x) => x.was === "krit" && x.g.boss));
  assert.equal(k.zustand().effekte.length, 0);
}
{
  // Der letzte Treffer einer Welle bleibt über den Wellenwechsel erhalten und zeigt auf den gefallenen Gegner.
  const { k, seite } = kampf({ schaden: 1e20 });
  k.zustand();
  while (seite.kampf.stufe < 6) k.schritt(0.1);
  const z = k.zustand(), krit = z.effekte.filter((x) => x.was === "krit");
  assert.ok(krit.length && krit.every((x) => x.g.leben <= 0 && !z.gegner.includes(x.g)));
}
{
  // Ein Boss meldet genau einmal „sieg“; daran hängt die Beute (js/main.js würfelt nur dort).
  const { k, e } = kampf({ schaden: 1e20 });
  k.bossStarten();
  for (let i = 0; i < 400 && !e.some((x) => x[0] === "bossSieg"); i++) k.schritt(0.1);
  assert.equal(e.filter((x) => x[0] === "sieg" && x[1].boss).length, 1);
  assert.equal(readFileSync(new URL("../js/main.js", import.meta.url), "utf8").match(/bauplaene\.sieg\(/g).length, 1);
}
{
  // Betäuben dauert Sekunden: Auch ein schneller Mech schießt in dieser Zeit nicht.
  const { k } = kampf({ schaden: 1, za: "bronzezeit", tempo: 9 });
  k.bossStarten();
  let pause = 0, laengste = 0, begonnen = false;
  for (let i = 0; i < 600; i++) {
    k.schritt(0.05);
    const schuss = k.zustand().effekte.some((x) => x.was === "krit");
    begonnen = begonnen || schuss;
    pause = schuss ? 0 : pause + 0.05;
    if (begonnen) laengste = Math.max(laengste, pause);
  }
  assert.ok(laengste >= 0.9 && laengste < 1.4, "Pause " + laengste);
}

{
  // Fähigkeiten laden über kurze Wellen hinweg auf (vorher setzte jede Welle die Abklingzeit zurück).
  const s = speicher.neueSeite("steinzeit");
  const fae = faehigkeitenSystem({ daten: () => json("faehigkeiten"), seite: () => s, seltenheiten: () => json("waffen").seltenheiten, zeitalterNummer: () => 1, level: () => 99, angriffPlaetze: () => 5, bezahlen: () => true, seitenName: () => "gut", grundSchaden: () => 1 });
  const pauseWar = einst.kampf.lauf.portalPause;
  einst.kampf.lauf.portalPause = null; // der Test braucht viele kurze Wellen, die Zufalls-Ruhe macht daraus Glückssache
  const { k, e } = kampf({ schaden: 1e20, tempo: 9, fae });
  let zauber = 0;
  for (let i = 0; i < 400; i++) k.schritt(0.1), (zauber += k.zustand().effekte.filter((x) => x.art === "heldZauber" && x.was === "zauber").length);
  // ein Schuss aus dem Lager, der Nachbau (mindestens 5 Minuten) läuft über die Wellen weiter
  assert.ok(e.length > 20 && zauber === 1 && Object.values(s.faehigkeiten.raketen.bau).some((x) => x > 20), "Fähigkeiten: " + zauber);
  einst.kampf.lauf.portalPause = pauseWar;
}

// ---------- 191: Geld ----------
{
  const s = { waehrungen: { a: 1000, b: 5 }, haushalt: { schulden: 100 }, trading: { positionen: [{ einsatz: 1e30, einstieg: 50 }] } };
  assert.equal(umtauschen(s, "a", "b", 0.2), 200);
  assert.deepEqual([s.waehrungen.a, s.waehrungen.b, s.haushalt.schulden, s.trading.positionen[0].einstieg], [0, 205, 20, 50]);
  assert.ok(Math.abs(s.trading.positionen[0].einsatz / 2e29 - 1) < 1e-9);
}
function farm(geld, offen) {
  const daten = json("farm"), r = { geld, btc: 0, meldungen: [] };
  const s = speicher.neueSeite("digital");
  s.farm.rechner = { [daten.farm.rechner[0].id]: 2 };
  s.farm.letzter = s.btcMarkt.letzter = 1;
  r.f = farmSystem({ daten: () => daten, seite: () => s, zeitalterNummer: () => 12, tech: () => 0, jetzt: () => r.jetzt, guthaben: () => r.geld, btcOffen: () => offen, eventStunden: () => 0, bezahlen: (n) => r.geld >= n && ((r.geld -= n), true), gutschreiben() {}, btcVerteilt: () => 0, maxBtc: () => 21e6, btcGeben: (n) => (r.btc += n), meldung: (t) => r.meldungen.push(t) });
  r.s = s;
  return r;
}
{
  const stunde = 3600000, voll = farm(1e12, true), strom = voll.f.stromProStunde();
  const teil = farm(strom / 4, true), leer = farm(0, true);
  for (const x of [voll, teil, leer]) (x.jetzt = 1 + stunde), x.f.schritt(x.jetzt);
  assert.ok(voll.btc > 0 && strom > 0);
  assert.ok(Math.abs(teil.btc / voll.btc - 0.25) < 1e-6);
  assert.deepEqual([teil.geld, leer.btc, voll.f.stromFehlt(), teil.f.stromFehlt()], [0, 0, false, true]);
}
for (const offen of [false, true]) {
  const x = farm(1e12, offen);
  for (let t = 1; t < 2000; t++) (x.jetzt = 1 + t * 3600000), x.f.schritt(x.jetzt);
  assert.equal(x.meldungen.length, 0); // seit 29.12. keine Crash-Meldungen mehr, der Kurs steht in handel.js
}

// ---------- 192: Zeitreise ----------
{
  const st = speicher.neuerStand("steinzeit");
  st.seiten.gut.endbossBesiegt = true;
  const zurueck = JSON.parse(JSON.stringify(st));
  assert.equal(speicher.pruefen(zurueck), null);
  assert.equal(zurueck.seiten.gut.endbossBesiegt, true);
  // Dass die Zeitreise den Sieg behält, prüft zeitreise.test.mjs.
}

// ---------- 194: nicht lesbarer Stand ----------
{
  const KEY = "the-game-spielstand";
  const lager = (voll) => Object.create({ getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }, setItem(k, v) { if (voll) throw new Error("voll"); this[k] = String(v); }, removeItem(k) { delete this[k]; } });
  const neu = speicher.neuerStand("steinzeit");
  const zuNeu = JSON.stringify({ ...neu, version: 999 });
  for (const text of ["{kaputt", zuNeu, "null"]) {
    globalThis.localStorage = lager(false);
    localStorage[KEY] = text;
    assert.equal(speicher.laden(), null);
    assert.equal(speicher.unlesbarerStand().gesichert, true);
    speicher.speichern(speicher.neuerStand("steinzeit"));
    assert.equal(speicher.unlesbarText(), text);
    assert.ok(speicher.laden());
    assert.equal(speicher.unlesbarerStand(), null);
  }
  globalThis.localStorage = lager(true); // Speicher voll: nicht gesichert, main.js sperrt dann das Speichern
  Object.defineProperty(localStorage, KEY, { value: zuNeu, enumerable: true });
  assert.equal(speicher.laden(), null);
  assert.equal(speicher.unlesbarerStand().gesichert, false);
  assert.equal(speicher.unlesbarText(), zuNeu);
}

// ---------- 195: rote Zahl nur, wenn etwas erforschbar ist ----------
{
  const st = neueForschung(), fo = forschungSystem({ stand: () => st, hatPlan: () => true, kosten: () => 1, guthaben: () => 3, bezahlen: () => true });
  assert.ok(fo.moeglich());
  st.stufen[0].fill(12);
  assert.ok(!fo.moeglich());
  st.za = 2;
  assert.ok(fo.moeglich());
}
// ---------- Tester 29.12.: Turm-Meldung nie über Fenstern, Strom ohne Rechner nicht „−0“ ----------
{
  const lies = (d) => readFileSync(new URL("../js/" + d, import.meta.url), "utf8");
  const zweig = lies("main.js").match(/if \(name === "kosmosWelle"\) \{([\s\S]*?)return;/)[1];
  const lauf = (fenster) => { let n = 0; new Function("gegner", "document", "kurzMeldung", "daten", zweig)({ welle: 30, mult: 1 }, { querySelector: () => fenster }, () => n++, { einstellungen: {} }); return n; };
  assert.deepEqual([lauf(null), lauf({})], [1, 0]);
  const ui = lies("artefakt-ui.js"), preis = ui.match(/const preisText = (.*);/)[1], strom = ui.match(/"Geld fehlt" : (kosten .*\/ Std\.")\);/)[1];
  const text = (kosten) => new Function("kosten", "zahl", "const preisText = " + preis + "; return " + strom)(kosten, (x) => "" + Math.round(x));
  assert.deepEqual([text(0), text(0.25), text(500)], ["0 / Std.", "−0,25 / Std.", "−500 / Std."]);
}
console.log("ok");

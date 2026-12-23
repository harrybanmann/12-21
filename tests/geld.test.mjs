// Geld je Zeitalter: alte Spielstände behalten den Wert ihres Geldes, Umstellung läuft nur einmal; Beute einer Stufe verfällt beim Neustart.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { geldDaten, geldFaktor, geldUmstellen } from "../js/geld.js";
import { kampfSystem } from "../js/kampf.js";
import { neueSeite, neuerStand, pruefen } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const laden = () => Object.fromEntries(["einstellungen", "zeitalter", "gegner", "haushalt", "farm", "bitcoin"].map((n) => [n, json(n)]));
const roh = laden(), d = geldDaten(laden());
assert.ok(Math.abs(geldFaktor(2) - 9.3132) < 1e-3);
const s = neueSeite("digital");
delete s.geldV;
s.waehrungen = { "digital-geld": 1e6, [roh.zeitalter[0].waehrung.id]: 5 };
const id12 = roh.zeitalter[11].id;
s.zeitalter = id12;
s.haushalt.schulden = 10;
s.trading.positionen = [{ einsatz: 100, einstieg: 50 }];
geldUmstellen(s, d.zeitalter);
const einmal = JSON.stringify(s);
geldUmstellen(s, d.zeitalter);
assert.equal(JSON.stringify(s), einmal);
assert.equal(s.waehrungen[roh.zeitalter[0].waehrung.id], 5);
// Wert in ₿ und Kaufkraft bleiben gleich.
assert.ok(Math.abs((s.waehrungen["digital-geld"] * d.zeitalter[11].waehrung.btcProStueck) / (1e6 * roh.zeitalter[11].waehrung.btcProStueck) - 1) < 1e-9);
assert.ok(Math.abs(s.waehrungen["digital-geld"] / d.farmIn(12).farm.rechner[0].preis - 1e6 / roh.farm.farm.rechner[0].preis) < 1e-6);
assert.ok(Math.abs(d.haushaltIn(12).firma.gruenden / roh.haushalt.firma.gruenden / geldFaktor(12) - 1) < 1e-9);
assert.equal(d.gegner[roh.zeitalter[0].id].boss.beute, roh.gegner[roh.zeitalter[0].id].boss.beute);
assert.equal(neueSeite("steinzeit").geldV, 2);
const st = neuerStand("steinzeit");
assert.equal(pruefen(st), null);
assert.equal(st.seiten.gut.geldV, 2);

// Beute-Fehler: Reste aus Zeitalter 12 dürfen nach der Zeitreise nicht ausgezahlt werden.
let za = 12, xpNachher = 0, nachher = false, stark = 1e30;
const seite = { kampf: { stufe: 90, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
const k = kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => d.gegner[d.zeitalter[za - 1].id], schaden: () => stark, maxLeben: () => 1e40, schlagZeit: () => 1,
  einstellungen: () => d.einstellungen, lauf: () => d.einstellungen.kampf.lauf, tempo: () => 0, wellen: () => d.einstellungen.kampf.wellen, bossRegeln: () => d.einstellungen.kampf.boss, zeitalterNummer: () => za,
  kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 10, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
  gutschreiben() {}, xpGeben: (n) => nachher && (xpNachher = Math.max(xpNachher, n)), hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
while (seite.kampf.stufe < 95) k.schritt(0.1);
za = 1;
seite.kampf = { stufe: 1, welle: 1, raten: {}, rate: 0 };
k.neuStarten();
nachher = true;
let letztes = 1;
for (let i = 0; i < 3000; i++) {
  k.schritt(0.1);
  assert.ok(seite.kampf.stufe - letztes <= 1, "Level übersprungen"); // FRAGE-156
  letztes = seite.kampf.stufe;
}
assert.ok(seite.kampf.stufe > 1);
assert.ok(xpNachher > 0 && xpNachher < 1e5, "Reste ausgezahlt: " + xpNachher);
// Der Zeitalter-Boss trifft um bossSchadenMal stärker, normale Gegner nicht.
const staffel = d.einstellungen.kampf.gegnerJeZeitalter, mal = staffel.bossSchadenMal;
assert.equal(mal.length, 12);
const treffer = () => (k.neuStarten(), k.schritt(0.01), k.zustand().gegner[0].schaden);
const bossTreffer = () => (k.bossStarten(), k.zustand().gegner[0].schaden);
stark = 0;
seite.kampf.stufe = 99; // beide Messungen auf demselben Level
const mit = [treffer(), bossTreffer()];
delete staffel.bossSchadenMal;
const ohne = [treffer(), bossTreffer()];
assert.equal(mit[0], ohne[0]);
assert.ok(Math.abs(mit[1] / ohne[1] - mal[0]) < 1e-9);

// „Erholung“ darf auch auf Höchststufe (Zeitalter 12) nur langsam heilen, sonst ist der Held unverwundbar.
const erholung = json("upgrades").find((u) => u.id === "regeneration");
assert.ok(erholung.wertProStufe * erholung.maxStufe * 12 <= 0.06 + 1e-9);
console.log("ok");

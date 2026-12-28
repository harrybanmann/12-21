import assert from "node:assert";
import { UEBER, ueberLaden, ueberSchritt, ueberStand, ueberTempo, ueberZuenden } from "../js/neu.js";

const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
// Zählt in Kampf-Zeit: Nur ueberSchritt lässt die Uhr laufen, echte Zeit allein ändert nichts
assert.equal(ueberTempo(0.5), 0.5, "ohne laufende Überladung unverändert");
assert.equal(ueberZuenden(), false, "am Anfang leer");
ueberSchritt(UEBER.laden - 1);
assert.equal(ueberZuenden(), false);
ueberSchritt(1);
assert.equal(ueberZuenden(), true);
assert.equal(ueberTempo(0.5), 2, "heiß: (1 + 0,5) verdoppelt");
ueberSchritt(1000);
assert.deepEqual(ueberStand(), { heiss: true, rest: 5000 });
assert.equal(ueberZuenden(), false, "nicht doppelt");
ueberSchritt(6000); // 5 s Rest-Hitze, 1 s zählt schon zum Laden
assert.deepEqual(ueberStand(), { heiss: false, rest: UEBER.laden - 1000 });
ueberSchritt(UEBER.laden);
assert.equal(ueberZuenden(), true);
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert.ok(/ueberSchritt\(d \* 1000\);\s+kampf\.schritt\(d\);/.test(main), "gleiche Uhr wie der Kampf");
// Energie-Schub von selbst: ab 10 Energie, nur einer zugleich, nie ohne laufenden Kampf
const schub = (wert, rest) => {
  const en = { wert }, n = [];
  new Function("daten", "stand", "tempoRest", "tempoDauer", "tagZaehlen", "sichern", main.match(/function schubStarten\(\) \{[\s\S]*?\n\}/)[0] + "schubStarten();")({ einstellungen: json("einstellungen") }, { gemeinsam: { energie: en } }, () => rest, () => 300, (a) => n.push(a), () => {});
  return [en.wert, n.length, en.tempoBis > Date.now()];
};
assert.deepEqual(schub(9, 0), [9, 0, false]);
assert.deepEqual(schub(10, 0), [0, 1, true]);
assert.deepEqual(schub(50, 5), [50, 0, false], "läuft schon einer");
assert.ok(main.includes("if (!steht && !document.hidden) schubStarten();"));
const { TOENE } = await import("../js/ton.js");
const waffen = Array.from({ length: 11 }, (_, i) => JSON.stringify(TOENE["waffe" + (i + 2)]));
assert.equal(new Set(waffen).size, 11, "jede Waffe ihr eigener Ton");
console.log("ok");

// Ohne Knopf (Harry 28.12.2026): Der Kampf meldet, wann sich die Überladung lohnt: Waffe schießt und es ist mehr als zwei Schüsse zu tun
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
const einst = json("einstellungen"), gegner = json("gegner");
const lohnt = (schaden, boss) => {
  const seite = { kampf: { stufe: 5, welle: 1, raten: {}, rate: 0 }, traenke: 0, dungeons: {} }, l = [];
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => schaden, maxLeben: () => 1e12, schlagZeit: () => 1,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, ueberLaden, heiss: (x) => (l.push(x), x && ueberZuenden(), 1), wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 1, magazin: 10, nachladen: 3, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, meldung() {}, zaehlen() {}, geaendert() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {},
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  if (boss) k.bossStarten();
  for (let i = 0; i < 200; i++) k.schritt(0.05);
  return l;
};
const zaeh = lohnt(0.001);
assert.equal(zaeh[0], false, "noch kein Gegner in Reichweite");
assert.ok(zaeh.includes(true), "zündet im laufenden Kampf");
assert.ok(!lohnt(1e9).includes(true), "nicht, wenn ein Schuss reicht");
// Harry 28.12.2026: Beim Start des Boss-Kampfs ist sie immer geladen und zündet dort von selbst, in Wellen lädt der Start nichts
ueberSchritt(UEBER.heiss);
ueberLaden();
ueberZuenden();
ueberSchritt(UEBER.heiss);
assert.equal(ueberStand().rest, UEBER.laden, "leer vor dem Boss");
lohnt(0.001);
assert.equal(ueberStand().heiss, false, "Welle: leer bleibt leer");
lohnt(0.001, true);
assert.equal(ueberStand().heiss, true, "Boss: gezündet");
// Früher ausgeschaltetes AUTO hat keine Wirkung mehr: Der Schalter wird nirgends gelesen
assert.ok(!["main", "faehigkeiten", "artefakt-ui"].some((n) => readFileSync(new URL("../js/" + n + ".js", import.meta.url), "utf8").includes("skillAuto")));
console.log("ok ohne Knopf");

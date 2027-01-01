// Wartezeit je Geld-Upgrade (31.12.2026): Zeiten je Stufe, Ablauf, Speichern, Einbau in js/main.js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ausbauBuchen, ausbauDauer, bauzeit, bauSchritt, bauPruefen, kategorie, restKurz } from "../js/bauzeit.js";
import { neuerStand, alsText, ausText } from "../js/speicher.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const zeiten = JSON.parse(lies("data/einstellungen.json")).bauzeit, main = lies("js/main.js");
assert.equal(zeiten.length, 12);
assert.deepEqual([0, 11, 12, 143].map((st) => bauzeit(zeiten, st)), [5, 7200, 5, 7200]); // neue Stufe 1, 12, 13, 144

const lauf = { keule: 5, fell: 20 };
assert.deepEqual(bauSchritt(lauf, 4), []);
assert.deepEqual(bauSchritt(lauf, 1), ["keule"]);
assert.deepEqual(bauSchritt(lauf, 3600), ["fell"]);
assert.deepEqual(bauSchritt(lauf, 3600), [], "nur einmal fertig");
assert.deepEqual(bauPruefen({ keule: 3, fell: -1, fremd: 5, tempo: 1e99, krit: "x" }, ["keule", "fell", "tempo", "krit"]), { keule: 3, tempo: 7200 });
assert.deepEqual([4.2, 60, 3599, 3600, 7200].map(restKurz), ["5 s", "1:00", "59:59", "1:00:00", "2:00:00"]);

// Speichern und Laden behält die Restzeit
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const s = neuerStand("steinzeit");
s.seiten.gut.upgradeLauf = { keule: 37.5 };
assert.deepEqual(ausText(alsText(s)).stand.seiten.gut.upgradeLauf, { keule: 37.5 });

// js/main.js: Start zahlt und lässt die Stufe stehen, erst bauTakt erhöht sie; laufende sind nirgends kaufbar
const teil = (n) => main.match(new RegExp("function " + n + "\\([\\s\\S]*?\\n}"))[0];
let geld = 100;
const seite = { upgrades: {}, waehrungen: {}, upgradeLauf: {} }, u = { id: "keule", maxStufe: 12 };
const welt = new Function("seite", "u", "g", "zeiten", "bauzeit", "bauSchritt", "restKurz", "kategorie", "ausbauDauer", "ausbauBuchen", `
  const stand = { gemeinsam: { ausbauLauf: null, schild: 0, bunker: [0] } }, bauteile = { evo: () => 1, muniOffen: () => 1, wert: () => 0 }, meldungen = [], kurzMeldung = (t) => meldungen.push(t), faehigkeitenZeichnen = () => {};
  ${main.match(/const AUSBAU_NAME = .*/)[0]}
  const stufe = () => seite.upgrades.keule || 0, capOf = () => 12, kosten = () => 10, guthaben = () => g.geld, waehrung = () => ({ id: "w" });
  ${main.match(/const bauLauf = [\s\S]*?const kaufbar = .*/)[0].replace("seite().", "seite.").replace("seite()", "seite")}
  const daten = { upgrades: [u], einstellungen: { bauzeit: zeiten } }, testModus = false;
  const protokoll = () => {}, upgradeName = () => "", tagZaehlen = () => {}, sprungZeigen = () => {}, anzeigeAktualisieren = () => {}, sichern = () => {};
  const $ = () => ({ hidden: true });
  ${teil("stufeBuchen").replace("seite().waehrungen[waehrung().id] = guthaben() - preis;", "g.geld -= preis;")}
  ${teil("bauTakt").replace("seite().upgrades", "seite.upgrades").replace("a, seite()", "a, seite")}
  return { stufeBuchen, bauTakt, kaufbar, warten, bauBelegt, stand, meldungen };
`);
const g = { geld };
const w = welt(seite, u, g, zeiten, bauzeit, bauSchritt, restKurz, kategorie, ausbauDauer, ausbauBuchen);
assert.equal(w.stufeBuchen(u), true);
assert.deepEqual([g.geld, seite.upgrades.keule, seite.upgradeLauf.keule], [90, undefined, 5]);
assert.equal(w.stufeBuchen(u), false, "läuft schon");
assert.equal(g.geld, 90);
assert.equal(w.stufeBuchen({ id: "fell", maxStufe: 12 }), false, "nur ein Upgrade von Waffe und Werte gleichzeitig");
// Andere Kategorien laufen daneben, jede mit ihrer eigenen Restzeit
assert.ok(!w.bauBelegt("schild") && !w.bauBelegt("bunker"));
w.warten("schild").starten(0, 1, 0); // 5 s
w.warten("bunker").starten(0, 1, 11); // 7200 s
assert.ok(w.bauBelegt("schild") && w.bauBelegt("wehr") && !w.bauBelegt("tech"));
w.bauTakt(4);
assert.equal(seite.upgrades.keule, undefined);
w.bauTakt(3600);
w.bauTakt(3600);
assert.equal(seite.upgrades.keule, 1);
assert.equal(w.kaufbar(u), true);
assert.deepEqual([w.stand.gemeinsam.schild, w.stand.gemeinsam.bunker[0], w.bauBelegt("schild"), w.bauBelegt("bunker")], [1, 1, false, false]);
assert.deepEqual(w.meldungen, ["Ausbau fertig: Schutzschild", "Ausbau fertig: Bunker"]);
// „Max kaufen“: Upgrades starten je einmal, abgelegte Raketen bleiben, solange etwas läuft
let rakete = 0;
const kauf = new Function("g", `
  const lauf = {}, bauLauf = () => lauf, guthaben = () => 1e9;
  const kaufListe = () => [
    { art: 0, jetzt: 10, gewicht: 1, preis: () => (lauf.keule ? Infinity : 10), buchen: () => (lauf.keule = 5) },
    { art: 1, jetzt: 20, gewicht: 2, spaet: true, preis: () => 20, buchen: () => ++g.rakete < 3 },
  ];
  const ton = { spielen() {} }, faehigkeitGeaendert = () => {}, upgradesZeichnen = () => {}, sichern = () => {}, kurzMeldung = () => {}, mechZeichnen = { ausruesten() {} };
  ${main.match(/const naechsterKauf = [\s\S]*?\n}\);/)[0]}
  ${teil("maxKaufen")}
  maxKaufen();
  return lauf;
`);
const zaehler = { rakete };
assert.deepEqual(kauf(zaehler), { keule: 5 });
assert.equal(zaehler.rakete, 0);
console.log("bauzeit ok");

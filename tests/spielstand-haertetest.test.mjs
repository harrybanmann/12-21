// Aufruf: node tests/spielstand-haertetest.test.mjs — alte, beschädigte und riesige Spielstände laden, ohne dass etwas verloren geht.
// tests/staende/*.json: mit dem js/speicher.js der jeweiligen Version aus der Git-Geschichte erzeugt (52ec3be, 7c749ea, 2323b5c, 4e7ec44, v172, v173, ed7da89).
// v172 hat eine eigene Mech-Farbe, v173 ist ein Endspiel-Stand (Zeitalter 12, alles hoch).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as speicher from "../js/speicher.js";
import { abwehrErstatten, geldFaktor, geldUmstellen } from "../js/geld.js";
import { fuerOnline, geladenPruefen } from "../js/onlinestand.js";
import { tonWerte } from "../js/ton.js";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const json = (f) => JSON.parse(lies(f));
const KEY = "the-game-spielstand";
const lager = (text, voll = false) => {
  const l = {};
  for (const [n, f] of Object.entries({ getItem: (k) => l[k] ?? null, removeItem: (k) => void delete l[k], setItem: (k, v) => { if (voll) throw new Error("voll"); l[k] = String(v); } })) Object.defineProperty(l, n, { value: f });
  l[KEY] = text;
  return (globalThis.localStorage = l);
};
const laden = (text) => (lager(text), speicher.laden());
const flach = (o, p = "", a = {}) => {
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) flach(v, p ? p + "." + k : k, a);
  else a[p] = o;
  return a;
};
const gleich = (a, b, ausser, was) => {
  const x = flach(a), y = flach(b);
  for (const k of Object.keys(x)) if (!ausser.test(k)) assert.ok(Object.is(x[k], y[k]), was + ": " + k + " war " + x[k] + ", jetzt " + y[k]);
};
const NIE = /^$/;

// ---------- Alte Stände ----------
// Version 23: 12-Stufen-Leitern. Die Regeln selbst prüft tests/zwoelf.test.mjs.
const zwoelf = (s) => {
  for (const seite of Object.values(s.seiten)) {
    if (!seite) continue;
    for (const [k, n] of Object.entries(seite.upgrades || {})) if (k[0] !== "_" && n && !["klick", "block", "ausweichen"].includes(k)) seite.upgrades[k] = Math.ceil((n * 6) / 5);
    if (seite.farm?.teile) speicher.farmAufZwoelf((seite.farm.strom ??= 0, seite.farm));
  }
  if (s.gemeinsam.schild === 11) s.gemeinsam.schild = 12;
  return s;
};
const VERSIONEN = ["v120", "v138", "v150", "v165", "v172", "v173", "v174"];
const WEG = /^(version|zuletztGespeichert)$|\.(schmiede|waffen|ruestung|schmuck|lager|sets)\.|\.btc\.|^gemeinsam\.mech\.lv|\.bestTempo$/; // Ausrüstung gibt es nicht mehr (V130)
const einmal = {};
for (const v of VERSIONEN) {
  const text = lies("tests/staende/" + v + ".json").trim(), s = laden(text);
  assert.ok(s, v + " lädt");
  assert.equal(speicher.unlesbarerStand(), null, v);
  gleich(zwoelf(JSON.parse(text)), s, v === "v120" ? WEG : /^(version|zuletztGespeichert)$|^gemeinsam\.figur\.farbe|\.bestTempo$/, v); // Mech-Farben gibt es nicht mehr (28.12.2026); bestTempo wird einmal auf das gemessene Tempo begrenzt (29.12.2026)
  assert.equal("farbe" in s.gemeinsam.figur, false, v);
  assert.equal(s.seiten.gut.btc.menge, { v120: 2, v173: 412345.678 }[v] ?? 1.5); // Händler-Kasse kommt dazu
  // Speichern und wieder laden ändert nichts mehr
  assert.ok(speicher.speichern(s));
  const nochmal = speicher.laden();
  gleich(s, nochmal, NIE, v + " zweites Laden");
  // Über Datei oder Text genauso
  gleich(s, speicher.ausText(speicher.alsText(s)).stand, NIE, v + " Import");
  einmal[v] = s;
}
lager(lies("tests/staende/v120.json"));
speicher.laden();
assert.equal(speicher.mechUmbau().gesichert, true); // alter Text vor dem Umbau gesichert
assert.equal(speicher.vorUmbauText(130), lies("tests/staende/v120.json"));

// Umstellungen beim Start (js/main.js): Geld behält seinen Wert, keine Upgrade-Stufe geht verloren
const zeitalter = json("data/zeitalter.json").zeitalter || json("data/zeitalter.json"), upgrades = json("data/upgrades.json").upgrades || json("data/upgrades.json");
const start = (stand) => {
  const quelle = lies("js/main.js").match(/function upgradeBaenderUebernehmen[\s\S]*?\n}/)[0];
  Function("stand", "daten", "geldUmstellen", "abwehrErstatten", quelle + "; upgradeBaenderUebernehmen()")(stand, { zeitalter, upgrades }, geldUmstellen, abwehrErstatten);
  return stand.seiten.gut;
};
for (const v of VERSIONEN) {
  const ganz = structuredClone(einmal[v]), b = start(ganz);
  assert.deepEqual([b.upgrades.faustkeil, b.upgrades.sammler, b.upgrades.beute], v === "v173" ? [144, 144, 144] : [48, 45, 38], v);
  assert.ok(b.waehrungen["rom-geld"] >= (v === "v120" ? 7.25e9 * geldFaktor(5) : 7.25e9), v);
  // Stände ab V138 ändert der Start gar nicht, und nach Speichern und zweimal Laden steht alles noch da
  if (v !== "v120") gleich(einmal[v], ganz, NIE, v + " Start");
  for (let i = 0; i < 2; i++) {
    speicher.speichern(ganz);
    const neu = speicher.laden();
    start(neu);
    gleich(ganz, neu, NIE, v + " Start und Laden " + (i + 1));
  }
  // Online-Sicherung: derselbe Stand kommt zurück
  const online = geladenPruefen(fuerOnline(ganz), ganz);
  assert.equal(online.fehler, undefined, v);
  gleich(ganz, online.stand, /^zuletztGespeichert$/, v + " Online-Sicherung");
}

// ---------- Fehlende Felder ----------
const VOLL = lies("tests/staende/v174.json").trim(), voll = laden(VOLL);
{
  const s = JSON.parse(VOLL);
  delete s.seiten.gut.upgrades._baender; // ohne die Marke würde jede Stufe durch 10 geteilt
  assert.equal(start(laden(JSON.stringify(s))).upgrades.faustkeil, 48);
}

// ---------- Jedes Feld einzeln beschädigt: lädt immer, und der Rest bleibt ----------
const pfade = [];
(function geh(o, p) {
  for (const k of Object.keys(o)) {
    pfade.push([...p, k]);
    if (o[k] && typeof o[k] === "object") geh(o[k], [...p, k]);
  }
})(JSON.parse(VOLL), []);
// Nicht ersetzbar: Dann bleibt der ganze Text gesichert. „version“ entscheidet über alte Umbauten.
const GRUND = /^(spiel|version|seiten|seiten\.gut)$/;
const MUELL = [undefined, null, "abc", 7, -5, [], [null], {}, 1e308, "UNENDLICH", true];
let laeufe = 0;
for (const p of pfade)
  for (const w of MUELL) {
    const s = JSON.parse(VOLL), name = p.join("."), was = name + " = " + JSON.stringify(w);
    let o = s;
    for (const k of p.slice(0, -1)) o = o[k];
    if (w === undefined) delete o[p.at(-1)];
    else o[p.at(-1)] = w;
    const text = JSON.stringify(s).replace('"UNENDLICH"', "1e999");
    const n = laden(text);
    laeufe++;
    if (GRUND.test(name)) {
      if (!n) assert.ok(speicher.unlesbarText() === text || speicher.vorUmbauText(51) === text, was + ": Text gesichert");
      continue;
    }
    assert.ok(n, was + " lädt");
    if (speicher.unlesbarerStand()) assert.equal(speicher.unlesbarText(), text, was + ": Original gesichert");
    // Die großen Dinge außerhalb des beschädigten Fachs sind alle noch da
    const fach = p.slice(0, p[0] === "seiten" ? 3 : 2).join(".");
    const ab = { "gemeinsam.forschung": /^gemeinsam\.(forschung|bauplaene)/, "gemeinsam.zieldrohne": /^gemeinsam\.(zieldrohne|ziel2|drohne\.alt)/, gemeinsam: /^gemeinsam/, "seiten.gut.kampf": /^seiten\.gut\.(kampf|bestTempo)/ }[fach] || new RegExp("^" + fach.replaceAll(".", "\\."));
    gleich(voll, n, ab, was);
    for (const [k, x] of Object.entries(flach(n))) assert.ok(typeof x !== "number" || Number.isFinite(x), was + ": " + k + " ist " + x);
    assert.doesNotThrow(() => tonWerte(n.gemeinsam.einstellungen.ton), was);
    assert.ok(n.gemeinsam.bauplaene.nachholen <= 144, was);
    // und er übersteht das nächste Speichern
    speicher.speichern(n);
    assert.ok(speicher.laden(), was + " zweites Laden");
  }
assert.ok(laeufe > 5000);

// Ein unbekanntes Zeitalter fällt auf das höchste erreichte zurück, nicht auf Zeitalter 1
for (const z of [null, "abc"]) {
  const s = JSON.parse(VOLL);
  s.seiten.gut.zeitalter = z;
  assert.equal(start(laden(JSON.stringify(s))).zeitalter, zeitalter[4].id);
}
// Der Import bleibt streng: ein kaputter Text ersetzt nie den guten Stand
assert.ok(speicher.ausText(VOLL.replace('"zeitalter":"rom"', '"zeitalter":5')).fehler);

// ---------- Abgeschnitten ----------
for (let n = 1; n < VOLL.length; n += 61) {
  const text = VOLL.slice(0, n);
  assert.equal(laden(text), null);
  assert.equal(speicher.unlesbarText(), text);
  speicher.speichern(speicher.neuerStand("steinzeit"));
  assert.equal(speicher.unlesbarText(), text, "bleibt auch nach dem Neustart gesichert");
  assert.ok(speicher.ausText(text).fehler);
}
// Speicher voll: nichts gesichert, main.js sperrt dann das Speichern. Das gilt auch für reparierte Stände.
lager(VOLL.replace('"zeitalter":"rom"', '"zeitalter":5'), true);
assert.ok(speicher.laden());
assert.deepEqual([speicher.unlesbarerStand().gesichert, speicher.unlesbarerStand().repariert], [false, true]);
assert.match(lies("js/main.js"), /if \(unlesbar && !unlesbar\.gesichert\) speichernGesperrt = true;/);

// ---------- Sehr große Zahlen ----------
{
  const s = laden(VOLL), b = s.seiten.gut;
  Object.assign(b, { gesamtVerdient: 1e290, bestTempo: 1e280 });
  b.waehrungen["rom-geld"] = 9.99e299;
  speicher.speichern(s);
  let n = speicher.laden().seiten.gut;
  assert.deepEqual([n.gesamtVerdient, n.bestTempo, n.waehrungen["rom-geld"]], [1e290, 1e280, 9.99e299]);
  b.waehrungen["rom-geld"] = Infinity; // wurde als null gespeichert und war danach 0
  for (const lade of [() => (speicher.speichern(s), speicher.laden()), () => speicher.ausText(speicher.alsText(s)).stand, () => (speicher.sichern(s), speicher.sicherungLaden())]) assert.equal(lade().seiten.gut.waehrungen["rom-geld"], 1e300);
}
console.log("spielstand-haertetest ok,", laeufe, "beschädigte Stände");

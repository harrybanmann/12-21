// Balancing-Paket vom 27.12.2026, Teil A: Upgrades bis Level 144, Boss-Treffer, müder Boss, Raketen-Takt.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { tagNummer } from "../js/forschung.js";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8"), json = (n) => JSON.parse(lies("data/" + n + ".json"));
const nah = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " statt " + b);

// Upgrades: echte Formel aus js/main.js
const quelle = lies("js/main.js").match(/function upgradeSumme[\s\S]*?\n}/)[0], liste = json("upgrades"), waffen = json("waffen").zusatzWerte;
const summe = (id, n) => Function("stufe", "zeitalter", quelle + "; return upgradeSumme")(() => n, () => ({ nummer: 12 }))(liste.find((u) => u.id === id));
nah(summe("tempo", 24), 1), nah(summe("tempo", 25), 1.0020833);
for (const [id, soll] of [["tempo", 1.25], ["krit", 0.69], ["raub", 0.24]]) nah(summe(id, 144), soll), nah(waffen.find((x) => x.id === id).max, soll);
nah(summe("rakete", 144), 1.2), nah(summe("panzer", 144), 0.3), nah(summe("bossjaeger", 144), 0.6);

// Boss: ein Treffer nimmt höchstens 4 % (Wut 8 %); nach 25 Tagen wird er müde, nach der ersten Zeitreise schon nach 2
const einst = json("einstellungen"), gegner = json("gegner");
function boss(tage, reisen = 0) {
  const seite = { kampf: { stufe: 99, welle: 1, raten: {}, rate: 0, bossWartet: true, ...(tage && { bossSeit: tagNummer(Date.now()) - tage }) }, traenke: 0, dungeons: {} };
  const k = kampfSystem({
    seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 0, maxLeben: () => 100, schlagZeit: () => 1, zeitreisen: () => reisen,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
    kampfWerte: () => ({ muni: {}, krit: 0, kritSchaden: 0, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {}, gegnerFaktor: () => 1e9,
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
  });
  k.neuStarten();
  k.bossStarten();
  return { k, seite };
}
const { k, seite } = boss(0);
const verluste = [];
for (let alt = 100, t = 0; t < 29; t += 0.05) {
  k.schritt(0.05);
  const l = k.zustand(true).spielerLeben;
  if (l < alt) verluste.push(alt - l);
  alt = l;
  if (verluste.length > 30 || !k.zustand(true).boss) break;
}
assert.ok(verluste.length > 3, "kein Treffer");
assert.ok(Math.max(...verluste) <= 8 + 1e-6, "Treffer " + Math.max(...verluste));
assert.ok(verluste.some((v) => Math.abs(v - 4) < 1e-6));
assert.ok(seite.kampf.bossSeit > 0);
const leben = (tage, reisen) => boss(tage, reisen).k.zustand(true).gegner[0].maxLeben;
nah(leben(25) / leben(0), 1), nah(leben(27) / leben(0), 0.9), nah(leben(90) / leben(0), 0.5), nah(leben(2, 1) / leben(0), 1), nah(leben(4, 1) / leben(0), 0.8), nah(leben(90, 1) / leben(0), 0.2);

// Raketen: je Art höchstens alle 12 Sekunden, zwischen zwei Raketen 1,5 Sekunden, Überschuss wird Schaden
const daten = json("faehigkeiten");
function raketen(takt) {
  const f = faehigkeitenSystem({ daten: () => daten, seltenheiten: () => json("waffen").seltenheiten, seite: () => s, level: () => 1, angriffPlaetze: () => 5, takt: () => takt, grundSchaden: () => 1 });
  const s = { faehigkeiten: { raketen: { stufe: Array.from({ length: 24 }, (_, i) => (i < 12 ? 0 : -1)), an: [0, 5, 11], plaetze: 6, frei: 6, werkstatt: 12 } } }, zeiten = [];
  let schaden = 0, t = 0;
  const kampf = { ziele: () => [{ leben: 1e9 }], treffen: (m, id) => ((schaden += m), zeiten.push(t)), heilen() {}, zeigen() {}, voll: () => true };
  for (; t < 600; t += 0.1) f.schritt(0.1, kampf);
  return { zeiten, schaden };
}
const langsam = raketen(1), schnell = raketen(4);
assert.ok(schnell.zeiten.every((t, i) => !i || t - schnell.zeiten[i - 1] > 1.4));
assert.ok(schnell.zeiten.length <= 3 * (600 / 12 + 3), "zu viele Raketen: " + schnell.zeiten.length);
assert.ok(Math.abs(schnell.schaden / langsam.schaden - 4) < 0.5, "Schaden ×" + schnell.schaden / langsam.schaden);
console.log("ok");

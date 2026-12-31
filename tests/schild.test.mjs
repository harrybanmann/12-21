// Schutzschild (Harry 28.12.2026): fängt Treffer zuerst ab, lädt nach 2 s ohne Treffer, voll nach 2 weiteren.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kampfSystem } from "../js/kampf.js";
import { schildSystem, schildPruefen } from "../js/schild.js";
import { neuerStand, alsText, ausText } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const einst = json("einstellungen"), gegner = json("gegner"), zeitalter = json("zeitalter").zeitalter || json("zeitalter"), d = einst.schild;
const nah = (a, b, was) => assert.ok(Math.abs(a - b) < 1e-6, was + ": " + a + " statt " + b);

// Zahlen: 12 Stufen, alles steigt (die letzten zwei teilen Preis und Zeitalter)
for (const l of [d.anteile, d.preise, d.abZeitalter]) {
  assert.equal(l.length, 12);
  l.forEach((x, i) => assert.ok(!i || x > l[i - 1] || (i === 11 && x === l[i - 1])));
}
assert.equal(d.abZeitalter[0], 2);
assert.deepEqual([undefined, "x", -3, 4.9, 99].map(schildPruefen), [0, 0, 0, 4, 12]);

// Kaufen: Bauplan, Zeitalter und Geld
let stufe = 0, geld = 0, za = 1;
const s = schildSystem({ stufe: () => stufe, setzen: (n) => (stufe = n), daten: () => d, hoechstes: () => za, guthaben: () => geld, bezahlen: (p) => geld >= p && ((geld -= p), true) });
geld = 1e30;
assert.deepEqual([s.hatPlan(), s.kaufen()], [false, false]); // Zeitalter 1: kein Bauplan
za = 2;
geld = d.preise[0] - 1;
assert.equal(s.kaufen(), false);
geld = d.preise[0];
assert.ok(s.baubar() && s.kaufen());
assert.deepEqual([stufe, geld, s.anteil()], [1, 0, d.anteile[0]]);
geld = 1e30;
assert.equal(s.kaufen(), false); // Stufe 2 erst später
za = 12;
while (s.kaufen());
assert.deepEqual([stufe, s.fertig(), s.baubar()], [12, true, false]);

// Alter Spielstand ohne Schild lädt, kaputte Werte werden begrenzt, bossTod bleibt
const alt = neuerStand("steinzeit");
delete alt.gemeinsam.schild;
assert.equal(ausText(alsText(alt)).stand.gemeinsam.schild, 0);
alt.gemeinsam.schild = 999;
alt.seiten.gut.kampf.bossTod = { dauer: 12, schild: 0.05 };
const neu = ausText(alsText(alt)).stand;
assert.equal(neu.gemeinsam.schild, 12);
assert.deepEqual(neu.seiten.gut.kampf.bossTod, { dauer: 12, schild: 0.05 });

// Kampf: der Gegner trifft nur, solange „trifft“ an ist
function kampf(schild, extra = {}) {
  Math.random = () => 0.5;
  const w = { trifft: true, schaden: 1, seite: { kampf: { stufe: 1, welle: 1, raten: {}, rate: 0 }, traenke: 0 }, schild };
  const k = kampfSystem({
    seite: () => w.seite, seitenName: () => "gut", gegnerDaten: () => gegner[zeitalter[1].id], schaden: () => 0, maxLeben: () => 1000, schlagZeit: () => 1, zeitreisen: () => 0,
    einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 2,
    kampfWerte: () => ({ art: "nah", muni: {}, krit: 0, raub: 0, regeneration: 0, magazin: 10, nachladen: 1, ablenkung: w.trifft ? 0 : 1 }),
    gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis() {}, gegnerFaktor: () => 1,
    schutz: () => w.schaden, bossKraft: () => 100, schild: () => w.schild,
    faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }), ...extra,
  });
  // läuft, bis die Bedingung gilt
  const bis = (f, max = 60) => {
    for (let t = 0; t < max; t += 0.1) {
      k.schritt(0.1);
      const z = k.zustand();
      if (f(z)) return t + 0.1;
    }
    assert.fail("Bedingung nie erreicht");
  };
  k.neuStarten();
  return { w, k, bis };
}
const voll = { stufe: 12, anteil: 0.15, warten: 2, laden: 2 };
{
  const { w, k, bis } = kampf(voll);
  bis((z) => z.schild.voll < 1);
  let z = k.zustand(true);
  assert.equal(z.spielerLeben, 1000, "Schild fängt den ersten Treffer ganz ab");
  assert.equal(z.schild.leben, 150);
  // Ruhe: 2 Sekunden nichts, dann in 2 Sekunden voll
  w.trifft = false;
  const fehlt = 1 - z.schild.voll, tLaden = bis((x) => x.schild.laedt), tVoll = bis((x) => x.schild.voll >= 1);
  assert.ok(tLaden > 1.75 && tLaden < 2.25, "laden nach " + tLaden);
  assert.ok(Math.abs(tVoll - 2 * fehlt) < 0.35, "voll nach " + tVoll);
  // Großer Treffer: Schild bricht, der Rest geht auf das Leben
  w.schaden = 200 / (150 * fehlt); // zusammen 200, der Schild hält 150
  w.trifft = true;
  bis((x) => x.schild.voll === 0);
  nah(k.zustand(true).spielerLeben, 950, "der Rest geht auf das Leben");
  // Neustart füllt ihn wieder
  k.neuStarten();
  assert.equal(k.zustand(true).schild.voll, 1);
}
{ // ohne Schild wie bisher
  const { w, k, bis } = kampf({ stufe: 0, anteil: 0 });
  bis((z) => z.spielerLeben < 1000);
  assert.equal(k.zustand(true).schild, null);
}
{ // Boss: Tod merkt sich den Schild, ein besserer Schild hilft beim Hinweis „noch zu schwach“, bei abgelaufener Zeit nicht
  const { w, k, bis } = kampf({ stufe: 1, anteil: 0.05, warten: 2, laden: 2 });
  w.schaden = 1e6;
  k.bossStarten();
  assert.equal(k.zustand(true).schild.voll, 1);
  bis((z) => !z.boss);
  const kd = w.seite.kampf;
  assert.equal(kd.bossTod.schild, 0.05);
  assert.ok(kd.bossTod.dauer > 0 && kd.bossTod.dauer <= 30);
  kd.bossKraft = 105;
  assert.equal(k.zustand(true).bossSchwach, true);
  kd.bossTod.dauer = 15;
  w.schild = voll;
  assert.equal(k.zustand(true).bossSchwach, false); // 100 × 1,15 / 1,05 = 109,5
  kd.bossTod.dauer = 30; // starb kurz vor Schluss: länger leben hilft nicht
  assert.equal(k.zustand(true).bossSchwach, true);
  w.trifft = false;
  k.bossStarten();
  bis((z) => !z.boss);
  assert.equal(kd.bossTod, undefined, "Zeit um: kein bossTod");
}
nah(d.anteile[11], 0.15, "höchste Stufe");
console.log("ok schild");
// Der Schild wird auf der Bühne wirklich gemeldet und gezeichnet (beim Zusammenführen fast verloren gegangen)
{
  const { readFileSync } = await import("node:fs");
  const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
  for (const t of ["schildStand(o.schild)", "schildMal()}", "schildModul()}", "schildSchritt(dt);", "if(w.schild)return;"]) if (!b.includes(t)) throw new Error("Bühne ohne " + t);
}

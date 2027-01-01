// V150: Drohne, gemischte Munition, sichere Baupläne dafür, Dividenden-Grenze.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { drohnenSystem, drohnePruefen } from "../js/drohne.js";
import { bauteilSystem, mechPruefen, muniMischen, MUNITION } from "../js/bauteile.js";
import { bauplanSystem, neueBauplaene } from "../js/bauplaene.js";
import { farmSystem } from "../js/farm.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const einst = json("einstellungen"), nah = (a, b) => assert.ok(Math.abs(a / b - 1) < 1e-9, a + " statt " + b);
{
  assert.deepEqual([drohnePruefen(), drohnePruefen({ stufe: 999 }), drohnePruefen({ stufe: "x" })].map((d) => [d.evo, d.lv[0], d.stufe]), [[1, 0, 1], [12, 12, 144], [1, 0, 1]]);
  // Alter Stand: kein Verlust, Stufe 30 wird Evo 3 mit allen zwölf auf 6; volle 12 bleiben erst mit Bauplan in der nächsten Evo
  assert.deepEqual([drohnePruefen({ stufe: 30 }).evo, drohnePruefen({ stufe: 30 }).lv[11], drohnePruefen({ stufe: 24 }).evo, drohnePruefen({ stufe: 24 }).lv[0]], [3, 6, 2, 12]);
  let geld = 1e30, plaene = 1;
  const st = drohnePruefen(), kosten = (l, e) => l + 100 * e;
  const d = drohnenSystem({ stand: () => st, daten: () => einst.drohne, kosten, plaene: () => plaene, bezahlen: (n) => (geld >= n ? ((geld -= n), true) : false) });
  assert.deepEqual([d.evo(), d.level(), d.geld()], [1, 0, 0]);
  nah(d.preis(0), (3 * kosten(2, 1)) / 12);
  for (let i = 0; i < 12; i++) assert.equal(d.bauen(i, 99), 12);
  assert.deepEqual([d.evo(), d.level(), d.kaufbar(0)], [1, 12, 0]); // ohne Bauplan bleibt sie bei Evo 1
  nah(d.geld(), (143 * einst.drohne.geldJeStufe) / 12);
  plaene = 2;
  assert.deepEqual([d.evo(), d.level(), d.kaufbar(0)], [2, 0, 1]);
  geld = 0;
  assert.equal(d.bauen(0), 0);
  geld = 1e30;
  plaene = 12;
  while (!d.fertig()) for (let i = 0; i < 12; i++) d.bauen(i, 12);
  nah(d.geld(), 143 * einst.drohne.geldJeStufe); // Endwirkung wie früher
  nah(d.bauplaene(), 143 * einst.drohne.plaeneJeStufe);
  assert.equal(st.stufe, 144);
}
{
  // Neueste voll, ältere 30 %; ein weiterer Gegner bekommt nie mehr als den vollen Schaden.
  const alle = muniMischen(MUNITION.map((m, i) => [m.werte, i === 11 ? 1 : 0.3]));
  nah(alle.stoss, 0.006);
  assert.equal(alle.hinrichten, 0.2);
  nah(alle.nachbar[0], 0.3 + 0.105 + 0.15 + 0.3);
  nah(alle.nachbar[1], 0.3);
  assert.equal(muniMischen([[{ weitere: 1, anteil: 1 }, 1], [{ weitere: 1, anteil: 1 }, 0.3]]).nachbar[0], 1);
  // Alter Stand behält seine Munition, danach zählt der Bauplan
  let plaene = 1;
  const m = mechPruefen({ evo: 5, lv: [2] }), b = bauteilSystem({ stand: () => m, muniPlaene: () => plaene });
  assert.equal(b.muniOffen(), 5);
  m.evo = 7;
  assert.equal(b.muniOffen(), 5);
  plaene = 12;
  assert.equal(b.muniOffen(), 7);
  assert.equal(mechPruefen(JSON.parse(JSON.stringify({ ...m, muniAlt: 3 }))).muniAlt, 3);
}
{
  const st = neueBauplaene(), teile = [];
  const p = bauplanSystem({ stand: () => st, daten: () => einst.bauplaene, zeitalter: () => 12, baum: () => 12, geldJeMinute: () => 1, geldGeben() {}, skills: { suche: () => [] }, teile: { suche: () => ["a"], bauplan: (id) => teile.push(id), bonus: () => 0 }, zufall: () => 0.1 });
  const stand = (za, weit) => (p.mechSchritt(za, weit), [p.munition(), p.drohnen()]);
  assert.deepEqual(stand(1, 90), [1, 1]);
  assert.deepEqual(stand(1, 91), [2, 1]);
  assert.deepEqual(stand(2, 1), [2, 2]);
  assert.deepEqual(stand(2, 91), [3, 2]);
  assert.deepEqual(stand(12, 1), [12, 12]);
  assert.deepEqual(p.sieg(3600, 100).teile.length, teile.length);
  assert.ok(teile.length > 0);
  assert.deepEqual(p.teilBoss().teile, ["a"]);
}
{
  let bekommen = 0, uhr = 1;
  const wert = json("farm").trading.werte.find((w) => w.art === "ruhig").id;
  const s = { trading: { kurse: {}, positionen: [{ wert, richtung: "long", einsatz: 1e9 }], letzter: 1, dividendeLetzter: 1 }, farm: { rechner: {}, teile: {}, strom: 0, letzter: 1 }, btcMarkt: { faktor: 1, letzter: 1 } };
  const f = farmSystem({ daten: () => json("farm"), seite: () => s, zeitalterNummer: () => 1, tech: () => 0, jetzt: () => uhr, tagesEinkommen: () => 1000, guthaben: () => 0, btcOffen: () => false, bezahlen: () => false, gutschreiben: (n) => (bekommen += n) });
  uhr += 3600000;
  f.schritt(uhr);
  nah(bekommen, 4);
}
console.log("ok");

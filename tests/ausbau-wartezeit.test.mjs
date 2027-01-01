// Harry 01.01.2027: Jeder Ausbau wartet. Je Kategorie läuft einer, verschiedene Kategorien laufen gleichzeitig.
import assert from "node:assert/strict";
import { ausbauBuchen, ausbauDauer, ausbauPruefen, kategorie } from "../js/bauzeit.js";
import { laufText } from "../js/ausbau-karte.js";
import { alsText, ausText, neuerStand } from "../js/speicher.js";
import { schildSystem } from "../js/schild.js";
import { drohnenSystem } from "../js/drohne.js";
import { zielSystem } from "../js/zieldrohne.js";
import { readFileSync } from "node:fs";
import { bauteilSystem } from "../js/bauteile.js";
import { bunkerSystem } from "../js/bunker.js";
import { haushaltSystem } from "../js/haushalt.js";
import { teileSystem } from "../js/teile.js";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";
import { farmSystem } from "../js/farm.js";
import { permaSystem } from "../js/perma.js";
import * as Rig from "../js/rigs.js";

const g = neuerStand("steinzeit").gemeinsam;
let geld = 1000, lauf = null;
const bezahlen = (p) => geld >= p && ((geld -= p), true);
const warten = (art) => ({ belegt: () => !!lauf, starten: (i, n, von) => (lauf = { art, i, n, von, rest: 5, ganz: 5 }) });
const fertig = () => (ausbauBuchen(g, lauf), (lauf = null));

// Schild: zahlt sofort, steigt erst nach der Wartezeit, nur so weit wie das Zeitalter reicht
const s = schildSystem({ stufe: () => g.schild, setzen: () => assert.fail("nicht sofort"), daten: () => ({ preise: [10, 20, 30], anteile: [0.1, 0.2, 0.3], abZeitalter: [2, 3, 9] }), hoechstes: () => 3, guthaben: () => geld, bezahlen, ...warten("schild") });
assert.equal(s.grenze(), 2);
assert.ok(s.kaufen(12));
assert.deepEqual([geld, g.schild, lauf.n], [970, 0, 2]);

// Solange etwas läuft, nimmt niemand Geld
const z = zielSystem({ stand: () => g.ziel2, kosten: () => 12, bezahlen, ...warten("ziel") });
const d = drohnenSystem({ stand: () => g.drohne, daten: () => ({ preisMal: 1 }), kosten: () => 1, plaene: () => 12, bezahlen, ...warten("drohne") });
assert.ok(!z.kaufen(1) && !d.bauen(1));
assert.equal(geld, 970);
fertig();
assert.equal(g.schild, 2);
assert.ok(z.kaufen(1, 4));
assert.deepEqual([geld, lauf.n], [966, 4]); // je Kauf ein Zwölftel
fertig();
assert.equal(g.ziel2.lv[1], 4);
assert.equal(d.bauen(5, 3), 3);
assert.deepEqual([g.drohne.lv[5], lauf.von, lauf.i], [0, 0, 5]);
fertig();
assert.equal(g.drohne.lv[5], 3);
ausbauBuchen(g, { art: "tech", i: [0, 2], n: 3 });
assert.equal(g.forschung.stufen[0][2], 3);

// Dauer, Speichern, kaputte Werte
assert.equal(ausbauDauer([5, 10, 20], 1, 3), 35);
const stand = neuerStand("steinzeit");
const alt = { art: "tech", i: [0, 2], n: 2, rest: 7.5, ganz: 15 }, schildLauf = { art: "schild", i: 0, n: 1, rest: 9, ganz: 20 };
stand.gemeinsam.ausbauLauf = { tech: alt, schild: schildLauf };
assert.deepEqual(ausText(alsText(stand)).stand.gemeinsam.ausbauLauf, { tech: alt, schild: schildLauf });
// Stand aus V216: ein einzelner Ausbau geht nicht verloren
stand.gemeinsam.ausbauLauf = alt;
assert.deepEqual(ausText(alsText(stand)).stand.gemeinsam.ausbauLauf, { tech: alt });
stand.gemeinsam.ausbauLauf = null;
assert.deepEqual(ausText(alsText(stand)).stand.gemeinsam.ausbauLauf, {});
// Ein Fenster = eine Kategorie
assert.deepEqual([["werkstatt", 0], ["wehr", 1], ["farm", "netzteil"], ["teile", "mi-regal"], ["teile", "zm-feder"], ["ziel", 2]].map((x) => kategorie(...x)), ["rakete", "bunker", "mining", "mining", "zeitmaschine", "ziel"]);
for (const x of [null, {}, { art: "fremd", i: 0, n: 1, rest: 5 }, { art: "tech", i: 3, n: 1, rest: 5 }, { art: "ziel", i: 0, n: 99, rest: 5 }, { art: "ziel", i: 0, n: 1, rest: NaN }]) assert.deepEqual(ausbauPruefen(x), {});

// Anzeige
assert.equal(laufText(null, "ziel"), null);
assert.deepEqual(laufText({ art: "ziel", i: 2, rest: 5, ganz: 20 }, "ziel", 2), { hier: true, text: "Läuft · 5 s", anteil: 75 });
assert.equal(laufText({ art: "upgrade", rest: 5 }, "ziel", 2).text, "Erst fertig warten · 5 s");

// Wirklich alles wartet (Harry 01.01.2027: „ohne Ausnahme“): zahlt beim Start genau eine Stufe, steigt erst nach der Zeit.
// Solange einer läuft, startet jede andere Kategorie, dieselbe nicht
{
  const g = neuerStand("steinzeit").gemeinsam, s = neuerStand("steinzeit").seiten.gut;
  s.faehigkeiten.raketen = { stufe: Array(24).fill(0), an: [0], plaetze: 1, frei: 1, bonus: 1, werkstatt: 0 };
  g.teile = { stufe: { "zm-kern": 11 }, plan: { "zm-kern": true }, sterne: {} };
  let geld = 1e9, lauf = null, laeufe = {};
  const api = { guthaben: () => geld, bezahlen: (p) => ((geld -= p), true), belegt: (art, i) => !!laeufe[kategorie(art, i)], starten: (art, i, von) => (lauf = laeufe[kategorie(art, i)] = { art, i, n: 1, von, rest: 5, ganz: 5 }), rabatt: () => 0, plaene: () => 144, muniPlaene: () => 12, hoechstes: () => 12, stand: () => g.mech, seite: () => s };
  const mech = bauteilSystem(api), bunker = bunkerSystem({ ...api, stand: () => g.bunker, wehr: () => g.wehr, kosten: () => 1 });
  const firma = haushaltSystem({ ...api, offen: () => true, tech: () => 0, daten: () => ({ firma: { maxStufe: 99, gruenden: 5 } }) });
  const teile = teileSystem({ ...api, stand: () => ({ gemeinsam: g }), daten: () => ({ teileKosten: Array(13).fill(7), teileProzent: Array(12).fill(1), zeitmaschine: [{ id: "zm-kern" }], mining: [] }) });
  const rak = faehigkeitenSystem({ ...api, werkstattKosten: () => 3, daten: () => JSON.parse(readFileSync(new URL("../data/faehigkeiten.json", import.meta.url))), seltenheiten: () => [], level: () => 99, angriffPlaetze: () => 0 });
  const farm = farmSystem({ ...api, tech: () => 0, zeitalterNummer: () => 12, daten: () => ({ farm: { teilKosten: { maxStufe: 12, grund: 1, faktor: 2 }, teile: [], rechner: [], energie: [] } }) });
  g.rigs.stufen[2] = 3, (g.perma.punkte = 99);
  const perma = permaSystem({ ...api, daten: () => ({ max: 12, reiter: 12, knoten: [] }), permaStand: () => g.perma }), rig = (was, i) => () => !laeufe.rig && Rig.kaufen(g.rigs, 1e9, was, i, (von) => api.starten("rig", i, von)) !== null;
  const faelle = [
    ["rig", rig("rig", 2), () => g.rigs.stufen[2], 3], ["rig", rig("familie", 13), () => g.rigs.familie, 0], ["perma", () => perma.kaufen(0, 4) === null, () => g.perma.baum[0][4], 0],
    ["teil", () => mech.bauen(0, 12).gebaut, () => g.mech.lv[0], 1], ["muni", () => mech.muniBauen(0, 0), () => g.mech.muniUp[0].lv[0], 0],
    ["bunker", () => bunker.kaufen(0), () => g.bunker[0], 0], ["wehr", () => bunker.wehrKaufen(1), () => g.wehr[1], 0],
    ["firma", () => firma.firmaAusbauen(), () => s.haushalt.firma, 0], ["teile", () => teile.ausbauen("zm-kern"), () => g.teile.stufe["zm-kern"], 11],
    ["rakete", () => rak.levelKaufen(0, 12), () => (s.faehigkeiten.raketen.up?.[0]?.lv.reduce((a, b) => a + b, 0) ?? 0), 0], ["werkstatt", () => rak.werkstattKaufen(), () => s.faehigkeiten.raketen.werkstatt, 0],
    ["farm", () => farm.teilKaufen("kuehlung") === null, () => s.farm.teile.kuehlung || 0, 0],
  ];
  for (const [art, kaufen, stufe, vorher] of faelle) {
    assert.ok(kaufen(), art + " startet");
    assert.deepEqual([lauf.art, stufe()], [art, vorher], art + " steigt nicht sofort");
    const meiner = lauf, k = kategorie(art, lauf.i);
    for (const [art2, zweiter] of faelle) {
      const vorher2 = (geld = 1e9), gleich = kategorie(art2, "zm-kern") === k;
      laeufe = { [k]: meiner }; // nur meiner läuft
      zweiter();
      if (gleich) assert.equal(geld, vorher2, art + " läuft: " + art2 + " nimmt kein Geld");
      assert.equal(laeufe[k], meiner, art2 + " überschreibt " + art + " nicht");
      assert.equal(Object.keys(laeufe).length, gleich ? 1 : 2, art + " und " + art2);
    }
    assert.deepEqual(ausbauPruefen(meiner)[k], { art, i: meiner.i, n: 1, rest: 5, ganz: 5 }, art + " übersteht Laden");
    ausbauBuchen(g, meiner, s);
    laeufe = {};
    assert.equal(stufe(), vorher + 1, art + " genau eine Stufe");
  }
  assert.ok(!g.teile.plan["zm-kern"], "Bauplan verbraucht");
  assert.deepEqual(ausbauPruefen({ art: "farm", n: 1, rest: 5 }), {});
  g.mech.lv = Array(12).fill(12), (g.mech.lv[3] = 11);
  ausbauBuchen(g, { art: "teil", i: 3, n: 1 });
  assert.deepEqual([g.mech.evo, g.mech.lv[3]], [2, 1], "letztes Teil fertig: nächste Evo");
}
console.log("ok: Ausbau wartet");

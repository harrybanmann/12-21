// Aufruf: node tests/faehigkeiten-139.test.mjs — 12 Raketen, 12 Verbesserungen, Baupläne, alte Spielstände (TASK-202).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";
import { bauplanSystem, neueBauplaene } from "../js/bauplaene.js";
import { neuerStand, pruefen, laden, bauplanUmbau, vorUmbauText } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const daten = json("faehigkeiten"), selten = json("waffen").seltenheiten;
let level = 1, plus = 0, geld = 0; // plus = Plätze aus dem Tech-Baum
const bezahlen = (n) => geld >= n && ((geld -= n), true);
const system = (seite, mehr = {}) => faehigkeitenSystem({ daten: () => daten, seltenheiten: () => selten, seite: () => seite, level: () => level, angriffPlaetze: () => plus, bezahlen, grundSchaden: () => 100, flug: 0, hoechstes: () => 12, ...mehr });
const leer = () => ({ faehigkeiten: { punkte: 0, sammlung: [], ausgeruestet: [] } });

// Start: nur die Spreng-Rakete. Zeitriss ab Zeitalter 6. Zwölf Upgrades × 12 ab Fund, günstiger Anlauf, nächste Evo mit Bauplan.
let s = leer(), f = system(s);
assert.deepEqual(f.raketen().an, [0]);
assert.deepEqual(f.suche(1), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
assert.ok(f.suche(6).includes(11));
geld = 1e9;
assert.equal(f.levelKosten(0, 3), 4); // 150 / 6 × 1 / 6,5
assert.equal(f.levelKaufen(0, 50, 3), 12); // ein Upgrade geht bis 12
assert.equal(geld, 1e9 - 300); // zwölf Käufe zusammen so viel wie zwei alte Level
assert.equal(f.levelKaufen(0, 500), 132);
assert.deepEqual([f.werte(0).level, f.werte(0).rang, f.werte(0).wartet, f.raketen().stufe[0]], [12, 0, true, 11]);
assert.ok(f.suche(1).includes(0));
f.bauplan(0);
assert.deepEqual([f.werte(0).level, f.werte(0).rang, f.levelKosten(0), f.raketen().stufe[0]], [0, 1, Math.round(5000 / 6 / 6.5), 11]); // keine Wirkung geht verloren

// Plätze: Rakete und Verbesserung gehören zusammen, neue Plätze füllen sich
f.bauplan(1);
assert.deepEqual(f.raketen().an, [0]);
level = 99; // das Spieler-Level öffnet keine Plätze mehr
f.schrittPlaetze();
assert.deepEqual(f.raketen().an, [0]);
plus = 1;
f.schrittPlaetze();
assert.deepEqual(f.raketen().an, [0, 1]);
f.bauplan(2);
f.ausruesten(2);
assert.deepEqual(f.raketen().an, [1, 2]);
f.ablegen(1);
assert.deepEqual(f.raketen().an, [2]);

plus = 0;
level = 1;

// Kampf: Haupttreffer aufs erste Ziel, Fläche auf die anderen, geladene Raketen warten auf ein Ziel
const lauf = (nr, sekunden, ziele, mehr) => {
  const x = leer(), g = system(x, mehr);
  g.raketen().stufe[nr] = 0;
  g.raketen().an = [nr];
  const treffer = ziele.map(() => 0), z = ziele.map((o, i) => ({ leben: 1e6, i, ...o }));
  let da = false, heil = 0;
  const kampf = { ziele: () => (da ? z : []), treffen: (m, was, ziel) => (treffer[ziel.i] += m), heilen: (a) => (heil += a), zeigen() {} };
  for (let t = 0; t < 30; t += 0.5) g.schritt(0.5, kampf);
  da = true;
  for (let t = 0; t < sekunden; t += 0.5) g.schritt(0.5, kampf);
  return { treffer: treffer.map((x) => Math.round(x)), heil, g };
};
assert.deepEqual(lauf(0, 1, [{}, {}, {}, {}]).treffer, [44, 22, 22, 22]);
assert.deepEqual(lauf(3, 1, [{}, {}, {}, {}]).treffer, [29, 29, 29, 29]);
assert.deepEqual(lauf(5, 1, [{}, {}, {}, {}]).treffer, [37, 18, 18, 0]);
assert.deepEqual(lauf(1, 1, [{ boss: true }]).treffer, [88]);
assert.deepEqual(lauf(2, 3, [{}, {}]).treffer, [29, 0]); // ein Schritt mehr: Einschlag kommt nach dem Abschuss
assert.deepEqual(lauf(2, 6, [{}, {}]).treffer, [59, 0]);
assert.ok(Math.abs(lauf(9, 1, [{}]).heil - 0.12 * 44 / 300) < 1e-9);
assert.equal(lauf(7, 1, [{}]).g.schutzFaktor(), 0);
assert.ok(Math.abs(lauf(6, 1, [{}]).g.schutzFaktor() - 0.6) < 1e-9);
assert.equal(lauf(6, 5, [{}]).g.schutzFaktor(), 1);
assert.equal(lauf(10, 1, [{}]).g.schadenFaktor(), 1.25);
// Ohne Knöpfe (Harry 28.12.2026): Raketen feuern immer von allein, nur nicht, wenn der nächste Schuss ohnehin alles besiegt
assert.deepEqual(lauf(0, 5, [{ leben: 60 }, { leben: 40 }]).treffer, [0, 0]);
assert.deepEqual(lauf(0, 1, [{ leben: 60 }, { leben: 41 }]).treffer, [44, 22]);
assert.ok(Math.abs(lauf(9, 1, [{ leben: 1 }]).heil - 0.12 * 44 / 300) < 1e-9, "Reparatur wartet nicht");

// Alte Fähigkeiten: umgerechnet, alte Sammlung bleibt, Speichern und Laden ändert nichts mehr
const st = neuerStand("steinzeit"), seite = st.seiten.gut;
level = seite.level = 40;
Object.assign(seite.faehigkeiten, { v2: true, punkte: 77, sammlung: [{ id: "feuerball", q: 3, level: 20, sterne: 1, kopien: 0 }, { id: "kraeuter", q: 1, level: 5, sterne: 0, kopien: 2 }, { id: "flaeche-nah", q: 2, level: 9, sterne: 0, kopien: 0 }], ausgeruestet: ["feuerball@3", "flaeche-nah@2"] });
const vorher = structuredClone(seite.faehigkeiten);
assert.equal(pruefen(st), null);
const u = system(seite), r = u.raketen();
for (const i of [0, 2, 3, 9, 12 + 2, 12 + 3, 12 + 9]) assert.ok(r.stufe[i] >= 0, "gefunden " + i);
assert.equal(r.stufe[4], -1);
assert.ok(r.stufe[2] > 0 && r.an.includes(2) && r.an.includes(14));
assert.equal(r.bonus, 1);
for (const k of ["punkte", "sammlung", "ausgeruestet"]) assert.deepEqual(seite.faehigkeiten[k], vorher[k]);
assert.equal(u.plaetze(), 4); // Level 40 hatte schon 4 Plätze, sie bleiben
const geladen = JSON.parse(JSON.stringify(st));
assert.equal(pruefen(geladen), null);
assert.deepEqual(geladen.seiten.gut.faehigkeiten.raketen, seite.faehigkeiten.raketen);
// Alles auf Höchststufe: nie schwächer, sonst Bonus
const max = leer();
max.faehigkeiten.sammlung = daten.alt.liste.map((x) => ({ id: x.id, q: 11, level: 500, sterne: 5, kopien: 0 }));
max.faehigkeiten.ausgeruestet = ["feuerball@11", "doppelschlag@11", "steinwurf@11", "kriegsschrei@11"];
const voll = system(max);
assert.ok(voll.raketen().stufe[0] >= 0);

// Baupläne: je Zeitalter 5 von Leveln, einmalig; alte Stände holen Boss-Baupläne nach; am Ende sind alle 288 da
level = 99;
const x = leer(), g = system(x), b = { ...neueBauplaene(), nachholen: 2 };
const bp = bauplanSystem({ daten: () => json("einstellungen").bauplaene, stand: () => b, zeitalter: () => 12, baum: () => 12, geldJeMinute: () => 1, geldGeben() {}, skills: { suche: (za) => g.suche(za), bauplan: (i) => g.bauplan(i) } });
const anzahl = (e) => e.skills.length + e.geld;
assert.equal(anzahl(bp.skillSchritt(1, 15)), 2);
assert.equal(anzahl(bp.skillSchritt(1, 16)), 1);
assert.equal(anzahl(bp.skillSchritt(3, 1)), 9);
assert.equal(anzahl(bp.skillSchritt(1, 100)), 0);
assert.equal(anzahl(bp.skillSchritt(13, 1)), 50);
geld = 1e30;
for (let i = 0; i < 3000; i++) {
  bp.belohnung(1);
  for (let k = 0; k < 24; k++) g.levelKaufen(k, 1728);
}
assert.ok(g.raketen().stufe.slice(0, 12).every((k) => k === 143));
assert.deepEqual(g.suche(12), []);
assert.equal(g.raketen().an.length, 6);
// Stand aus V138: vor dem Umrechnen einmal unverändert gesichert, Sicherung wird nie überschrieben
const speicher = new Map();
globalThis.localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => void speicher.set(k, v), removeItem: (k) => void speicher.delete(k) };
const v138 = structuredClone(st);
delete v138.seiten.gut.faehigkeiten.raketen;
v138.gemeinsam.bauplaene = { mech: 6, tech: ["0-0"], tag: 0, dungeon: 0 };
const text = JSON.stringify(v138);
speicher.set("the-game-spielstand", text);
assert.ok(laden());
assert.deepEqual(bauplanUmbau(), { version: 139, gesichert: true });
assert.equal(vorUmbauText(139), text);
speicher.set("the-game-spielstand", text.replace('"punkte":77', '"punkte":78'));
laden();
assert.equal(vorUmbauText(139), text);
// V148: Stand mit Sternen wird vor der Umrechnung gesichert, offene Plätze aus V147 bleiben, danach kommt der Hinweis nicht mehr
const v147 = structuredClone(st);
v147.seiten.gut.faehigkeiten.raketen = { stufe: Array(24).fill(0), an: [0], plaetze: 6, bonus: 1, best: 9 };
const text147 = JSON.stringify(v147);
speicher.set("the-game-spielstand", text147);
const neu148 = laden();
assert.deepEqual(bauplanUmbau(), { version: 148, gesichert: true });
assert.equal(vorUmbauText(148), text147);
assert.equal(system(neu148.seiten.gut).plaetze(), 6);
assert.equal(neu148.seiten.gut.bestTempo, 0);
console.log("ok");

// Harry 30.12.: je Zeitalter eine Kiste mehr gleichzeitig im Bau.
{
  const lauf = (za) => {
    const st = leer(), g = system(st, { hoechstes: () => za });
    plus = 1; g.bauplan(1); g.schrittPlaetze(); g.raketen().an = [0, 1];
    const k = { ziele: () => [{ leben: 1e12 }], treffen() {}, heilen() {}, zeigen() {} };
    for (let n = 0; n < 40; n++) g.schritt(0.5, k); // Vorrat verschießen
    return g.kisten();
  };
  assert.deepEqual([lauf(1).bau, lauf(1).max], [1, 1]);
  assert.deepEqual([lauf(2).bau, lauf(2).max, lauf(30).max], [2, 2, 12]);
  console.log("ok kisten");
}

// Alter Stand ohne Upgrades (auch mit laufendem Ausbau): jede Stufe bleibt genau erhalten
{
  const { alsText, ausText } = await import("../js/speicher.js");
  const alt = neuerStand("steinzeit"), st = Array(24).fill(-1);
  st[0] = 30, st[12] = 40, st[1] = 143;
  alt.seiten.gut.faehigkeiten.raketen = { stufe: st, an: [0, 12], plaetze: 1, frei: 1, bonus: 1, werkstatt: 0 };
  alt.gemeinsam.ausbauLauf = { rakete: { art: "rakete", i: 0, n: 1, rest: 5, ganz: 10 } };
  const neu = ausText(alsText(alt)).stand, g = system(neu.seiten.gut);
  assert.deepEqual([g.werte(0).rang, g.werte(0).lv[0], g.raketen().stufe[0]], [2, 8, 31]); // 30 + der laufende Ausbau
  assert.equal(g.werte(0).wirkung, system({ faehigkeiten: { raketen: structuredClone(neu.seiten.gut.faehigkeiten.raketen) } }).werte(0).wirkung);
  assert.ok(neu.seiten.gut.faehigkeiten.raketen.up[0].alt.p > 0.2); // alte Verstärkung 40 bleibt
  assert.deepEqual([g.werte(1).rang, g.werte(1).lv[0], g.werte(1).fertig, g.raketen().stufe[1]], [11, 12, true, 143]);
  console.log("ok alt");
}

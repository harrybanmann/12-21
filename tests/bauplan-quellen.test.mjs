// Aufruf: node tests/bauplan-quellen.test.mjs — Quellen der Baupläne sind schaltbar, Texte folgen den Schaltern (Harry 27.12.2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bauplanSystem, neueBauplaene } from "../js/bauplaene.js";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const echt = JSON.parse(lies("data/einstellungen.json"));
const NAMEN = ["gegner", "offline", "level", "boss", "belohnung", "dungeon"];

// Alle Quellen an, die offene Welt aber nur bis Zeitalter 3 (Harry 27.12.2026)
assert.deepEqual(echt.bauplaene.quellen, Object.fromEntries(NAMEN.map((n) => [n, true])));

assert.equal(echt.bauplaene.weltNurBisDungeons, true);

// Es gibt immer etwas zu finden, der Zufall ist fest
function spiel(quellen, wert = 0, mehr = {}, offen = true, mal = 1) {
  const b = neueBauplaene(), geld = [], skills = [], teile = [];
  const s = bauplanSystem({
    daten: () => ({ ...echt.bauplaene, weltNurBisDungeons: false, quellen, ...mehr }), dungeonsOffen: () => offen, bauplanMal: () => mal, stand: () => b, zeitalter: () => 12, baum: () => 0, zufall: () => wert,
    geldJeMinute: () => 5, geldGeben: (n) => geld.push(n),
    skills: { suche: () => [3], bauplan: (i) => skills.push(i) },
    teile: { suche: () => ["zm-pendel"], bauplan: (id) => teile.push(id), bonus: () => 0 },
  });
  return { s, b, geld, skills, teile };
}
const plaene = (r) => r.neu.length + r.skills.length + r.teile.length;
const aus = (...n) => Object.fromEntries(NAMEN.map((x) => [x, !n.includes(x)]));
const nur = (...n) => Object.fromEntries(NAMEN.map((x) => [x, n.includes(x)]));

// Jeder Schalter trifft nur seine Quelle. Fehlen die Schalter, ist alles an.
const funde = (q) => {
  const { s } = spiel(q);
  return { gegner: plaene(s.sieg(60, 60)), offline: plaene(s.offline(3600, 1)), level: plaene(s.skillSchritt(1, 100)), boss: plaene(s.boss(1)) + plaene(s.teilBoss()), dungeon: plaene(s.dungeon(1, 5)) };
};
const alle = funde(undefined);
assert.deepEqual(alle, { gegner: 6, offline: 6, level: 5, boss: 3, dungeon: 1 });
assert.deepEqual(funde(echt.bauplaene.quellen), alle);
for (const n of Object.keys(alle)) assert.deepEqual(funde(aus(n)), { ...alle, [n]: 0 }, n + " aus");

// Mech, Munition und Drohnen bleiben sicher, auch wenn alles aus ist
let t = spiel(nur());
t.s.mechSchritt(13, 1);
assert.deepEqual([t.b.mech, t.s.munition(), t.s.drohnen()], [144, 12, 12]);

// Umschalten nimmt nichts weg, und ausgelassene Level-Baupläne kommen nach, wenn die Quelle wieder an ist
const q = aus();
t = spiel(q);
t.s.sieg(60, 60);
t.s.skillSchritt(1, 40);
const vorher = [structuredClone(t.b.tech), t.skills.length, t.b.skill];
Object.assign(q, nur("dungeon"));
t.b.nachholen = 1; // schon verdient, kommt trotzdem
assert.equal(plaene(t.s.skillSchritt(1, 100)), 1);
assert.deepEqual([t.b.tech, t.skills.length - 1, t.b.skill], vorher);
q.level = true;
assert.equal(plaene(t.s.skillSchritt(1, 100)), 3);

// Dungeon: ohne offene Welt auch Teile (nicht mehr als 12 Baupläne am Tag), sonst nie; Quelle aus = nur Geld
assert.deepEqual(spiel(nur("dungeon")).s.dungeon(1, 5).teile, ["zm-pendel"]);
assert.deepEqual(spiel(aus()).s.dungeon(1, 5).teile, []);
assert.equal(plaene(spiel(nur("dungeon")).s.dungeon(20, 5)), echt.bauplaene.dungeonJeTag);
t = spiel(aus("dungeon"));
assert.equal(t.s.dungeonNurGeld(5), true);
assert.equal(t.s.dungeon(2, 5).geld, 10);
assert.equal(spiel(aus()).s.dungeonNurGeld(5), false);

// Texte nennen genau die Quellen, die an sind
const text = (quellen, art) => spiel(quellen).s.quellenText(art);
assert.equal(text(aus(), "tech"), "Gegner, Bosse, Dungeons und Tages-Belohnungen");
assert.equal(text(aus(), "skill"), "Gegner, neue Level, Bosse, Dungeons und Tages-Belohnungen");
assert.equal(text(aus(), "teil"), "Gegner und Bosse");
assert.equal(text(aus("gegner", "offline"), "teil"), "Bosse und Dungeons");
assert.equal(text(aus("gegner"), "teil"), "Offline-Zeit und Bosse");
for (const art of ["tech", "skill", "teil"]) assert.equal(text(nur("dungeon"), art), "Dungeons");
assert.equal(text(nur(), "tech"), "zurzeit keiner");
// Zeitalter 1 und 2: Dungeons sind noch zu, das steht dabei
const zu = (quellen, art) => spiel(quellen, 0, {}, false).s.quellenText(art);
assert.equal(zu(aus(), "skill"), "Gegner, neue Level, Bosse, Dungeons ab Zeitalter 3 und Tages-Belohnungen");
assert.equal(zu(aus("gegner", "offline"), "teil"), "Bosse und Dungeons ab Zeitalter 3");
assert.equal(zu(aus("dungeon"), "tech"), "Gegner, Bosse und Tages-Belohnungen");
assert.match(lies("js/main.js"), /if \(name === "dungeons"\) return hoechstes\(\) >= 3;/); // die 3 im Text

// „Ab Zeitalter 3“: offene Welt gibt Baupläne nur, bis die Dungeons offen sind
const bis = (offen, quellen = aus()) => spiel(quellen, 0, { weltNurBisDungeons: true }, offen).s;
assert.deepEqual([plaene(bis(false).sieg(60, 60)), plaene(bis(false).offline(3600, 1)), bis(false).welt()], [6, 6, true]);
assert.deepEqual([plaene(bis(true).sieg(60, 60)), plaene(bis(true).offline(3600, 1)), bis(true).welt()], [0, 0, false]);
assert.deepEqual([plaene(bis(true).boss(1)), plaene(bis(true).skillSchritt(1, 100)), bis(true).dungeon(1, 5).teile.length], [2, 5, 1]);
assert.equal(bis(false).quellenText("tech"), "Gegner, Bosse, Dungeons ab Zeitalter 3 und Tages-Belohnungen");
assert.equal(bis(true).quellenText("tech"), "Bosse, Dungeons und Tages-Belohnungen");
assert.equal(bis(true).quellenText("teil"), "Bosse und Dungeons");
assert.equal(plaene(bis(false, aus("gegner")).sieg(60, 60)), 0); // ein ausgeschalteter Schalter bleibt aus
assert.match(lies("js/main.js"), /dungeonsOffen: \(\) => frei\("dungeons"\)/);

// Kein fester Fundort mehr im Code, und jede Belohnung fragt den Schalter
const main = lies("js/main.js");
for (const f of ["js/main.js", "js/artefakt-ui.js"]) assert.doesNotMatch(lies(f), /Fundort: Gegner|lassen (Gegner|Baupläne)|Gegner und Bosse fallen/);
assert.match(echt.freischalten.faehigkeiten.text, /\{quellen\}/);
assert.doesNotMatch(main, /f\[\w+\]\.text/); // Freischalt-Texte immer über freiText
const lohn = Function("einkommen", "seite", "frei", "bunkerStufe", "bauplaene", "daten", "return " + main.match(/function lohnRechnen[\s\S]*?\n}/)[0]);
const rechnen = (quellen) => lohn(() => 1e6, () => ({ gesamtVerdient: 1e12 }), () => false, () => 0, spiel(quellen).s, { einstellungen: echt });
assert.equal(rechnen(aus())({ plaene: 2 }).plaene, 2);
assert.deepEqual(rechnen(aus("belohnung"))({ plaene: 2 }), { geld: 1e6 * 60 * 2 * echt.login.ersatzGeld, plaene: 0, schluessel: 0, btc: 0 }); // nie ein leerer Tag
assert.equal(rechnen(aus("gegner"))({ plaene: 1 }, true, "gegner").plaene, 0); // Schatz-Drohne gehört zur offenen Welt
assert.equal(rechnen(aus("gegner"))({ plaene: 1 }).plaene, 1);

// Tagesgrenze: 4 Siege zu 3 Bauplänen, danach Geld mit Grund; beim Rest nur der Rest
t = spiel(aus(), 0, { weltNurBisDungeons: true, dungeonGeldJeTag: 48 });
assert.equal(t.s.dungeonRest(5), 12);
for (let i = 0; i < 3; i++) assert.equal(plaene(t.s.dungeon(3, 5)), 3);
assert.equal(t.s.dungeonRest(5), 3);
const letzter = t.s.dungeon(5, 5);
assert.deepEqual([plaene(letzter), letzter.voll, letzter.doppelt, letzter.geld, t.s.dungeonRest(5), t.s.dungeonNurGeld(5)], [3, true, undefined, 10, 0, true]);
assert.equal(t.s.dungeonRest(6), 12); // neuer Tag
const grund = Function("bauplaene", main.match(/const geldGrund = [\s\S]*?\n};/)[0] + "return geldGrund")(t.s);
assert.equal(grund({ voll: true }), "Tagesgrenze von 12 Bauplänen erreicht, dafür ");
assert.equal(grund({ doppelt: true, voll: true }), "Doppelt gefunden und Tagesgrenze von 12 Bauplänen erreicht, dafür ");
assert.match(main, /Nächste Beute: " \+ dungeonLohn\(/); // Fenster und Kachel nennen dieselbe Beute
assert.equal(grund({}), "");

// Boni zählen voll und heben die Tagesgrenze mit an, gerundet (Harry 28.12.2026); in Zeitalter 1 und 2 zählen sie in der offenen Welt
const bonus = (mal, offen = true) => spiel(aus(), 0, { weltNurBisDungeons: true }, offen, mal).s;
assert.deepEqual([1, 1.04, 1.05, 1.5, 2].map((m) => bonus(m).dungeonGrenze()), [12, 12, 13, 18, 24]);
assert.deepEqual([bonus(2, false).dungeonMal(), bonus(2, false).dungeonGrenze()], [1, 12]);
const doppelt = bonus(2);
for (let i = 0; i < 4; i++) assert.equal(plaene(doppelt.dungeon(6, 5)), 6);
assert.deepEqual([doppelt.dungeonRest(5), doppelt.dungeonNurGeld(5), plaene(doppelt.dungeon(6, 5))], [0, true, 0]);

// Beute-Streifen: viele Namen kurz, das Geld steht immer dabei
const text1 = Function("anzeige", "hoechstes", "faehigkeiten", "teile", "geldGrund", "zahl", "waehrung", main.match(/const kurzeListe = .*\nconst planText = .*\n/)[0] + "return planText")(
  () => ({ name: "Krit" }), () => 12, { werte: () => ({ name: "Laser", seltenheit: { name: "Selten" } }) }, { alle: () => [{ id: "a", name: "Feder" }] }, () => "", String, () => ({ name: "Denar" }));
assert.equal(text1({ neu: [[0, 1]], skills: [1], teile: ["a"], geld: 5 }), "Bauplan „Krit“ (Tech, Zeitalter 1), Bauplan Laser (Selten), Bauplan Feder, +5 Denar");
assert.equal(text1({ neu: [[0, 1], [0, 2]], skills: [1, 2, 3], teile: ["a"], geld: 5 }), "Bauplan „Krit“ (Tech, Zeitalter 1), Bauplan „Krit“ (Tech, Zeitalter 1), Bauplan Laser (Selten), 3 weitere Baupläne, +5 Denar");
console.log("bauplan-quellen ok");

// Harry 30.12.2026: im Dungeon nur Pläne, nach der Tagesgrenze kein Geld, der Schlüssel bleibt
assert.equal(JSON.parse(lies("data/einstellungen.json")).bauplaene.dungeonGeldJeTag, 0);

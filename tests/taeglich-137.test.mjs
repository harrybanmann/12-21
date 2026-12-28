// Aufruf: node tests/taeglich-137.test.mjs — Tages-Aufgaben, Truhe, Blitz-Auftrag, 12 Schlüssel, 12:21-Event (TASK-201 Paket 5).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { aufgabenWaehlen, eliteWert, eventRest, eventSekunden, taeglichPruefen, taeglichSystem } from "../js/taeglich.js";
import { dungeonSystem } from "../js/dungeons.js";
import { neuerStand, pruefen } from "../js/speicher.js";
const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const d = json("einstellungen").taeglich;
const um = (tag, h, m = 0, s = 0) => new Date(2026, 11, tag, h, m, s).getTime();

// Immer genau 12 verschiedene Aufgaben, ob neu (Dungeon und Tech zu) oder alles voll ausgebaut.
for (const geht of [() => true, () => false, (w) => w === "upgrades" || w === "mech"]) {
  const l = aufgabenWaehlen(d.aufgaben, geht);
  assert.equal(new Set(l.map((a) => a.id)).size, 12);
}
assert.ok(!aufgabenWaehlen(d.aufgaben, () => false).some((a) => a.id === "dungeon"));

let st = taeglichPruefen(undefined);
const t = taeglichSystem({ daten: () => d, stand: () => st, geht: () => true });
assert.equal(t.schritt(um(23, 9)), true);
assert.equal(st.frei, 3);
st.frei = 2;
assert.equal(t.schritt(um(23, 23)), false); // selber Tag
assert.equal(t.schritt(um(20, 9)), false); // Uhr zurückgestellt
assert.equal(st.frei, 2);
t.zaehlen("gegner", 40, um(23, 9));
st = taeglichPruefen(JSON.parse(JSON.stringify(st))); // speichern und laden
assert.equal(st.aufgaben.find((a) => a.id === "gegner").n, 40);
assert.equal(st.frei, 2);
// Truhe ab 10 Aufgaben (Opus-Prüfung 24.12.), nur einmal
assert.equal(t.truheBereit(), false);
for (const a of d.aufgaben) t.zaehlen(a.art, a.ziel, um(23, 9));
assert.equal(t.fertig(), 12);
assert.equal(t.truheBereit(), true);
t.truheHolen();
assert.equal(t.truheBereit(), false);
assert.equal(t.schritt(um(24, 0, 1)), true); // nächster Tag: 12 Schlüssel, nicht 17
assert.equal(st.frei, 3);
assert.equal(t.fertig(), 0);

// Elite-Aufgabe: vor dem Boss auf Level 99 mit normalen Gegnern schaffbar, sonst nur mit Elite
for (let i = 0; i < 39; i++) t.zaehlen("elite", eliteWert("normal", true), um(24, 1));
assert.equal(st.aufgaben.find((a) => a.id === "elite").n, 4.875);
t.zaehlen("elite", eliteWert("normal", true), um(24, 1));
assert.equal(st.aufgaben.find((a) => a.id === "elite").n, 5);
assert.deepEqual([eliteWert("normal", false), eliteWert("elite", false), eliteWert("elite", true)], [0, 1, 1]);

// Blitz-Auftrag: einmal je Halbtag, Zeit läuft ab, Wiederholen erlaubt
assert.equal(t.blitzBereit(um(24, 9)), true);
t.blitzStarten(um(24, 9));
assert.equal(t.zaehlen("gegner", d.blitz.ziel, um(24, 9, d.blitz.minuten)), ""); // zu spät
t.blitzStarten(um(24, 9, 10));
assert.equal(t.zaehlen("gegner", d.blitz.ziel - 1, um(24, 9, 11)), "");
assert.equal(t.zaehlen("gegner", 1, um(24, 9, 12)), "blitz");
assert.equal(t.zaehlen("gegner", 99, um(24, 9, 12)), "");
assert.equal(t.blitzBereit(um(24, 11, 59)), false);
assert.equal(t.blitzBereit(um(23, 9)), false); // Uhr zurückgestellt
assert.equal(t.blitzBereit(um(24, 12)), true);
// Start 11:58, geschafft 12:01: der Auftrag ab 12:00 bleibt offen
t.blitzStarten(um(25, 11, 58));
assert.equal(t.zaehlen("gegner", d.blitz.ziel, um(25, 12, 1)), "blitz");
assert.equal(t.blitzBereit(um(25, 12, 2)), true);

// 12:21 bis 12:33 Uhr
assert.equal(eventRest(um(23, 12, 20, 59)), 0);
assert.equal(eventRest(um(23, 12, 21)), 720);
assert.equal(eventRest(um(23, 12, 33)), 0);
assert.equal(eventSekunden(um(23, 13), um(24, 12)), 0);
assert.equal(eventSekunden(um(23, 12, 30), um(23, 14)), 180);
assert.equal(eventSekunden(um(23, 8), um(23, 20)), 720);
assert.equal(eventSekunden(um(23, 8), um(24, 20)), 1440);

// Gratis-Schlüssel zuerst, Niederlage kostet und bringt nichts
const s = { dungeons: { schluessel: 1, stufe: { steinzeit: 3 } } }, g = { frei: 1 };
let kraft = 1e30;
const du = dungeonSystem({ daten: () => json("dungeons"), seite: () => s, spieler: () => ({ schaden: kraft, leben: kraft }), gegnerBasis: () => ({ leben: 100, schaden: 100 }), teilGlueck: () => 0, gratis: () => g });
assert.equal(du.schluessel(), 2);
kraft = 1;
const r = du.kaempfen("steinzeit");
assert.ok(r.text && !r.teile);
assert.equal(du.schluessel(), 2);
kraft = 1e30;
assert.ok(du.kaempfen("steinzeit").sieg);
assert.deepEqual([g.frei, s.dungeons.schluessel], [0, 1]);
assert.ok(du.autoClear("steinzeit").sieg);
assert.equal(du.schluessel(), 0);
assert.equal(du.autoClear("steinzeit"), null);

// Alter Spielstand ohne das Fach
const alt = neuerStand("steinzeit");
// Schatz-Drohne: 15 bis 30 Minuten, wartet auf die Kampf-Ansicht, Beute 10- bis 50-fach
{
  const s = taeglichPruefen(undefined), t = taeglichSystem({ daten: () => d, stand: () => s, geht: () => true });
  for (let i = 0; i < 200; i++) {
    s.drohne = 0;
    assert.equal(t.drohneSchritt(0, true), false);
    assert.ok(s.drohne >= 900 && s.drohne <= 1800);
    const l = t.drohneLohn();
    assert.ok(l.geld >= 2 && l.geld <= 10);
  }
  s.drohne = 5;
  assert.equal(t.drohneSchritt(10, false), false);
  assert.equal(taeglichPruefen(s).drohne, 1); // fällig bleibt fällig, auch nach dem Laden
  assert.equal(t.drohneSchritt(0.1, true), true);
  assert.ok(s.drohne >= 900);
}
delete alt.gemeinsam.taeglich;
alt.seiten.gut.dungeons.schluessel = 7;
assert.equal(pruefen(alt), null);
assert.deepEqual(alt.gemeinsam.taeglich, taeglichPruefen());
assert.equal(alt.seiten.gut.dungeons.schluessel, 7);
console.log("ok");

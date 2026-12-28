// V177 (27.12.2026): Funde aus Tester-Lauf 2
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import * as speicher from "../js/speicher.js";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");

assert.doesNotMatch(speicher.ausText("kaputt").fehler, /JSON/);
for (const t of ["5", '{"spiel":"the-game","version":22}', '{"spiel":"the-game","version":22,"aktiveSeite":"x","seiten":{"gut":{}},"gemeinsam":{}}'])
  assert.match(speicher.ausText(t).fehler, /kein gültiger Spielstand|beschädigt/); // keine Entwickler-Wörter wie „Fächer“
// Die Lade-Meldung geht erst weg, wenn das Spiel wirklich läuft
assert.match(lies("js/main.js"), /setInterval\(tick, 150\);\n  \$\("lade-fehler"\)\.hidden = true;/);

import { kampfSystem } from "../js/kampf.js";
const json = (n) => JSON.parse(lies("data/" + n + ".json")), einst = json("einstellungen"), gegner = json("gegner"), meldungen = [];
const seite = { kampf: { stufe: 57, raten: {}, rate: 0 }, traenke: 0, dungeons: {} };
const k = kampfSystem({
  seite: () => seite, seitenName: () => "gut", gegnerDaten: () => gegner.steinzeit, schaden: () => 1e-9, maxLeben: () => 1, schlagZeit: () => 0.5,
  einstellungen: () => einst, lauf: () => einst.kampf.lauf, tempo: () => 0, wellen: () => einst.kampf.wellen, bossRegeln: () => einst.kampf.boss, zeitalterNummer: () => 1,
  kampfWerte: () => ({ muni: { stoss: 0 }, mehrfach: 1, krit: 0, kritSchaden: 1, magazin: 1e9, nachladen: 0, ablenkung: 0, raub: 0, regeneration: 0, explosiv: 0 }),
  gutschreiben() {}, xpGeben() {}, hinweis() {}, tierAngriff: () => null, trank: () => ({ bossMax: 0 }), ereignis: (n, d) => meldungen.push([n, d]), schutz: () => 1,
  faehigkeiten: () => ({ kampfStart() {}, schritt() {}, schadenFaktor: () => 1, schutzFaktor: () => 1, flaeche: () => 0 }),
});
// Endlos-Turm: Ein neu gestarteter Kampf (Spielstand geladen) steht nicht mehr im Turm
k.kosmos(true);
assert.ok(k.istKosmos());
k.neuStarten();
assert.equal(k.istKosmos(), false);
// Niederlage im normalen Kampf meldet das neue Level
for (let i = 0; i < 3000 && !meldungen.some((m) => m[0] === "niederlage"); i++) k.schritt(0.1);
assert.deepEqual(meldungen.find((m) => m[0] === "niederlage"), ["niederlage", { zurueck: 50 }]);
assert.equal(seite.kampf.stufe, 50);
console.log("ok");

// FRAGE-208: Der Dungeon spielt in der Welt seines Zeitalters, danach wieder in der aktuellen.
{
  const { buehneStarten, buehneZeigen, kulisseLaden } = await import("../js/buehne.js");
  const geladen = [], staende = [];
  globalThis.Image = class { set src(x) { geladen.push(x); } };
  const fenster = { BUEHNE: { stand: (o) => staende.push(o.za) } };
  globalThis.window = {};
  globalThis.document = { hidden: true, createElement: () => ({ setAttribute() {}, addEventListener() {}, contentWindow: fenster }) };
  buehneStarten({ prepend() {}, classList: { add() {}, remove() {} } }, () => {});
  const z = { stufe: 5, effekte: [], gegner: [], spielerLeben: 1, maxLeben: 1 }, o = { za: 1, zeitreisen: 0, raketen: [] };
  buehneZeigen(z, { ...o, dungeon: { nummer: 3, kammer: 1 } });
  buehneZeigen(z, { ...o, dungeon: null });
  assert.deepEqual(staende, [3, 1]);
  // Jedes vorab geladene Bild muss es wirklich geben, sonst lädt es umsonst
  for (let za = 1; za <= 12; za++) for (let heil = 1; heil <= 5; heil++) kulisseLaden(za, heil, true);
  assert.equal(geladen.length, 12 * 5 * 8);
  for (const q of new Set(geladen)) assert.ok(existsSync(new URL("../" + q, import.meta.url)), q + " fehlt");
}

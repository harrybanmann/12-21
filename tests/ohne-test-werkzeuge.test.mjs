// Release: Kein Test-Werkzeug im Spiel. Echte Stände kommen aus der Test-Sicherung zurück (js/test-ende.js).
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { alsText, ausText, neuerStand } from "../js/speicher.js";
import { testEnde } from "../js/test-ende.js";
const wurzel = new URL("../", import.meta.url);
const dateien = readdirSync(wurzel, { recursive: true }).filter((f) => /^(index\.html|sw\.js|(js|data|buehne|css)\/.*\.(js|html|json|css))$/.test(f) && f !== "js/test-ende.js");
assert.ok(dateien.length > 60 && dateien.includes("js/main.js") && dateien.includes("buehne/index.html"));

const VERBOTEN = /test-?modus|test ?mode|zeitraffer|time-lapse|raffer(?![a-zäöü])|unsterblich|alles-?frei(?!e)|unlock everything|zum testen|for testing|testSchalten|testAuffuellen|data-test\b|test-(knopf|fenster|schalter|menue)|evo-(weiter|chip)|schauEvo|theGame(Messung|Protokoll)|echter-test|localhost|[?&](test|debug|cheat|god)\b/i;
const funde = [];
for (const f of dateien)
  readFileSync(new URL(f, wurzel), "utf8").split("\n").forEach((z, i) => {
    if (f === "data/einstellungen.json") z = z.replace(/"_hinweis\w*": "(\\.|[^"\\])*"/g, ""); // Notizen, nicht im Spiel zu sehen
    const t = z.match(VERBOTEN);
    if (t) funde.push(`${f}:${i + 1}: ${t[0]}`);
  });
assert.deepEqual(funde, [], "Test-Werkzeug im Spiel");
// Die Adresszeile schaltet nichts: gelesen wird sie nur für die Versions-Nummer.
const adresse = dateien.filter((f) => /location\.(search|hash)|URLSearchParams/.test(readFileSync(new URL(f, wurzel), "utf8")));
assert.deepEqual(adresse, ["js/version.js"]);

// ---------- Alte Stände ----------
const zeitalter = JSON.parse(readFileSync(new URL("data/zeitalter.json", wurzel))), T = "the-game-testmodus", R = "the-game-echter-test", S = "the-game-spielstand";
const ablage = (o, voll) => {
  const m = new Map(Object.entries(o));
  return { m, getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k), setItem: (k, v) => { if (voll) throw new Error("voll"); m.set(k, v); } };
};
const stand = (geld, probe) => {
  const s = neuerStand("steinzeit");
  s.seiten.gut.waehrungen = { feuerstein: geld };
  if (probe) s.gemeinsam.probe = true;
  return s;
};
const echt = stand(4321), test = JSON.stringify(stand(1e24, true));
const danach = (a) => ausText(a.m.get(S)).stand;

// Test-Modus an: der ganze echte Stand ist wieder da, Schalter und Sicherung sind weg
let a = ablage({ [S]: test, [T]: "an", [T + "-sicherung"]: alsText(echt) });
testEnde(a, zeitalter);
assert.deepEqual(danach(a), ausText(JSON.stringify(echt)).stand);
assert.deepEqual([...a.m.keys()], [S]);
testEnde(a, zeitalter); // zweiter Start ändert nichts
assert.equal(danach(a).seiten.gut.waehrungen.feuerstein, 4321);

// Zeitraffer an, darin noch der Test-Modus: es gilt die Sicherung des Zeitraffers
a = ablage({ [S]: test, [R]: "{}", [R + "-sicherung"]: JSON.stringify(echt), [R + "-protokoll"]: "[]", [T]: "an", [T + "-sicherung"]: test });
testEnde(a, zeitalter);
assert.equal(danach(a).seiten.gut.waehrungen.feuerstein, 4321);
assert.deepEqual([...a.m.keys()], [S]);

// Alte Teil-Sicherung (vor dem 24.12.): Vorräte zurück, Rest bleibt
const teil = { gut: { w: { feuerstein: 77 }, fp: 0, btc: 0, schluessel: 2, traenke: 1 }, forschung: 0 };
a = ablage({ [S]: test, [T]: "an", [T + "-sicherung"]: JSON.stringify(teil) });
testEnde(a, zeitalter);
assert.ok(danach(a).seiten.gut.waehrungen.feuerstein < 1e6);
assert.equal(danach(a).seiten.gut.dungeons.schluessel, 2);

// Kaputte Sicherung: der laufende Stand bleibt, der Text wird aufgehoben
a = ablage({ [S]: test, [T]: "an", [T + "-sicherung"]: "{kaputt" });
testEnde(a, zeitalter);
assert.equal(a.m.get(S), test);
assert.ok([...a.m.entries()].some(([k, v]) => k.startsWith(S + "-unlesbar-") && v === "{kaputt"));
assert.equal(a.m.has(T), false);

// Speicher voll: nichts geht verloren, der nächste Start versucht es wieder
a = ablage({ [S]: test, [T]: "an", [T + "-sicherung"]: alsText(echt) }, true);
testEnde(a, zeitalter);
assert.equal(a.m.size, 3);

// Ohne Test bleibt alles, wie es ist
a = ablage({ [S]: test });
testEnde(a, zeitalter);
assert.equal(a.m.get(S), test);
testEnde(null, zeitalter);
// Spieler sehen die laufende Nummer (V215), v1.000 erst beim Umzug zu HB Labs (Harry 01.01.2027)
{
  const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
  const [neu] = JSON.parse(lies("data/neuigkeiten.json"));
  assert.equal(neu.name, undefined);
  assert.equal(String(neu.version), lies("index.html").match(/js\/main\.js\?v=(\d+)/)[1], "Neuigkeiten passen zur laufenden Nummer");
  assert.match(lies("js/main.js"), /\$\("version"\)\.textContent = daten\.neuigkeiten\[0\]\.name \|\| "V" \+ new URL/);
}
console.log("ok");

// Harry 29.12.: überall „Closed Beta“; im Spiel steht es neben der Version
assert.match((await import("node:fs")).readFileSync(new URL("../index.html", import.meta.url), "utf8"), /<span id="version"><\/span> · Closed Beta/);

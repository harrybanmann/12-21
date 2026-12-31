// Kommando-Zentrale: Jeder Platz öffnet eine eigene Seite, und nichts aus den alten Reitern geht verloren.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = {};
const { buehneHtml, neuOffen, PLAETZE, platzHtml, titelVon, vaterSatz } = await import("../js/zentrale.js");
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const seite = lies("js/artefakt-ui.js"), mech = seite.slice(seite.indexOf("export function mechSeite("), seite.indexOf("// ---------- Kampf-Anzeige"));
const ids = [...mech.matchAll(/<div class="seite" id="(\w+)"/g)].map((m) => m[1]);
assert.deepEqual(ids, ["bauteile", "munition", "drohne", "aussehen", "werte", "ziel", "schild", "waffe", "raketen"]);
// Aussehen (3) und Alle Werte (4) sind kleine Knöpfe, alles andere ist ein Platz
assert.deepEqual([...PLAETZE.map((p) => p.nr), 3, 4].sort(), ids.map((_, i) => i));
assert.equal([...(platzHtml() + buehneHtml + mech).matchAll(/data-nr="\d"/g)].length, ids.length);
assert.equal(titelVon(4), "Alle Werte");
assert.equal(titelVon(6), "Schild");
// Satz des Vaters nur beim ersten Öffnen; ein Platz pulsiert nur, wenn er neu aufgeht, nicht beim ersten Besuch
const speicher = {};
globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => (speicher[k] = v) };
assert.deepEqual(neuOffen([8]), []);
assert.deepEqual(neuOffen([6, 8]), [6]);
assert.deepEqual(neuOffen([6, 8]), []);
assert.ok(vaterSatz(0));
assert.equal(vaterSatz(0), "");
assert.equal(vaterSatz(4), "");
speicher["the-game-zentrale"] = "kaputt";
assert.deepEqual(neuOffen([8]), []);
// Was früher im Fenster „Upgrades“ stand, ist noch da und wird übergeben
const html = lies("index.html"), main = lies("js/main.js");
for (const id of ["max-kaufen", "upgrades", "faehigkeiten-box", "raketen-plaetze", "passive-plaetze", "combo-zeile", "raketen-liste", "passive-liste"]) assert.equal(html.split(`id="${id}"`).length, 2, id);
assert.ok(!(html + main).includes("upgrades-fenster"));
assert.match(main, /fremd: \{ waffe: \[\$\("max-kaufen"\), \$\("auto-kaufen"\), \$\("auto-stark"\), \$\("upgrades"\)\], raketen: \[\$\("faehigkeiten-box"\)\] \}/);
// Mehr Bewegung (28.12.): Farben nur über Variablen, damit die neue Oberfläche sie tauschen kann
const css = lies("css/zentrale.css"), farben = css.split("\n").filter((z) => !z.startsWith(".uhtml{--z-")).join("\n") + lies("css/zentrale-effekte.css");
assert.deepEqual(farben.match(/#[0-9a-f]{3,8}\b/gi), null);
for (const v of new Set((css + farben).match(/var\(--z-[\w-]+/g))) assert.ok(css.includes(v.slice(4) + ":"), v);
// Hebebühne und Mech-Wechsel: Der Tausch passiert genau einmal, ohne Bewegung sofort, und auch wenn ein Tipp überspringt
const { auffahren, ueberspringen, wechseln } = await import("../js/zentrale.js");
const teil = () => ({ bewegt: [], klassen: new Set(), classList: { add(k) { e.klassen.add(k); }, remove() {}, contains: () => false }, getClientRects: () => [1], animate(b, o) { const a = { finish: () => a.onfinish() }; this.bewegt.push({ b, o, a }); return a; } });
let e = teil();
const teile = {}, q = (id) => (teile[id] ??= id === "#buehne" ? e : teil());
globalThis.matchMedia = () => ({ matches: false });
let n = 0;
window.EFFEKTE = "aus";
wechseln(q, () => n++);
auffahren(q);
assert.equal(n, 1);
assert.ok(e.klassen.has("auf"), "Scheinwerfer sind auch ohne Bewegung an");
assert.equal(Object.values(teile).flatMap((x) => x.bewegt).length, 0);
window.EFFEKTE = "sparsam";
auffahren(q);
// Nur Hebebühne, Mechbild und die Punkte am Mech fahren, alle gleich, nie länger als eine Sekunde
assert.deepEqual(Object.keys(teile).filter((id) => teile[id].bewegt.length), ["#plattform", "#mechbild", "#zlinien"]);
assert.deepEqual(teile["#plattform"].bewegt[0].b, teile["#mechbild"].bewegt[0].b);
wechseln(q, () => n++);
assert.equal(n, 1, "erst unten wird getauscht");
assert.ok(ueberspringen());
assert.equal(n, 2);
await new Promise((r) => setTimeout(r, 500));
assert.equal(n, 2, "kein zweiter Tausch nach dem Überspringen");
for (const x of Object.values(teile)) for (const { o } of x.bewegt) assert.ok(o.duration + (o.delay || 0) <= 1300, o.duration);
// Figur und Pult sind zwei Bilder (Harry 29.12.: das Pult wächst mit der Halle): Pult, Ruhe-Bild, Tipp-Bild und die Lämpchen liegen deckungsgleich, sonst springt die Hand
const mass = (id) => Object.fromEntries([...css.match(new RegExp(id + "\\{[^}]*"))[0].matchAll(/(left|bottom|width|height|top):(-?\d+)px/g)].map((m) => [m[1], +m[2]]));
const vater = mass("#vater");
assert.deepEqual(mass("#vatertipp"), vater);
assert.ok(css.includes("#vatertipp2,#vatertipp{"), "zweites Tipp-Bild liegt genauso");
// Die zwei Tipp-Bilder zeigen sich nie zugleich: gleicher Takt, getrennte Zeiten
{
  const an = (name) => {
    const k = css.match(new RegExp("@keyframes " + name + "\\{(.*?\\})\\}"))[1], p = [];
    for (const [, zeiten, o] of k.matchAll(/([\d.%,]+)\{opacity:([\d.]+)\}/g)) for (const z of zeiten.split(",")) p.push([parseFloat(z), +o]);
    p.sort((a, b) => a[0] - b[0]);
    return p.flatMap(([z, o], i) => (o ? [[z, p[i + 1][0]]] : []));
  };
  const a = an("zhand"), b = an("zhand2");
  assert.ok(a.length && b.length);
  for (const [s, e] of a) for (const [s2, e2] of b) assert.ok(e <= s2 || e2 <= s, "Tipp-Bilder überschneiden sich");
  assert.ok([...a, ...b].reduce((n, [s, e]) => n + e - s, 0) < 25, "meistens Ruhe");
  assert.equal((css.match(/animation:zhand2? 13s step-end infinite/g) || []).length, 2);
}
assert.deepEqual(mass("#pult"), vater);
assert.ok(/q\("#pult"\)\.hidden = ps !== PULT/.test(lies("js/artefakt-ui.js")), "Flimmern nur am heutigen Pult");
assert.ok(!/#pult\{[^}]*display/.test(lies("css/zentrale.css")), "hidden muss am Pult wirken");
assert.deepEqual(mass("#pultbild"), vater);
// Die Hände liegen auf den Tasten: das Pult-Bild steht im Aufbau vor der Figur, bei gleicher Ebene also darunter
{
  const ui = readFileSync(new URL("../js/artefakt-ui.js", import.meta.url), "utf8"), z = (id) => +css.match(new RegExp(id + "\\{[^}]*z-index:(\\d+)"))[1];
  assert.ok(ui.includes('<img id="pultbild" alt=""><img id="vater" alt="">') && z("#pultbild") === z("#vater"), "Pult unter der Figur");
}
assert.ok(Math.abs(vater.width / vater.height - 581 / 900) < 0.01, "Seitenverhältnis des Bildes");
assert.ok(!css.includes("steuerpult") && !buehneHtml.includes("steuerpult"), "das alte Pult ist weg");
// Das Leuchten sitzt auf den Tasten unter der tippenden Hand (Bilder unterscheiden sich in 200 bis 307 / 381 bis 454 von 581 x 900, Tasten bis 375)
const taste = mass("\\.ztaste"), f = vater.width / 581;
assert.ok(taste.left >= 240 * f - 1 && taste.left + taste.width <= 375 * f + 1 && taste.top >= 375 * f - 1 && taste.top + taste.height <= 460 * f + 1, JSON.stringify(taste));
// Mann und Pult liegen über den Linien, sonst läuft die Linie zum Mech über das Pult
{
  const z = (id) => +css.match(new RegExp(id + "\\{[^}]*z-index:(\\d+)"))[1];
  assert.ok(z("#vater") > z("#zlinien") && z("#vatertipp") > z("#zlinien") && z("#pult") > z("#zlinien"));
}
// Das Pult endet links von den Ketten (124), sonst verdeckt es sie
assert.ok(vater.left + vater.width <= 118, "Pult vor den Ketten");
// Querformat-Pfeil: war schon einmal beim Überschreiben der Datei verloren (7674aa3)
assert.ok(css.includes("@keyframes zpfeil-weg") && css.includes('#ausruestung-bereich::after{content:"▼"'), "Pfeil fehlt");
console.log("ok zentrale");

// Jeder der zwölf Mechs hat seine gemessene Ketten-Linie, sonst steht er neben der Plattform
{
  const { KETTE, aufstellen } = await import("../js/zentrale.js");
  assert.deepEqual(Object.keys(KETTE).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const [u, x, w] of Object.values(KETTE)) assert.ok(u > 0.95 && u <= 1 && x > 0.4 && x < 0.6 && w > 0.7 && w < 0.9);
  const gesetzt = {};
  aufstellen(() => ({ style: { setProperty: (k, v) => (gesetzt[k] = v) } }), 12);
  assert.deepEqual(gesetzt, { "--ku": 0.99, "--kx": 0.491, "--kw": 0.848 });
}

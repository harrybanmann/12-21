// Startseiten im Wechsel (Harry 29.12.2026): jedes Mal eine andere, zuerst die leichteste, vorgeladen wird nur die gezeigte
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import vm from "node:vm";
const pfad = (n) => new URL("../" + n, import.meta.url), lies = (n) => readFileSync(pfad(n), "utf8");
const skript = lies("index.html").match(/<script>\s*\/\/ Startseite wählen[\s\S]*?<\/script>/)[0].replace(/<\/?script>/g, "");
const start = (fach, quer = false) => {
  const links = [], window = {};
  vm.runInNewContext(skript, { window, innerWidth: quer ? 844 : 390, innerHeight: quer ? 390 : 844, localStorage: { getItem: (k) => fach[k] ?? null }, document: { createElement: () => ({}), head: { appendChild: (l) => links.push(l) } } });
  return { nr: window.STARTSEITE, dateien: links.map((l) => l.href.split("?")[0]) };
};
const reihe = [...skript.matchAll(/^\s*\["(\d+)", "/gm)].map((m) => m[1]);
assert.ok(reihe.length > 1 && new Set(reihe).size === reihe.length);
assert.equal(start({}).nr, reihe[0]);
reihe.forEach((n, i) => assert.equal(start({ startseite: n }).nr, reihe[(i + 1) % reihe.length]));
{ // zwei volle Runden: jede Seite genau zweimal, nie zweimal hintereinander
  const fach = {}, folge = reihe.concat(reihe).map(() => (fach.startseite = start(fach).nr));
  assert.deepEqual(folge, [...reihe, ...reihe]);
}
assert.equal(start({ startseite: "7" }).nr, reihe[0]); // Seite gibt es nicht mehr
// kurz neu geöffnet oder Intro aus: nichts laden
assert.deepEqual(start({ "intro-zuletzt": String(Date.now()) }), { nr: undefined, dateien: [] });
assert.deepEqual(start({ "intro-aus": "1" }), { nr: undefined, dateien: [] });

const gewicht = {};
for (const quer of [false, true])
  for (const n of reihe) {
    const { nr, dateien } = start({ startseite: reihe[(reihe.indexOf(n) + reihe.length - 1) % reihe.length] }, quer);
    assert.equal(nr, n);
    for (const d of dateien) {
      assert.ok(existsSync(pfad(d)), d);
      const andere = d.match(/startseiten\/(\d+)\//) || d.match(/startseite-(\d+)\./);
      if (andere) assert.equal(andere[1], n, "Seite " + n + " lädt " + d);
    }
    if (!quer) gewicht[n] = dateien.reduce((s, d) => s + statSync(pfad(d)).size, 0);
  }
assert.equal(Object.entries(gewicht).sort((a, b) => a[1] - b[1])[0][0], reihe[0], "Die leichteste Seite steht zuerst " + JSON.stringify(gewicht));
// Bilder in den Stilen gibt es
for (const n of ["", "-w", ...reihe.map((r) => "-" + r)]) for (const [, b] of lies(`css/startseite${n}.css`).matchAll(/url\(\.\.\/([^)]+)\)/g)) assert.ok(existsSync(pfad(b)), n + " " + b);
console.log("ok startseiten", JSON.stringify(gewicht));

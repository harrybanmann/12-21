// Aufruf: node tests/hoehle.test.mjs — Dungeons als Höhlen (Harry 28.12.2026): Bilder da, Stellen im Bild, endloses Mitlaufen ohne Sprung.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
await import("../buehne/hoehle.js");
const { HOEHLEN, BREIT, OBEN, HOCH, BODEN, anteil } = globalThis.HOEHLETEST;
for (const [n, k] of Object.entries(HOEHLEN)) {
  assert.ok(existsSync(new URL(`../buehne/img/hoehle-${n.padStart(2, "0")}.webp`, import.meta.url)), n);
  if (k.kammer) assert.ok(existsSync(new URL(`../buehne/img/hoehle-${n.padStart(2, "0")}-auf.webp`, import.meta.url)), n + " auf");
  assert.ok(k.grund, n);
  for (const [x, y] of [...(k.augen || []), ...(k.tropfen || []), ...(k.dampf || []), ...(k.funken || []), ...(k.schatten || []), ...(k.wackler || []), ...(k.puls || []).flat(), ...(k.knochen || []), ...(k.vorn ? [...k.vorn.unten, ...k.vorn.oben] : [])]) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, n);
  for (const f of ["staub", "feuerFarbe", "leuchtFarbe", "lampenFarbe", "kernFarbe"]) assert.match(k[f] || "0,0,0", /^\d+,\d+,\d+$/);
  for (const [x, y] of [...(k.feuer || []), ...(k.leucht || []), ...(k.lampen || []), ...(k.kern ? [k.kern] : []), ...(k.rad || []), ...(k.kammer ? [k.kammer] : [])]) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
}
assert.ok(BREIT > 1); // zwei Bilder nebeneinander decken die Bühne an jeder Stelle
assert.ok(Math.abs(OBEN + HOCH - 1) < 1e-9);
assert.ok((BODEN - OBEN) / HOCH > 0.75); // gefahren wird auf dem gemalten Boden
assert.deepEqual([anteil(1.25), anteil(-0.25), anteil(0)], [0.25, 0.75, 0]);
const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
for (const s of ["HOEHLE.setzen(", "HOEHLE.fahren(", "HOEHLE.malen(", "HOEHLE.eingang(", "window.RANDRISS=!window.HOEHLE?.an"]) assert.ok(b.includes(s), s);

// In der Höhle bleibt die Welt draußen stehen (kein Bild der Höhlen-Welt laden), beim Verlassen wird sie nachgezogen
{
  const zeile = (anfang) => b.split("\n").find((l) => l.startsWith(anfang)), gezeichnet = [];
  const w = new Function("document", "gezeichnet", `var z=1,s=1,zt="tag",WALT=false,window={WEIT:true,HOEHLE:{an:false}},weit={dataset:{p:"da"}};
    function draw(){window.OHNERISS=window.RANDRISS=0;if(WALT=!!(window.HOEHLE?.an&&weit.dataset.p))return;gezeichnet.push(z+zt)}
    ${zeile("window.SZENE=")}; return window;`)({ body: { dataset: {} } }, gezeichnet);
  assert.ok(zeile("function weitStellen()").includes("if(WALT=!!(window.HOEHLE?.an&&weit.dataset.p))return;"));
  w.HOEHLE.an = true; w.SZENE(7, 1, "tag"); w.SZENE(1, 1, "nacht");
  assert.deepEqual(gezeichnet, []);
  w.HOEHLE.an = false; w.SZENE(1, 1, "nacht"); w.SZENE(1, 1, "nacht");
  assert.deepEqual(gezeichnet, ["1nacht"]);
}

// Kern der Bühnen-Ebene ohne Browser: jede Einstellung einmal malen, auch die, die noch keine Höhle benutzt
{
  let gemalt = 0;
  const ctx = new Proxy({}, { get: (o, n) => n in o ? o[n] : n === "getImageData" ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : /^create/.test(n) ? () => ({ addColorStop() {} }) : () => void gemalt++, set: (o, n, v) => ((o[n] = v), true) });
  const knoten = () => { const k = { style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {} }, getContext: () => ctx, before() {}, append() {}, complete: true, naturalWidth: 64, naturalHeight: 48 }; Object.defineProperty(k, "firstChild", { get: () => (k.kind ||= knoten()) }); return k; };
  const quelle = readFileSync(new URL("../buehne/hoehle.js", import.meta.url), "utf8").replace("  const HOEHLEN = {", `  const HOEHLEN = {
    99: { grund: '#000', staub: '1,1,1', kammer: [0.5, 0.5, 0.1], teilchen: { farbe: '1,2,3', n: 4, steigt: -0.1, blatt: true }, feuer: [[0.5, 0.5, 0.1]], leucht: [[0.5, 0.5, 0.1]], lampen: [[0.5, 0.5, 0.1, 0.1]], kern: [0.5, 0.5, 0.1], rad: [[0.5, 0.5, 0.1]], schatten: [[0.5, 0.5, 0.1]], puls: [[[0.4, 0.5], [0.6, 0.5]]], dampf: [[0.5, 0.5, 1]], funken: [[0.5, 0.5]], tropfen: [[0.5, 0.2, 0.8]], augen: [[0.5, 0.5]], wackler: [[0.5, 0.5, 0.1, 0.1]], nebel: '1,1,1', tiere: 5, steine: '1,1,1', knochen: [[0.1, 0.1], [0.2, 0.1], [0.2, 0.2]], vorn: { unten: [[0.1, 0.1], [0.2, 0.1], [0.2, 0.2]], oben: [[0.1, 0.1], [0.2, 0.1], [0.2, 0.2]] } },`);
  const fenster = {}, dok = { head: knoten(), body: knoten(), createElement: knoten, getElementById: knoten };
  let uhr = 1000;
  const bildNr = [], geladen = () => bildNr.filter((k) => k.src).map((k) => k.src);
  new Function("window", "document", "Image", "performance", "matchMedia", quelle)(fenster, dok, function () { const k = knoten(); k.decode = async () => {}; bildNr.push(k); return k; }, { now: () => uhr }, () => ({ matches: false }));
  const H = fenster.HOEHLE;
  assert.deepEqual([H.hat(99), H.kammer(99), H.hat(77), H.kammer(12)], [true, true, false, false]);
  // Geladen wird erst bei Bedarf: beim Start nichts, vorab nur die angesehene Höhle, die vorige wird wieder frei
  assert.deepEqual(geladen(), []);
  for (const n of [1, 1, 2, 1]) H.vorladen(n);
  assert.deepEqual(geladen(), ["img/hoehle-01.webp", "img/hoehle-02.webp", "img/hoehle-01.webp"]);
  await H.vorladen(77); // gibt es nicht: trotzdem fertig
  H.setzen(99, true);
  assert.equal(fenster.RANDRISS, false);
  for (const e of ["voll", "sparsam"]) { fenster.EFFEKTE = e; gemalt = 0; for (let i = 0; i < 60; i++) { uhr += 200; H.malen(ctx, 2680); H.vorn(ctx, 2680); if (i % 12 === 3) H.treffer(900); } H.eingang(ctx, 2680); assert.ok(gemalt > 500); }
  gemalt = 0; H.beute(ctx, 2680, 900, 4000); assert.equal(gemalt, 0); // Kammer noch zu
  H.oeffnen(); uhr += 1500;
  H.malen(ctx, 2680); H.beute(ctx, 2680, 900, 4000); assert.ok(gemalt > 50);
  H.setzen(0); gemalt = 0; H.malen(ctx, 2680); H.beute(ctx, 2680, 900, 4000); assert.equal(gemalt, 0);
  assert.equal(fenster.RANDRISS, true);
  H.setzen(99, true); fenster.EFFEKTE = "aus"; gemalt = 0; H.malen(ctx, 2680); H.vorn(ctx, 2680); H.treffer(5); H.eingang(ctx, 2680); assert.equal(gemalt, 0); // „Effekte aus“
}

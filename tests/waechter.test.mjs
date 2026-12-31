// Aufruf: node tests/waechter.test.mjs — eigene Wächter der Höhlen (Harry 28.12.2026): Gelenke, Auftritt, Zerfallen, Einträge vollständig.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const buehne = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const fenster = {}, bild = function () { Object.assign(this, { complete: true, naturalWidth: 100, naturalHeight: 200 }); };
new Function("window", "document", "Image", readFileSync(new URL("../buehne/waechter.js", import.meta.url), "utf8"))(fenster, {}, bild);
const W = fenster.HWAECHTER, nah = (a, b, e = 1) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < e, `${a} statt ${b}`));

// Jeder Eintrag: Bilder da, Teile und Eltern bekannt, Schaden je Salve wie beim bisherigen Wächter
const i = buehne.indexOf("const GD=") + 9, GD = JSON.parse(buehne.slice(i, buehne.indexOf(",GHP=", i)));
for (const [n, F] of Object.entries(W.FIGUREN)) {
  const da = new Set(F.teile.flatMap((q) => (q.knie ? [q.n, q.n + "u"] : [q.n])));
  F.teile.forEach((q, i) => {
    for (const b of q.takte ? Array.from({ length: q.takte }, (_, i) => q.b + "-" + i) : [q.b]) assert.ok(existsSync(new URL(`../buehne/waechter/${F.name}/${b}.webp`, import.meta.url)), b);
    if (q.an) assert.ok(da.has(q.an), q.an);
    assert.ok(q.g && q.p, F.name + " " + q.n);
  });
  for (const w of F.qs) {
    for (const [t] of w.m) assert.ok(da.has(t), t);
    for (const t of [...Object.keys(w.hol || {}), ...Object.keys(w.los || {})]) assert.ok(da.has(t), t);
    // Kleine Gegner (100 + Höhle): Schaden je Salve wie bei Soldat oder Fahrzeug
    assert.ok(n > 100 ? [0.045, 0.066].some((d) => Math.abs(d - w.n * w.d) < 1e-9) : GD[n][3].qs.some((v) => Math.abs(v.n * v.d - w.n * w.d) < 1e-9), F.name + " " + w.k);
  }
}

// Probe-Figur
W.FIGUREN[99] = {
  name: "probe", gross: 1.4, hoch: 900, breit: 600, mitte: 300, schritt: 60, hub: 40, auge: [["kopf", [250, 100], 20, "1,2,3"]],
  teile: [
    { n: "beinu", b: "b", g: [300, 700], p: [0, 0] }, { n: "bein", b: "b", an: "torso", g: [300, 500], p: [0, 0], bein: 0, knie: [280, 700], fuss: [300, 880] },
    { n: "torso", b: "t", g: [300, 500], p: [0, 0] }, { n: "arm", b: "a", an: "torso", g: [350, 300], p: [0, 0] }, { n: "kopf", b: "k", an: "torso", kopf: 1, g: [280, 200], p: [0, 0] },
  ],
  qs: [{ k: "stein", n: 1, i: 1, d: 0.045, c: "1,2,3", m: [["arm", [350, 600]]], hol: { arm: 1 } }],
};
assert.equal(W.bereit(99), 99);
assert.equal(W.bereit(98), 0);
const f = { hw: 99, x: 3000, stop: 1700, y: 0, t: 0, gg: 0, wk: 0, kx: 0, cd: 50, an: 1 };
let m = W.haltung(f);
nah(m.torso, [1, 0, 0, 1, 0, 0]);
nah(W.punkt(f, 0, -5), [0, -5]);
// Der Fuß bleibt im Stand auf dem Boden, auch wenn der Körper wippt
f.wk = 1;
for (f.gg = 0; f.gg < 3; f.gg += 0.3) { m = W.haltung(f).beinu; const y = m[1] * 300 + m[3] * 880 + m[5]; if (f.gg / (2 * Math.PI) < 0.6) nah([y], [880], 6); }
// Auftritt: erst schwarz, am Platz genau ein Gebrüll
let laut = 0;
W.schritt(f, 1, () => laut++); assert.equal(f.dk, 1);
f.x = 1700; for (let i = 0; i < 40; i++) W.schritt(f, 1, () => laut++);
assert.deepEqual([laut, f.dk, f.br], [1, 0, 0]);
// Auftritt: aus dem Dunkel in der Höhle, der Kampf wartet knapp zwei Sekunden; ohne Effekte steht er sofort da
const a1 = { hw: 99 }, a2 = { hw: 99 }; W.auftritt(a1, 1700); assert.deepEqual([a1.x, W.wartet()], [2260, true]);
fenster.EFFEKTE = "aus"; W.auftritt(a2, 1700); assert.deepEqual([a2.x, a2.da], [1700, 1]); delete fenster.EFFEKTE;
// Ausholen dreht den Arm, danach kommt er zurück
f.q = { i: 0, t: 0 }; for (let i = 0; i < 20; i++) W.schritt(f, 1); assert.ok(f.hz.arm > 0.9);
f.q = null; for (let i = 0; i < 30; i++) W.schritt(f, 1); assert.ok(f.hz.arm < 0.05);
// Fahrzeug: Räder drehen mit der Strecke, Kopf bewegt sich ohne eigene Angabe; Schwebende bleiben über dem Boden
W.FIGUREN[97] = { name: "wagen", gross: 1, hoch: 500, breit: 900, mitte: 450, schwebt: 20, auge: [], qs: [], teile: [{ n: "rumpf", b: "rumpf", g: [450, 300], p: [0, 0] }, { n: "kopf", b: "kopf", an: "rumpf", g: [200, 200], p: [0, 0] }, { n: "r1", b: "rad", an: "rumpf", g: [300, 450], p: [0, 0], rollt: 50 }] };
W.bereit(97);
const v = { ...f, hw: 97, wk: 1, t: 4 }, w0 = W.haltung(v), w1 = W.haltung({ ...v, x: v.x - 20 });
assert.ok(w0.rumpf[5] < 0 && w0.kopf[1] !== w0.rumpf[1] && Math.sin(Math.atan2(w1.r1[1], w1.r1[0]) - Math.atan2(w0.r1[1], w0.r1[0])) < 0);
assert.ok(Number.isFinite(W.weite(v)));
const t = W.truemmer(f); assert.equal(t.length, 5); for (const q of t) assert.ok([q.x, q.y, q.r, q.k].every(Number.isFinite));
for (const s of ["HWAECHTER.malen(", "HWAECHTER.schritt(", "HWAECHTER.truemmer(", "HWAECHTER.bereit("]) assert.ok(buehne.includes(s), s);
// Querformat: zu hoch fürs Bild heißt kleiner, mit Platz volle Größe. bis() sagt, wann der letzte Auftritt endet
W.laden(1); const voll = W.eintrag(1).gd.h; assert.ok(Math.abs(W.eintrag(1, voll / 2).gd.h - voll / 2) < 1); assert.equal(W.eintrag(1, voll * 3).gd.h, voll);
const vorher = W.bis(); W.auftritt({ hw: 1 }, 100); assert.ok(W.bis() > vorher && W.wartet());

// Kleine Gegner der Höhlen: zwölf, jeder bewegt sich nach seiner Bauart und steht ohne Bewegung genau wie gemalt
for (let n = 101; n <= 112; n++) {
  assert.equal(W.bereit(n), n);
  const F = W.FIGUREN[n], ruhig = { hw: n, x: 0, stop: 0, y: 0, t: 0, gg: 0, wk: 0, kx: 0, cd: 50, an: 1, da: 1 }, geht = { ...ruhig, x: -40, t: 5, gg: 2, wk: 1, dreh: 0.3 };
  const a = W.haltung(ruhig), b = W.haltung(geht);
  assert.ok(F.teile.every((q) => a[q.n].every(Number.isFinite) && b[q.n].every(Number.isFinite)), F.name);
  const bewegt = F.teile.filter((q) => q.bein !== undefined || q.rollt || q.rad || q.takte || q.flackert);
  assert.ok(bewegt.length, F.name + " bewegt nichts");
  for (const q of bewegt) assert.ok(q.takte || a[q.n].slice(0, 4).some((v, i) => Math.abs(v - b[q.n][i]) > 0.005), F.name + " " + q.n);
  assert.equal(W.gang(n), F.schwebt ? 2 : F.schritt ? 0 : 1);
  ruhig.x = 2500; // weit weg vom Halteplatz: trotzdem in Farbe
  W.schritt(ruhig, 1, () => assert.fail("kleine Gegner brüllen nicht")); assert.equal(ruhig.dk, 0);
}
// Erst die Höhle lädt sie, die Welt nicht
assert.match(buehne, /HWAECHTER\.laden\(100\+d\.nummer\)/);
assert.match(readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), /vorladen\?\.\(100 \+ nr\)/);
// Jeder hat seine eigene Munition und eine eigene Art zu zerspringen (Harry 28.12.2026)
const stile = [];
// Schon moderne Waffen (Harrys „passt“, 29.12.2026): zwei verschiedene, aus dem Block HKNEU
const MODERN = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112];
for (const n of MODERN) for (const { stil } of W.figur(n).qs) {
  stile.push(stil);
  assert.ok(buehne.slice(buehne.indexOf("const HKNEU")).includes(`\n    ${stil.slice(1)}: `), stil + " fehlt");
}
for (let n = 101; n <= 112; n++) {
  if (MODERN.includes(n)) continue;
  const F = W.figur(n), [a, b] = F.qs.map((q) => q.stil);
  assert.equal(a, b);
  stile.push(a);
  const v = buehne.slice(buehne.indexOf(`    ${a.slice(1)}: { c: '`)), ein = v.slice(0, v.indexOf("\n    //"));
  for (const k of ["mal(", "flug", "knall(", "muendung("]) assert.ok(ein.includes(k), a + " ohne " + k);
  const tod = buehne.match(new RegExp(`\\n    ${n}: \\{ (.*) \\},`))[1];
  for (const [, t] of tod.matchAll(/'([a-z0-9-]+)'/g)) assert.ok(F.teile.some((q) => q.n === t) || buehne.includes(`${t}: () =>`), n + " " + t);
}
assert.equal(new Set(stile).size, 24);
// Die zwölf Wächter: zwei Angriffe mit je eigener Munition, dazu ein eigener Knall und eigene Teile
const todArt = buehne.slice(buehne.indexOf("const TOD_ART"));
for (let n = 1; n <= 12; n++) {
  const F = W.figur(n);
  for (const { stil, k } of F.qs) { if (k === "saege" || k === "hieb") continue; /* Sägeblatt malt die Bühne selbst, beim Hieb trifft die Waffe */ assert.ok(stil, F.name + " schießt ohne eigene Munition"); stile.push(stil); if (stil[0] === "h") assert.ok(buehne.includes(`\n    ${stil.slice(1)}: `), stil); }
  const tod = todArt.match(new RegExp(`\\n    ${n}: \\{ (.*) \\},`))[1];
  assert.match(tod, /knall: '\w+'/);
  for (const [, t] of tod.matchAll(/'([a-zA-Z0-9-]+)'/g)) assert.ok(F.teile.some((q) => q.n === t) || buehne.includes(`${t}: () =>`) || buehne.includes(`\n    ${t}: { c: '`), F.name + " " + t);
}
assert.equal(new Set(stile).size, 47);
// Wächter 7 (Harry 31.12.): Raketensprung an den Mech. Weich ohne Sprung, Fäuste beim Treffer am Ziel, am Ende steht er wieder
{
  const P = W.SPRUNG, ziel = [-700, 200]; let vor = W.sprungStand(0, ziel), hoch = 0;
  for (let t = 0.25; t <= P.ENDE; t += 0.25) {
    const s = W.sprungStand(t, ziel); hoch = Math.min(hoch, s.dy);
    assert.ok(Math.abs(s.dx - vor.dx) < 45 && Math.abs(s.dy - vor.dy) < 90 && Math.abs(s.torso - vor.torso) < 0.12 && Math.abs(s.armV[0] - vor.armV[0]) < 0.45, "Sprung bei " + t);
    vor = s;
  }
  assert.ok(hoch < -150); for (const k of ["dx", "dy", "tief", "torso", "luft", "schub"]) assert.ok(Math.abs(vor[k]) < 1e-6, k);
  const F = W.laden(7), g = { hw: 7, x: 1500, y: 0, t: 3, gg: 0, wk: 0, kx: 0, br: 0, wi: 0, hz: {} };
  assert.ok(F.qs[0].sturz && !F.posen); W.sturzStart(g, 600, -150, 0.75); g.stz = W.hieb(g);
  const p = W.punkt(g, ...F.qs[0].spitze); assert.ok(Math.hypot(g.x + p[0] * 0.75 - 600, p[1] * 0.75 + 150) < 25, "Faust trifft");
}
// Luftangriff des ersten Wächters: sechs Bilder in fester Folge, Stoss bis zum Mech und zurück, kein Sprung, jedes Bild liegt da
{
  const fs = await import("node:fs");
  const F = W.figur(1), ziel = [F.mitte - 1800, F.hoch - 180], folge = [];
  let vor;
  for (let j = 0; j < 36; j += 0.1) {
    const s = W.flugStand(F, j, 0, ziel);
    if (folge.at(-1) !== s.bild) folge.push(s.bild);
    if (vor) assert.ok(Math.hypot(s.dx - vor.dx, s.dy - vor.dy) < 100, "Sprung bei Bild " + j);
    if (vor) assert.ok(Math.abs(s.dreh - vor.dreh) < 0.05, "Kippsprung bei Bild " + j);
    vor = s;
  }
  assert.deepEqual(folge, ["stoss", "offen", "funken", "zurueck"]);
  // das ruhige Schweben kommt weich zurück, kein Sprung am Ende des Angriffs
  assert.ok(W.ruheAnteil(35.99, 0) > 0.99 && W.ruheAnteil(18, 0) === 0 && W.ruheAnteil(-1, 0) === 1);
  for (let j = 0.1; j < 36; j += 0.1) assert.ok(Math.abs(W.ruheAnteil(j, 0) - W.ruheAnteil(j - 0.1, 0)) < 0.02, "Schwebesprung bei " + j);
  assert.ok(W.flugStand(F, 9, 0, ziel).dx < -1000, "er kommt beim Mech an");
  assert.ok(Math.hypot(vor.dx, vor.dy) < 20 && Math.abs(vor.dreh) < 0.01, "er ist wieder an seinem Platz");
  assert.equal(W.flugStand(F, -1, 0).bild, "schweben");
  assert.equal(W.flugStand(F, -1, 1).bild, "ausholen");
  for (const n of ["schweben", "ausholen", "stoss", "offen", "funken", "zurueck"]) assert.ok(fs.existsSync(new URL(`../buehne/waechter/${F.name}/flug-${n}.webp`, import.meta.url)), n);
}
// Harry 29.12.2026 zu Stand 7: der ganze Wächter bewegt sich, auch wenn er nicht schießt. Körper und beide Arme, nie ein Sprung
{
  const L = W.leben, v = [];
  for (let TM = 0; TM < 400; TM += 0.5) v.push(L(TM, -1, 0, 0));
  const spanne = (k) => Math.max(...v.map((x) => x[k])) - Math.min(...v.map((x) => x[k]));
  assert.ok(spanne("bieg") > 20, "der Körper wiegt sich sichtbar: " + spanne("bieg"));
  assert.ok(spanne("li") > 0.08 && spanne("re") > 0.08, "beide Arme heben sich: " + spanne("li") + " " + spanne("re"));
  assert.ok(spanne("brust") > 0.05 && spanne("sq") > 0.04, "er atmet");
  assert.ok(v.some((x) => x.li * x.re < -0.0002), "die Arme laufen nicht im Gleichtakt");
  for (let i = 1; i < v.length; i++) for (const k of ["bieg", "li", "re", "brust", "sq"]) assert.ok(Math.abs(v[i][k] - v[i - 1][k]) < (k === "bieg" ? 2.5 : 0.013), "Ruhe springt bei " + k + " " + i);
  // Ausholen lehnt ihn zurück, der Schuss wirft ihn nach vorn; am Übergang kein Sprung
  assert.ok(L(50, -1, 1, 0).bieg > 15 && L(50, 4, 0, 0).bieg < -12, "zurücklehnen, dann nach vorn");
  nah([L(50, 0, 0, 0).bieg], [L(50, -1, 1, 0).bieg], 4);
  let vor = L(50, 0, 0, 0);
  for (let j = 0.5; j < 46; j += 0.5) { const x = L(50 + j, j, 0, 0); assert.ok(Math.abs(x.bieg - vor.bieg) < 9.5, "Schuss springt bei " + j + ": " + vor.bieg + " auf " + x.bieg); vor = x; }
  // die Füße bleiben stehen, der Stumpf wandert mit dem Körper
  nah(W.versatz({ bieg: 30, brust: 0.05, li: 0.06, re: 0.06 }, 400, 439, 120, 439), [0, 0], 0.01);
  const d = W.versatz({ bieg: 30, brust: 0, li: 0.06, re: 0 }, 400, 439, 11, 157);
  assert.ok(d[0] > 12 && d[1] < -12, "Stumpf wandert mit: " + d);
}
// Wächter 7 und 8 bewegen sich über ihre Gelenke: jeder Name stimmt, sichtbar in Ruhe, nie ein Sprung, Füße bleiben stehen
for (const n of Object.keys(W.REGUNG).map(Number)) {
  const F = W.laden(n), R = W.REGUNG[n], namen = F.teile.map((q) => q.n), M = [];
  for (const t of [...Object.keys(R.regt), ...(R.gegen || [])]) assert.ok(namen.includes(t), F.name + " hat kein Teil " + t);
  const f = { hw: n, x: 0, y: 0, stop: 0, t: 0, wk: 0, kx: 0, gg: 0, wi: 0, cd: 99, rk: 0, da: 1, br: 0, hz: {} };
  for (let i = 0; i < 400; i++) { W.schritt(f, 0.5); f.t = 0; M.push(W.haltung(f)); }
  const weg = (t, [x, y]) => { const p = M.map((m) => [m[t][0] * x + m[t][2] * y + m[t][4], m[t][1] * x + m[t][3] * y + m[t][5]]); p.forEach((a, i) => i && assert.ok(Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) < 16, `${F.name}: ${t} springt`)); return Math.max(...p.map((a) => Math.hypot(a[0] - p[0][0], a[1] - p[0][1]))); };
  assert.ok(Math.max(...F.qs.flatMap((q) => q.m.map(([t, p]) => weg(t, p)))) > 5, F.name + " steht still");
  for (const t of R.gegen || []) assert.ok(weg(t, F.teile.find((q) => q.n === t).g) < 1, F.name + ": " + t + " hebt ab");
  for (const q of F.teile) if (q.fuss && !F.schwebt) assert.ok(weg(q.n + (q.knie ? "u" : ""), q.fuss) < 4, `${F.name}: Fuß ${q.n} rutscht ` + weg(q.n + (q.knie ? "u" : ""), q.fuss));
}
// Wächter 3 und 9: das Rohr senkt sich ohne Sprung auf den Mech, bleibt für alle Schüsse unten und geht weich zurück
for (const [hw, wis] of [[3, [1, 2]], [9, [0, 1]], [5, [0, 1]], [11, [0]], [12, [0]]]) for (const wi of wis) { // beim 3. ist Angriff 0 der Biss
  const F = W.laden(hw), w = F.qs[wi], f = { hw, x: 0, y: 0, stop: 0, t: 0, wk: 0, kx: 0, gg: 0, wi, cd: 40, an: 1, rk: 0, da: 1, br: 0, hz: {} }, [teil, xy] = w.m[0];
  let vor, frei = 0; const geh = () => { W.schritt(f, 0.5); f.t += 0.5; const p = W.punkt(f, teil, xy); if (vor && frei-- <= 0) assert.ok(Math.hypot(p[0] - vor[0], p[1] - vor[1]) < (F.schwebt ? 38 : 24), F.name + " springt " + Math.hypot(p[0] - vor[0], p[1] - vor[1])); vor = p; };
  for (; f.cd > 0; f.cd -= 0.5) geh();
  f.cd = 35; f.q = { i: 0, t: 0 };
  while (f.q) { geh(); f.q.t += 0.5; if (f.q.t >= f.q.i * w.i + w.v) { assert.ok(W.lauf(f) > 0.25 && W.lauf(f) < 0.6, F.name + " zielt auf den Mech: " + W.lauf(f)); f.q.i++; W.schuss(f); frei = 1; if (f.q.i >= w.n) { f.q = null; f.wi++; } } }
  for (let i = 0; i < 60; i++) geh();
  assert.ok(Math.abs(f.lebt.z[teil]) < 0.02, F.name + " kommt zurück");
}
console.log("Kleine Höhlen-Gegner: alles grün");

// Gemalte Haltungen: jedes Bild liegt da, und die Folge von Laden, Schießen, Treffer und Sturz stimmt
{
  const fs = await import("node:fs");
  for (const F of Object.values(W.FIGUREN)) for (const n in F.posen || {}) assert.ok(fs.existsSync(new URL(`../buehne/waechter/${F.name}/pose-${n}.webp`, import.meta.url)), F.name + " " + n);
  const f = { hw: 4, x: 0, stop: 0, y: 0, t: 0, gg: 0, wk: 0, kx: 0, cd: 50, an: 1, da: 1, wi: 0 }, geh = (n, o = {}) => { Object.assign(f, o); for (let i = 0; i < n; i++) W.schritt(f, 1, () => {}); return f.fig.n; };
  assert.equal(geh(1), "flug-1"); // Harry 31.12.: 4 fliegt
  assert.equal(geh(1, { cd: 5 }), "flug-1");
  assert.equal(geh(1, { cd: 50, q: { i: 0, t: 0 } }), "flug-4");
  assert.ok(W.lauf(f) > 0.2, "Lauf zeigt beim Schießen nach unten auf den Mech");
  assert.equal(geh(5, { q: null, wi: 1 }), "flug-1");
  assert.match(geh(12), /^flug-[123]$/);
  assert.equal(geh(1, { krit: 1 }), "flug-6");
  assert.match(geh(12), /^flug-[123]$/);
  assert.equal(geh(1, { q: { i: 2, t: 9 } }), "flug-5");
  assert.ok(W.lauf(f) > 0.2);
  assert.equal(W.truemmer(f).length, 0);
  // Jeder gemalte Wächter: alle Bilder seines Ablaufs gibt es, und beim Schießen aus einem Lauf zeigt der nach unten auf den Mech
  assert.ok(!W.FIGUREN[2].posen && W.REGUNG[2]); // Harry 31.12.: Wächter 2 bewegt sich über Gelenke
  for (const hw of [5, 7, 11, 12]) assert.ok(!W.FIGUREN[hw].posen && W.REGUNG[hw]); // Harry 31.12.: ebenso, die Ganzbilder ruckelten
  for (const hw of [4, 6, 10]) for (const wi of [0, 1]) {
    const F = W.FIGUREN[hw], g = { hw, x: 0, stop: 0, y: 0, t: 0, gg: 0, wk: 0, kx: 0, cd: 50, an: 1, da: 1, wi }, sieh = new Set(), lauf = (n, o) => { Object.assign(g, o); for (let i = 0; i < n; i++) { W.schritt(g, 1, () => {}); sieh.add(g.fig.n); } };
    lauf(130, {}); lauf(3, { cd: 5 }); lauf(1, { cd: 50, q: { i: 0, t: 0 } }); if (F.posen[g.fig.n][3]) assert.ok(W.lauf(g) >= 0.1, F.name + ' ' + g.fig.n);
    lauf(2, { q: { i: 2, t: 4 } }); lauf(40, { q: null, wi: wi + 1 }); lauf(20, { krit: 1 });
    for (const n of sieh) assert.ok(F.posen[n], F.name + ' ' + n);
    for (const k of [1, 2, 3, 4, 5]) assert.ok(F.posen['tod-' + k]);
    assert.match(g.fig.n, F.luft ? /^(flug|schweb)-[1-4]$/ : /^stehen/);
  }
}

// Normale Gegner haben hw = 0: die Platz-Rechnung darf dann keinen Wächter nachschlagen (Absturz 30.12.2026)
assert.ok(buehne.includes("-(f.hw&&f.hw<100?HWAECHTER.figur(f.hw).vor||0:0)"));
// Harry 31.12.: gemalte Haltungen bewegen sich sichtbar (Ausholen lehnt zurück, Schuss stößt vor), ohne umzukippen
{ const r = (o) => W.posenRegung({ uhr: 0, hol: 0, los: 0, dro: 0, ...o });
  assert.ok(r({ hol: 1 }).kipp - r({}).kipp > 0.05 && r({ los: 1 }).vor > 10);
  for (let uhr = 0; uhr < 400; uhr += 7) for (const k of ["hol", "los", "dro"]) { const R = r({ uhr, [k]: 1 }); assert.ok(Math.abs(R.kipp) < 0.2 && R.hoch > 0.9 && R.hoch < 1.1); }
  console.log("ok haltungs-regung"); }
{ // Boss-Wucht: Farbe und Sorte dürfen im Lager der Einschläge weder art (Zeichenart) noch d (Dauer) überschreiben, sonst bricht das Bild ab
  const html = (await import('node:fs')).readFileSync(new URL('../buehne/index.html', import.meta.url), 'utf8');
  const [, wucht] = html.match(/const wuchtSchuss = ([\s\S]*?)\n\n/);
  if (/\b(art|d): /.test(wucht) || /undefined, K\)/.test(wucht)) throw new Error('Wucht überschreibt art oder d');
}

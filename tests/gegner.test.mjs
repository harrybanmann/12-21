// Bewegung der normalen Gegner (buehne/gegner.js): Daten passen zu den Figuren, Füße rutschen nicht, Haltung bleibt ohne Schuss ruhig
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../buehne/" + p, import.meta.url), "utf8");
const fenster = {};
new Function("window", lies("gegner.js"))(fenster);
const G = fenster.GEGNER, html = lies("index.html");
const zeilen = html.split("\n"), a = zeilen.findIndex((z) => z.startsWith("const GD={")), e = zeilen.findIndex((z, i) => i > a && z.startsWith('Object.assign(GD,{"1a"'));
const GD = new Function(zeilen.slice(a, e + 1).join("\n") + "\nreturn GD")();
const drin = (v, x, y) => { let r = false; for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) if (v[i + 1] > y !== v[j + 1] > y && x < (v[j] - v[i]) * (y - v[i + 1]) / (v[j + 1] - v[i + 1]) + v[i]) r = !r; return r; };

for (const [k, d] of Object.entries(G.BEW)) {
  const [za, s] = k.split("|"), o = GD[za][s];
  for (const q of [...(d.J || []), ...(d.T || [])]) for (let i = 0; i < q.v.length; i += 2)
    assert.ok(q.v[i] > o.ox - 6 && q.v[i] < o.ox + o.w + 6 && q.v[i + 1] > o.oy - 6 && q.v[i + 1] < 6, `${k}: Umriss liegt neben dem Bild`);
  for (const q of d.J || []) {
    const [, hy, , ky, ax, ay] = q.p;
    assert.ok(hy < ky && ky < ay && ay < 0, `${k}: Hüfte, Knie, Knöchel stehen nicht untereinander`);
    assert.ok(drin(q.v, ax, ay), `${k}: Knöchel liegt nicht im Bein`);
    assert.ok(q.cut < ay, `${k}: Schnitt liegt unter dem Knöchel`);
  }
  if (d.J) { assert.ok(d.D > 0 && d.hub > 0, `${k}: Schrittweite fehlt`); assert.equal(new Set(d.J.map((q) => q.f)).size, d.J.length, `${k}: zwei Beine im gleichen Takt`); assert.equal(G.weite({ za, s: +s }), d.D * .9375, `${k}: Fuß rutscht`); }
}
// Zeitalter 1 ist das Muster: jede der 24 Figuren bewegt sich
for (const za of ["1", "1a", "1b", "1e", "1f", "1g"]) for (let s = 0; s < 4; s++) assert.ok(G.BEW[za + "|" + s], `${za}|${s} fehlt`);
// Andere Figuren, Wächter, Bosse und der Kreuzer bleiben beim alten Weg
for (const f of [{ za: "2a", s: 0 }, { za: "1a", s: 0, hw: 101 }, { za: 1, s: 3, boss: 1 }, { za: 1, s: 2, kr: 1 }]) assert.equal(G.daten(f), undefined);
// Rückstoß: die Mündung geht nur beim Schuss zurück, nicht mehr als angegeben
const M = G({ foeW: (h, x, y) => [x, y], haltung: () => ({ a: 0, by: 0, oy: 0, l: 0, w: 1, p: 0 }), ss: (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); } });
for (const [k, d] of Object.entries(G.BEW)) if (d.R) {
  const [za, s] = k.split("|"), f = { za, s: +s, t: 0 }, [x, y] = d.R;
  assert.deepEqual(M.foeW(M.haltung(f), x, y), [x, y]);
  const q = M.foeW(M.haltung({ ...f, ru: 1 }), x, y), w = Math.hypot(q[0] - x, q[1] - y);
  assert.ok(w > 5 && w <= d.R[5] + .01, `${k}: Rückstoß ${w}`);
}
// Alle 12 Zeitalter: jeder normale Gegner federt beim Schuss zurück, ohne Schuss bleibt die Haltung; Wächter, Bosse und Kreuzer unverändert
const M2 = G({ foeW: (h, x, y) => [x, y], haltung: () => ({ a: 0, by: 0, ox: 0, oy: 0, k: 0, l: 0, w: 0, p: 0, F: 7 }), ss: () => 0 });
for (const za in GD) { if (za === "kr") continue; for (let s = 0; s < 4; s++) {
  const ruhe = M2.haltung({ za, s, t: 0 }), schuss = M2.haltung({ za, s, t: 0, ru: 1 });
  assert.equal(ruhe.a, 0, `${za}|${s}: Haltung ohne Schuss`);
  assert.ok(schuss.a > .02 && (s === 2 ? schuss.ox > 10 : schuss.k > 20), `${za}|${s}: kein Rückstoß`);
  if (!G.BEW[za + "|" + s]) assert.equal(schuss.F, 7, `${za}|${s}: Flügelschlag bleibt`);
} }
for (const x of [{ hw: 101 }, { boss: 1 }, { kr: 1 }]) assert.equal(M2.haltung({ za: "2", s: 0, t: 0, ru: 1, ...x }).a, 0);
// Leben im Stand: deutlich sichtbar, Füße am Boden, versetzt, nicht alle gleich, Schritte bleiben im erlaubten Bereich
const M3 = G({ foeW: (h, x, y) => [x + (h.ox || 0), y + (h.oy || 0)], haltung: () => ({ a: 0, by: 0, ox: 0, oy: 0, k: 0, l: 0, w: 0, p: 0, F: 0, H: 320, c: 0, my: -170, b: 140 }), ss: (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); } });
let saat = 7; Math.random = () => (saat = saat * 16807 % 2147483647) / 2147483647; // fester Zufall: gleiches Ergebnis bei jedem Lauf
for (const za of ["1", "2a", "7e", "12g"]) for (let s = 0; s < 4; s++) {
  const F = [0, 1].map(() => ({ za, s, t: 0 })), kopf = [[], []], orte = new Set();
  for (let i = 0; i < 400; i++) F.forEach((f, n) => {
    G.leben(f, .035, -80, 90); f.t += .225;
    const h = M3.haltung(f), q = M3.foeW(h, -100, -170);
    kopf[n].push(q[1]);
    if (s !== 2) assert.ok(Math.hypot(...M3.foeW(h, 0, 0)) < .5, `${za}|${s}: Fuß rutscht`);
    assert.ok((f.schritt || 0) >= -80 && (f.schritt || 0) <= 90); orte.add(f.schritt || 0);
  });
  const hub = Math.max(...kopf[0]) - Math.min(...kopf[0]);
  assert.ok(hub > (s === 1 ? 18 : 30), // ohne Ducken (Harry 31.12.)
     `${za}|${s}: zu wenig Bewegung ${hub.toFixed(0)}`);
  assert.ok(kopf[0].some((y, i) => Math.abs(y - kopf[1][i]) > 8), `${za}|${s}: beide im gleichen Takt`);
  assert.ok(s === 2 ? orte.size === 1 : orte.size > 3, `${za}|${s}: keine Schritte`);
}
console.log("Bewegung der Gegner: alles grün");

// Harry 31.12.: jede gemalte Waffe schießt mit – jeder Lauf kommt dran, der Salvenschaden je Waffe bleibt gleich
{ const h = lies("index.html"), a = h.indexOf("{const ZWEIT="), e = h.indexOf("\n// Nachtliste 15", a);
  const GD = new Proxy({}, { get: (c, k) => c[k] ??= [0, 1, 2, 3].map(() => ({ q: {}, qs: [{ k: "schuss", n: 1, d: 12, m: [[0, 0]] }] })) });
  new Function("GD", h.slice(a, e))(GD);
  let n = 0;
  for (const k of Object.keys(GD)) for (const o of GD[k]) for (const w of o.qs) {
    n++;
    if (w.n < w.m.length) throw new Error(k + ": Lauf ohne Schuss");
    if (Math.abs(w.n * w.d - 12) > 1e-9) throw new Error(k + ": Salvenschaden geändert");
    if (w.k === "rakete" && !w.lo) throw new Error(k + ": Rakete ohne Öffnung");
  }
  console.log("ok zweitwaffen " + n);
}
// Harry 31.12.: die Kreuzer-Türme schießen ab Zeitalter 2, jede Mündung liegt im Bild
{ const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8"), T = JSON.parse(b.match(/const SCHMG=(.*);\n/)[1]);
  assert.equal(T.length, 12); assert.equal(T[0], 0);
  for (const z of T.slice(1)) assert.ok(z.length >= 2 && z.every((p) => p.every((v) => v > 0 && v < 1)));
  assert.ok(b.includes("if(!T||!(f.wi%2))return schRakete(f,w,i)")); console.log("ok kreuzer-tuerme"); }
// Harry 31.12.: alle Läufe feuern gleichzeitig, geteilte Läufe wechseln ab, der Salvenschaden bleibt
{ const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8"), a = b.indexOf("const LAUFNAH="), q = b.slice(a, b.indexOf("\nfunction foeStep(", a));
  const salve = Function("SCHMG", "SCHZ", "wM", q + ";return salve")([0, [[1, 2], [3, 4]]], 2, () => []);
  const mg = { m: [[0, 0]], n: 4, d: 0.02 }, gr = { m: [[99, 0]], n: 1, d: 0.09 }, alt = { m: [[5, 5]], n: 3, d: 0.03 }, o = { qs: [mg, gr, alt] };
  for (const w of [mg, gr]) { let shots = 0, dmg = 0; const V = salve({ wi: 0 }, o, w, 0).V;
    for (let i = 0; i < V; i++) for (const [x] of salve({ wi: 0 }, o, w, i).L) shots++, (dmg += x.d);
    assert.equal(V, 4); assert.equal(shots, 5); assert.ok(Math.abs(dmg - w.n * w.d) < 1e-9); }
  assert.equal(salve({ wi: 0 }, o, alt, 0).L.length, 2, "geteilter Lauf schießt nur einmal");
  assert.equal(salve({ hw: 2, wi: 0 }, o, gr, 0).L.length, 1);
  assert.equal(salve({ kr: 1, wi: 0, q: { i: 1 } }, {}, mg).V, 4);
  assert.equal(salve({ kr: 1, wi: 1 }, {}, mg, 0).L.length, 2);
  // Bosse ab Zeitalter 3: ein Geschoss je Takt (Aufruf wie im Spiel ohne Takt, q.i schon hochgezählt), Salvenschaden gleich
  { const w = { m: [[0, 0], [9, 9]], n: 6, d: 0.01 }, f = { boss: 3, q: { i: 0 } }; let shots = 0, dmg = 0;
    const V = salve({ boss: 3, q: { i: 1 } }, o, w).V;
    for (let i = 0; i < V; i++) { f.q.i = i + 1; for (const [x] of salve(f, o, w).L) shots++, (dmg += x.d); }
    assert.equal(shots, 6); assert.ok(Math.abs(dmg - w.n * w.d) < 1e-9); }
  console.log("ok salve"); }

// Harry 31.12.: größeres Geschoss = größere Explosion am Mech
{
  const src = readFileSync(new URL('../buehne/index.html', import.meta.url), 'utf8');
  const a = src.indexOf('const KALIBER='), b = src.indexOf('function bossHit', a);
  const [kaliber, bumm] = Function(src.slice(a, b) + ';return[kaliber,bumm]')();
  const e = (k, z) => bumm(kaliber({ k, z }));
  assert.equal(e('schuss', 1), 0);
  assert.equal(e('laser', 3), 0);
  assert.equal(e('gift', 1.2), 0);
  assert.ok(bumm(kaliber({ k: 'schuss', stil: 'hsturmkanone', z: .65 })) > 0);
  assert.ok(e('kugel', 1) > 0 && e('kugel', 1.7) > e('kugel', 1) && e('torpedo', 1.7) > e('kugel', 1.7));
}

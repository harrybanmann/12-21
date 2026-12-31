// Boss aus Teilen: Bilder liegen da, Füße rutschen nicht, Knie und Hüfte bleiben verbunden, gezielt wird nur aus den Gelenken
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const fenster = {}, B = new Function('window', 'Image', 'matchMedia', readFileSync(new URL('../buehne/bossfigur.js', import.meta.url), 'utf8') + ';return window.BFIGUR')(fenster, class {}, () => ({ matches: false }));
const feder = (a, d) => Object.fromEntries('SWAKLR'.split('').map((k) => [k, { a: k === 'S' ? a * 100 : a, d }]));
const weg = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

for (const boss of [1, 2, 3, 4, 5]) {
const F = B.FIGUREN[boss];
test('alle Bilder liegen im Ordner', () => { assert.ok(existsSync(new URL('../buehne/' + F.ordner + 'karte.webp', import.meta.url))); for (const n of [...F.teile.map((t) => t[0]), ...Object.keys(F.posen)]) assert.ok(existsSync(new URL('../buehne/' + F.ordner + n + '.webp', import.meta.url)), n); });
test('Beine bleiben verbunden und stehen fest', () => {
  for (const a of [-0.4, 0, 0.4]) for (const d of [-40, 0, 40]) {
    const L = B.skelett({ boss, hp: 1, t: 7, g: feder(a, d), fig: { lande: 1 } });
    for (const n of F.teile) assert.ok(L[n[0]], n[0]);
    for (const n in F.beine) {
      const [h, k, u] = F.beine[n], p = (t, q) => B.punktMit(L[t + '-' + n], q);
      assert.ok(weg(p('schenkel', h), B.punktMit(L.becken, h)) < 0.01); assert.ok(weg(p('schenkel', k), p('bein', k)) < 0.01); assert.ok(weg(p('bein', u), u) < 0.01); assert.deepEqual(p('fuss', u), u);
    }
  }
});
if (F.beine.v) test('Gehen: Fuß am Boden wandert genau mit der Straße', () => {
  const f = { boss, hp: 1, t: 0, g: feder(0, 0), v: 6, cy: 0, nr: 2 }; let vor, boden = 0;
  for (let i = 0; i < 80; i++) { B.schritt(f, 0.5); const p = B.skelett(f)['fuss-v']; if (i > 40 && p[5] > -0.01 && vor?.[5] > -0.01) { boden++; assert.ok(p[4] > vor[4]); } vor = p; }
  assert.ok(boden > 5);
});
test('Nur Gelenke: das Rohr senkt sich ohne Ruck, zielt beim ersten Schuss und kommt zurück', () => {
  for (const nr of [0, 1, 2]) { const f = { boss, hp: 1, t: 0, g: feder(0, 0), nr, cy: 20 }; let v; const geh = () => { f.t += 0.5; B.schritt(f, 0.5); assert.equal(f.fig.n, ''); const m = B.punktMit(B.skelett(f).kanone, F.rohre.find((r) => r[0] === 'kanone')[1]); if (v) assert.ok(weg(m, v) < 20); v = m; };
    for (; f.cy < 46; f.cy += 0.5) geh();
    assert.ok(Math.abs(f.fig.ziel[2] - F.ziele[nr][2]) < 0.15 * Math.abs(F.ziele[nr][2]) + 0.02, `zielt ${f.fig.ziel[2]}`); f.cy = 0; f.nr++; f.q = { t: 0 }; for (let i = 0; i < 20; i++) geh();
    f.q = null; for (; f.cy < 27; f.cy += 0.5) geh(); assert.ok(Math.abs(f.fig.ziel[2]) < 0.03, 'zurück'); }
  const f = { boss, hp: 0, t: 0, g: feder(0, 0), dead: 3 }; B.tod(f, 1); assert.equal(f.fig.n, 'tod-1'); f.bang = 1; f.dead = 24; B.tod(f, 1); assert.equal(f.fig.n, 'tod-4');
});
if (F.halt) test('Starker Treffer reißt das zielende Rohr kaum hoch', () => {
  const m = (a) => { const [c, d] = B.skelett({ boss, hp: 1, t: 0, g: { ...feder(0, 0), W: { a, d: 0 } }, fig: { ziel: F.ziele[0] } }).kanone; return Math.atan2(d, c); };
  for (const a of [-0.6, 0.6]) assert.ok(Math.abs(m(a) - m(0)) < 0.1);
});
test('Mündungen: jede Waffe in jeder Haltung und im Stehen getroffen', () => {
  const q = [0, 0, F.bild[2], F.bild[3]], f = { boss, hp: 1, t: 0, g: feder(0, 0), fig: { n: '' } };
  for (const [art, spiel] of [['aus', 0.01], ['sparsam', 40]]) for (const r of F.rohre) { fenster.EFFEKTE = art; const alt = r[4] || r[1], p = (n) => { f.fig.n = n; const [x, y] = B.punkt(f, q, alt[0] - F.bild[0], alt[1] - F.bild[1]); return [x + F.bild[0], y + F.bild[1]]; };
    for (const n in F.posen) { const [k, dx, ...m] = F.posen[n], z = m[r[2] - 2]; assert.ok(z, n); assert.ok(weg(p(n), [F.rahmen[2] + (z[0] - F.rahmen[2]) * k + dx, F.rahmen[3] + (z[1] - F.rahmen[3]) * k]) < spiel, art + ' ' + n); }
    assert.ok(weg(p(''), r[1]) < 25); }
});
test('Aus: ruhig im Stehen', () => { fenster.EFFEKTE = 'aus'; const f = { boss, hp: 1, t: 5, g: feder(0.3, 20), nr: 0, cy: 40 }; B.schritt(f, 1); assert.equal(f.fig.n, ''); assert.deepEqual(B.skelett(f).becken, [1, 0, 0, 1, 0, 0]); fenster.EFFEKTE = 'sparsam'; });
}
test('Bilder des laufenden Zeitalters kommen gleich, die übrigen erst mit hol()', () => { const src = readFileSync(new URL('../buehne/bossfigur.js', import.meta.url), 'utf8'), w = { ZA: 1 }; new Function('window', 'Image', 'matchMedia', src)(w, class {}, () => ({ matches: false })); const F = w.BFIGUR.FIGUREN; assert.ok(F[1].im); assert.ok(!F[2].im); w.BFIGUR.hol(2); w.BFIGUR.hol(9); assert.ok(F[2].im); });

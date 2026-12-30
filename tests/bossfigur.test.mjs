// Boss aus Teilen: Bilder liegen da, Füße rutschen nicht, Knie und Hüfte bleiben verbunden, der Raketenangriff läuft durch alle vier Haltungen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const fenster = {}, B = new Function('window', 'Image', 'matchMedia', readFileSync(new URL('../buehne/bossfigur.js', import.meta.url), 'utf8') + ';return window.BFIGUR')(fenster, class {}, () => ({ matches: false }));
const F = B.FIGUREN[1], feder = (a, d) => Object.fromEntries('SWAKLR'.split('').map((k) => [k, { a: k === 'S' ? a * 100 : a, d }]));
const weg = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

test('alle Bilder liegen im Ordner', () => { assert.ok(existsSync(new URL('../buehne/' + F.ordner + 'karte.webp', import.meta.url))); for (const n of [...F.teile.map((t) => t[0]), ...Object.keys(F.posen)]) assert.ok(existsSync(new URL('../buehne/' + F.ordner + n + '.webp', import.meta.url)), n); });
test('Beine bleiben verbunden und stehen fest', () => {
  for (const a of [-0.4, 0, 0.4]) for (const d of [-40, 0, 40]) {
    const L = B.skelett({ boss: 1, hp: 1, t: 7, g: feder(a, d), fig: { lande: 1 } });
    for (const n of F.teile) assert.ok(L[n[0]], n[0]);
    for (const n in F.beine) {
      const [h, k, u] = F.beine[n], p = (t, q) => B.punktMit(L[t + '-' + n], q);
      assert.ok(weg(p('schenkel', h), B.punktMit(L.becken, h)) < 0.01); assert.ok(weg(p('schenkel', k), p('bein', k)) < 0.01); assert.ok(weg(p('bein', u), u) < 0.01); assert.deepEqual(p('fuss', u), u);
    }
  }
});
test('Gehen: Fuß am Boden wandert genau mit der Straße', () => {
  const f = { boss: 1, hp: 1, t: 0, g: feder(0, 0), v: 6, cy: 0, nr: 2 }; let vor, boden = 0;
  for (let i = 0; i < 80; i++) { B.schritt(f, 0.5); const p = B.skelett(f)['fuss-v']; if (i > 40 && p[5] > -0.01 && vor?.[5] > -0.01) { boden++; assert.ok(p[4] > vor[4]); } vor = p; }
  assert.ok(boden > 5);
});
const lauf = (nr, feuer) => {
  const f = { boss: 1, hp: 1, t: 0, g: feder(0, 0), nr, cy: 32 }, folge = [], geh = (n) => { for (let i = 0; i < n; i++) { if (f.q) f.q.t += 1; B.schritt(f, 1); if (folge.at(-1) !== f.fig.n) folge.push(f.fig.n); } };
  geh(8); f.cy = 42; geh(4); f.cy = 0; f.nr++; f.q = { t: -1 }; geh(feuer); f.q = null; geh(27); return folge;
};
test('Alle drei Angriffe laufen durch ihre Haltungen und enden im Stehen', () => {
  assert.deepEqual(lauf(0, 12), ['angriff-a-1', 'angriff-a-2', 'angriff-a-3', 'angriff-a-4', '']);
  assert.deepEqual(lauf(1, 12), ['angriff-b-1', 'angriff-b-2', 'angriff-b-3', 'angriff-b-4', '']);
  assert.deepEqual(lauf(2, 8), ['angriff-c-1', 'angriff-c-2', 'angriff-c-3', 'angriff-c-2', 'angriff-c-3', 'angriff-c-4', '']);
});
test('Treffer zuckt nur im Stehen und mit Pause, der Tod endet liegend', () => {
  const f = { boss: 1, hp: 1, t: 0, g: feder(0, 0), nr: 0, cy: 5, krit: 1 }; B.schritt(f, 1); assert.equal(f.fig.n, 'treffer-1');
  for (let i = 0; i < 12; i++) B.schritt(f, 1); assert.equal(f.fig.n, '');
  f.krit = 1; B.schritt(f, 1); assert.equal(f.fig.n, '');
  f.hp = 0; f.dead = 3; B.tod(f, 1); assert.equal(f.fig.n, 'tod-1'); f.dead = 15; B.tod(f, 1); assert.equal(f.fig.n, 'tod-2'); f.bang = 1; f.dead = 24; B.tod(f, 1); assert.equal(f.fig.n, 'tod-4');
});
test('Aus: ruhig im Stehen', () => { fenster.EFFEKTE = 'aus'; const f = { boss: 1, hp: 1, t: 5, g: feder(0.3, 20), nr: 0, cy: 40 }; B.schritt(f, 1); assert.equal(f.fig.n, ''); assert.deepEqual(B.skelett(f).becken, [1, 0, 0, 1, 0, 0]); fenster.EFFEKTE = 'sparsam'; });

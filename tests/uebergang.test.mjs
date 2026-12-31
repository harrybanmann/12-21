// Weiche Übergänge zwischen gemalten Haltungen: Daten vollständig, Netz passt, Mündung wandert ohne Sprung mit
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
const lies = (n) => readFileSync(new URL('../buehne/' + n, import.meta.url), 'utf8');
const w = { EFFEKTE: 'sparsam' };
new Function('window', lies('uebergang-daten.js'))(w);
const U = new Function('window', 'UEBERGANG_DATEN', lies('uebergang.js') + ';return window.UEBERGANG')(w, w.UEBERGANG_DATEN);
const lade = (n) => new Function('window', 'Image', 'matchMedia', 'UEBERGANG', lies(n))(w, class {}, () => ({ matches: false }), U);
lade('bossfigur.js'); lade('waechter.js');
const D = w.UEBERGANG_DATEN;
for (const k in D) {
  const n = +k.slice(1), F = k[0] === 'b' ? w.BFIGUR.FIGUREN[n] : w.HWAECHTER.figur(n), [zelle, nx, ny] = D[k].g;
  assert.ok(F?.posen, k + ' hat gemalte Haltungen');
  for (const p in D[k].p) {
    const [a, b] = p.split('>');
    for (const h of [a, b]) assert.ok((h === '' && k[0] === 'b') || F.posen[h], `${k}: ${p}`);
    assert.strictEqual(atob(D[k].p[p]).length, nx * ny * 2, `${k} ${p}: Netz`);
    const hin = U.fluss(k, a, b), her = U.fluss(k, b, a);
    assert.ok(zelle > 10 && hin.d.every((v, i) => v + her.d[i] === 0), 'rückwärts derselbe Weg');
  }
}
assert.strictEqual(U.fluss('b99', '', 'x'), null); assert.strictEqual(U.fluss('w5', 'gibt', 'es nicht'), null);
// Jede Figur mit Haltungen hat Daten
for (const n in w.BFIGUR.FIGUREN) assert.ok(D['b' + n], 'Boss ' + n);
// Boss lädt auf und schießt nur aus den Gelenken: die Mündung springt in keinem halben Takt weit
for (const n of Object.keys(w.BFIGUR.FIGUREN).map(Number)) for (let nr = 0; nr < 3; nr++) {
  const F = w.BFIGUR.FIGUREN[n], q = [0, 0, F.bild[2], F.bild[3]], r = F.rohre[0][1], auf = [r[0] - F.bild[0], r[1] - F.bild[1]];
  const f = { boss: n, hp: 1, nr, t: 0, cy: 0, v: 0, g: Object.fromEntries('SWAK'.split('').map((k) => [k, { a: 0, d: 0 }])) };
  let vor, weit = 0, wechsel = 0, war = '';
  for (let i = 0; i < 120; i++) {
    f.cy += 0.5; f.t += 0.5; w.BFIGUR.schritt(f, 0.5);
    if (f.fig.n !== war) (wechsel++), (war = f.fig.n);
    const p = w.BFIGUR.punkt(f, q, ...auf); assert.ok(p.every(Number.isFinite));
    if (vor) weit = Math.max(weit, Math.hypot(p[0] - vor[0], p[1] - vor[1])); vor = p;
  }
  assert.ok(wechsel === 0 && weit < 20, `Boss ${n} Angriff ${nr}: Mündung springt ${weit.toFixed(0)}`);
}
// Kein Haltungswechsel ohne Weg: auch ein Paar ohne gerechneten Weg geht weich, die Stellen landen richtig
{ const F = w.BFIGUR.FIGUREN; for (const b of [1, 2]) for (const [a, z] of [['', 'tod-1'], ['', 'tod-2']]) { const f = { boss: b, hp: 1, t: 0, fig: { n: z, vor: a, seit: 1.5, T: 2.8 } }, q = [0, 0, F[b].bild[2], F[b].bild[3]];
  const r = F[b].rohre[0], alt = r[4] || r[1], ort = () => w.BFIGUR.punkt(f, q, alt[0] - F[b].bild[0], alt[1] - F[b].bild[1]), mitte = ort(); f.fig.seit = 0; const an = ort(); f.fig.seit = 9; const ende = ort();
  assert.ok(Math.hypot(mitte[0] - an[0], mitte[1] - an[1]) <= Math.hypot(ende[0] - an[0], ende[1] - an[1]) + 20); assert.ok(U.grob('b' + b, a, z, [[100, 100, 150, 100], [400, 700, 400, 700]]).d.some((v) => v)); } }
// Nie zwei halb durchsichtige Bilder übereinander
assert.match(lies('uebergang.js'), /G\.u\.m, w < 0\.5 \? 0 : 1\)/);
// Nachschwingen: startet ohne Ruck, geht höchstens um den erlaubten Anteil über das Ziel und kommt zur Ruhe
{ const T = 5; let max = 0; for (let t = 0; t < 13; t += 0.1) max = Math.max(max, U.schwung(t, T, 0.1));
  assert.ok(U.schwung(0, T, 0.1) === 0 && U.schwung(0.2, T, 0.1) < 0.02 && max > 1.05 && max < 1.101 && Math.abs(U.schwung(2.6 * T, T, 0.1) - 1) < 0.012); }
assert.ok(existsSync(new URL('../buehne/uebergang.js', import.meta.url)) && lies('index.html').includes("'uebergang','uebergang-daten'"));
console.log('Übergänge: alles grün');

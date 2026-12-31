// Harry 31.12.: Raketen nie dicker als die gemalte Öffnung
import fs from 'node:fs';
import assert from 'node:assert';
const s = fs.readFileSync(new URL('../buehne/index.html', import.meta.url), 'utf8');
const { OEF, BRTG, OEFF, lochQ } = new Function(s.split('/*LOCH*/')[1].split('/*/LOCH*/')[0] + 'return{OEF,BRTG,OEFF,lochQ}')();
const KG = 0.75;
// Soldat: Rakete 34 * 1.25 wird auf 21 Figur-Punkte gestutzt
assert.ok(Math.abs(34 * 1.25 * lochQ({ k: 'rakete', f: { za: '1', s: 1 } }, 1.25, KG) - 21 * KG) < 1e-9);
// Boss: jede Öffnung hat eine Breite, das Ergebnis passt
for (const n in OEF) if (!n.startsWith('h')) assert.ok(BRTG[n] * 1.5 * lochQ({ k: 'rakete', stil: n, z: 1.5, f: { boss: 1 } }, 1, KG) <= OEF[n] + 1e-9, n);
// Wächter
assert.strictEqual(lochQ({ stil: 'hschildraketen', f: { hw: 4 } }, 1.25, KG, 64), 14 / 64);
// Laser und Satz ohne Öffnung bleiben
assert.strictEqual(lochQ({ k: 'laser', f: { za: '1', s: 1 } }, 1.9, KG), 1);
assert.strictEqual(lochQ({ k: 'rakete', f: { za: '9', s: 1 } }, 1.25, KG), 1);
for (const [za, l] of Object.entries(OEFF)) assert.ok(l.every((x) => x === 0 || (x >= 10 && x <= 40)), za);
console.log('ok');
// Granate und Kanonenkugel zählen auch
assert.ok(Math.abs(18 * 1.25 * lochQ({ k: 'granate', z: 1, f: { za: '2', s: 1 } }, 1.25, KG) - 15 * KG) < 1e-9);

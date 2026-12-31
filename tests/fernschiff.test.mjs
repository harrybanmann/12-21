// Leert das iPhone die Zwischen-Leinwand des fernen Kreuzers, wird sie neu gebaut
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../buehne/index.html', import.meta.url), 'utf8');
const src = s.match(/^function fernLeer\(.*$/m)[0];
let alpha = 255;
const FERNB = { c: { width: 700, height: 300, getContext: () => ({ getImageData: () => ({ data: [0, 0, 0, alpha] }) }) } };
const leer = new Function('FERNB', src + '; return fernLeer;')(FERNB);
assert.equal(leer(2000), false);
alpha = 0;
assert.equal(leer(2500), false); // höchstens einmal je Sekunde nachsehen
assert.equal(leer(3100), true);
assert.match(s, /if\(fernLeer\(jetzt\)\)FERNB=null;/);
console.log('ok');

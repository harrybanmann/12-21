// Jeder Treffer am Mech zeigt einen Knall: entweder einschlag() oder die eigene Explosion seiner Art
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../buehne/index.html', import.meta.url), 'utf8');
const src = s.match(/^function einschlag\(.*$/m)[0];
const log = [];
const einschlag = new Function('teilKnall', 'wenigFx', src + '; return einschlag;')((x, y, q) => log.push(q), () => false);
for (const k of ['harpune', 'ring', 'frost', 'schuss', 'laser', 'stachel', 'strahl', 'blitz', 'rail']) einschlag(1, 2, k, 0);
assert.equal(log.length, 9);
for (const k of ['granate', 'rakete', 'kugel', 'torpedo', 'lenk']) einschlag(1, 2, k, 0); // explodieren selbst
einschlag(1, 2, 'harpune', 1); // großes Kaliber hat schon geknallt
assert.equal(log.length, 9);
assert.match(s, /einschlag\(x,y,k,e\);if\(NEU\[k\]\)/);
assert.match(s, /r\.knall=1;einschlag\(/);
console.log('ok');

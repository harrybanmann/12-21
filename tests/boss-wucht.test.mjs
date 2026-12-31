// Boss-Wucht: alle zwölf Bosse, ein Eintrag je Waffe, und der orange Knall fällt dort weg
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../buehne/index.html', import.meta.url), 'utf8');
const B = new Function('return ' + s.match(/const BWUCHT = (\{[\s\S]*?\n  \});/)[1])();
let i = s.indexOf('const BO=') + 9, e = i, n = 0; do { if (s[e] === '{') n++; if (s[e] === '}') n--; e++; } while (n);
const BO = JSON.parse(s.slice(i, e));
for (let b = 1; b <= 12; b++) {
  assert.equal(B[b].length, BO[b].w.length, `Boss ${b}: Einträge und Waffen`);
  for (const k of B[b]) assert.ok(['blitz', 'splitter', 'eis', 'saeure', 'wasser'].includes(k.sorte) && k.g > 0 && k.g <= 1, `Boss ${b} unvollständig`);
}
assert.match(s, /if\(hKampf\.wuchtTreffer\(b\.f,x,y,b\)\)e=1/);
console.log('ok');

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
const BTEILE=new Function(s.match(/const BTEILE=[\s\S]*?(?=\nconst BTI=)/)[0]+'\n;return BTEILE')();
test('alle zwölf Bosse zerfallen beim Knall in gemalte Teile, auch die Figuren-Bosse 1 bis 5',()=>{
 for(let b=1;b<=12;b++){assert.ok(BTEILE[b]?.length>=7,'Boss '+b);for(const[n]of BTEILE[b])assert.ok(fs.existsSync(new URL(`../buehne/boss/teile/b${b}-${n}.webp`,import.meta.url)),b+' '+n);
  assert.ok(BTEILE[b].filter(t=>t[5]<23).length>=5,'Boss '+b+' bricht schon vor dem Knall auf')}
 assert.match(s,/if\(bFig\(f\)\)\{f\.tv=f\.te;f\.te=null\}/);assert.match(s,/if\(f\.tv\)\{f\.te=f\.tv;/)});

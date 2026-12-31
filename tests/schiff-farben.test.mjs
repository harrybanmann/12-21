import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
test('jedes der zwölf Schiffe hat eine eigene Farbe für Triebwerke, Schüsse und Raketen',()=>{
 const F=new Function('return '+s.match(/const SCHF=(\[.*?\])/)[1])();assert.equal(F.length,12);assert.equal(new Set(F).size,12);
 for(const f of F)assert.match(f,/^\d+,\d+,\d+$/);for(const a of ['const schub=','function schiffBild','for(const[a,b]of D)','function schRakMalen']){const i=s.indexOf(a);assert.ok(i>0,a);assert.ok(!s.slice(i,i+2600).includes('rgba(120,200,255,1)'),a);assert.ok(s.slice(i,i+2600).includes('schF()'),a)}assert.match(s,/k:'schuss',z:\.8,c:schF\(\)/)});

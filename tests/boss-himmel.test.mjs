import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
const teil=s.slice(s.indexOf('function himmelHoch(){'),s.indexOf('function himmel(t){'));
const lauf=(zt,effekte,turm=false)=>new Function('zt','fx','turm',`let n=0;const window={WEIT:true,ENDLOS:true,EFFEKTE:fx},WELT=.5,HO={1:868},z=1,ht=0,w={append(...L){for(const e of L)e.parentNode=w}},weit={children:[w]},HG={},HB={},document={body:{classList:{contains:()=>turm}}},himmel=()=>n++;${teil};himmelWeit(1);return{n,HG,w,hoch:himmelHoch()}`)(zt,effekte,turm);
test('Boss-Himmel läuft in der sichtbaren Ebene und passt zur Höhe des Himmels',()=>{const r=lauf(4,'voll');assert.equal(r.n,1);assert.equal(r.HG.parentNode,r.w);assert.equal(r.hoch,2048-(2048-874)*.5)});
test('Effekte aus und Turm: Standbild',()=>{for(const r of [lauf(4,'aus'),lauf(4,'voll',true)]){assert.equal(r.n,0);assert.equal(r.HG.hidden,true)}});
